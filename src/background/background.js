// Artemis — Background Service Worker
// Handles manual job fetch requests from the popup.
// No alarms — job searches are triggered by the user.

import { createClient } from '@supabase/supabase-js';
import { fetchJobs, computeMatchScore } from '../lib/jsearch.js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Service workers have no localStorage — use chrome.storage.local as the auth store
const chromeStorageAdapter = {
  getItem: (key) =>
    new Promise((resolve) =>
      chrome.storage.local.get(key, (r) => resolve(r[key] ?? null))
    ),
  setItem: (key, value) => chrome.storage.local.set({ [key]: value }),
  removeItem: (key) => chrome.storage.local.remove(key),
};

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: chromeStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
  },
});

chrome.runtime.onInstalled.addListener(() => {
  console.log('Artemis installed.');
});

// ── Message Handler ───────────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'FETCH_JOBS') {
    runJobFetch()
      .then((count) => sendResponse({ success: true, count }))
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true; // keep channel open for async response
  }
});

// ── Job Fetch Logic ───────────────────────────────────────────────────────────

async function runJobFetch() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not signed in.');

  const { data: profile, error: profileErr } = await supabase
    .from('profiles')
    .select('preferred_job_titles, preferred_locations, salary_min, salary_max')
    .eq('user_id', user.id)
    .single();

  if (profileErr || !profile?.preferred_job_titles?.length) {
    throw new Error('No job preferences set. Please complete your profile.');
  }

  const rawJobs = await fetchJobs({
    titles: profile.preferred_job_titles,
    location: profile.preferred_locations?.[0],
    salaryMin: profile.salary_min,
  });

  if (!rawJobs.length) return 0;

  const scored = rawJobs.map((job) => ({
    user_id: user.id,
    jsearch_job_id: job.job_id,
    title: job.job_title,
    company: job.employer_name,
    location: job.job_city ? `${job.job_city}, ${job.job_country || ''}`.trim() : job.job_country || '',
    remote: job.job_is_remote || false,
    salary_min: job.job_min_salary || null,
    salary_max: job.job_max_salary || null,
    description: job.job_description || '',
    apply_url: job.job_apply_link || '',
    source: job.job_publisher || '',
    match_score: computeMatchScore(job, profile),
    fetched_at: new Date().toISOString(),
  }));

  const { error: upsertErr } = await supabase
    .from('job_listings')
    .upsert(scored, { onConflict: 'user_id,jsearch_job_id' });

  if (upsertErr) throw new Error(`Failed to save jobs: ${upsertErr.message}`);

  return scored.length;
}
