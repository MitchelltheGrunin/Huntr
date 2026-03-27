import { useState, useEffect } from 'react';
import './App.css';

import { supabase } from './lib/supabase';
import { useProfile } from './hooks/useProfile';
import { useJobs } from './hooks/useJobs';
import { useApplications } from './hooks/useApplications';
import { useGeneration } from './hooks/useGeneration';

import NavBar from './components/NavBar';
import HomeView from './components/views/HomeView';
import ProfileView from './components/views/ProfileView';
import JobsView from './components/views/JobsView';
import GenerateView from './components/views/GenerateView';
import ApplicationsView from './components/views/ApplicationsView';
import SettingsView from './components/views/SettingsView';
import Spinner from './components/ui/Spinner';

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = loading, null = signed out
  const [view, setView] = useState('home');
  const [selectedJob, setSelectedJob] = useState(null);

  // Auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const { profile, loading: profileLoading, saveProfile } = useProfile(user);
  const { jobs, loading: jobsLoading, reload: reloadJobs, removeJob } = useJobs(user);
  const { applications, loading: appsLoading, addApplication } = useApplications(user);
  const { result, generating, error: genError, generate, clear: clearGen } = useGeneration(user);

  // ── Auth loading ────────────────────────────────────────────────────────────
  if (user === undefined) {
    return (
      <div className="app center">
        <Spinner label="Loading Artemis…" />
      </div>
    );
  }

  // ── Sign-in screen ──────────────────────────────────────────────────────────
  if (user === null) {
    return (
      <div className="app center">
        <h1 className="logo">Artemis</h1>
        <p className="tagline">Your AI-powered job hunt companion.</p>
        <button
          className="btn-primary"
          style={{ marginTop: 24, maxWidth: 200 }}
          onClick={() =>
            supabase.auth.signInWithOAuth({ provider: 'google' })
          }
        >
          Sign in with Google
        </button>
      </div>
    );
  }

  // ── Job actions ─────────────────────────────────────────────────────────────
  function handleGenerateJob(job) {
    setSelectedJob(job);
    clearGen();
    setView('generate');
  }

  async function handleApplyJob(job) {
    await addApplication(job);
    removeJob(job.id);
  }

  async function handleRefreshJobs() {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ action: 'FETCH_JOBS' }, async (res) => {
        if (chrome.runtime.lastError) {
          reject(new Error('Background worker unavailable.'));
          return;
        }
        if (!res?.success) {
          reject(new Error(res?.error || 'Job fetch failed.'));
          return;
        }
        await reloadJobs();
        resolve(res.count);
      });
    });
  }

  function handleNavigate(newView) {
    if (newView !== 'generate') setSelectedJob(null);
    setView(newView);
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="app">
      <main className="app-main">
        {view === 'home' && (
          <HomeView
            profile={profile}
            jobCount={jobs.length}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'profile' && (
          <ProfileView
            profile={profile}
            onSave={saveProfile}
          />
        )}
        {view === 'jobs' && (
          <JobsView
            jobs={jobs}
            loading={jobsLoading}
            onGenerate={handleGenerateJob}
            onApply={handleApplyJob}
            onRefresh={handleRefreshJobs}
          />
        )}
        {view === 'generate' && (
          <GenerateView
            profile={profile}
            selectedJob={selectedJob}
            generating={generating}
            result={result}
            error={genError}
            onGenerate={(type, job) => generate(type, profile, job)}
            onBack={() => setView('jobs')}
          />
        )}
        {view === 'applications' && (
          <ApplicationsView
            applications={applications}
            loading={appsLoading}
          />
        )}
        {view === 'settings' && (
          <SettingsView
            profile={profile}
            onSave={saveProfile}
          />
        )}
      </main>

      <NavBar
        activeView={view}
        onNavigate={handleNavigate}
        jobCount={jobs.length}
        appCount={applications.length}
      />
    </div>
  );
}
