const BASE_URL = 'https://jsearch.p.rapidapi.com/search';

/**
 * Fetch job listings from JSearch (RapidAPI).
 * @param {object} params
 * @param {string[]} params.titles - Preferred job titles
 * @param {string}   params.location - Preferred location (city, state, or country)
 * @param {number}   [params.salaryMin] - Minimum acceptable salary
 * @returns {Promise<object[]>} Array of raw JSearch job objects
 */
export async function fetchJobs({ titles = [], location = 'United States', salaryMin }) {
  const query = titles.slice(0, 3).join(' OR ') || 'software engineer';
  const locationStr = location || 'United States';

  const url = new URL(BASE_URL);
  url.searchParams.set('query', `${query} in ${locationStr}`);
  url.searchParams.set('page', '1');
  url.searchParams.set('num_pages', '3');
  url.searchParams.set('employment_type', 'FULLTIME');
  if (salaryMin) {
    url.searchParams.set('job_min_salary', String(salaryMin));
  }

  const response = await fetch(url.toString(), {
    headers: {
      'X-RapidAPI-Key': import.meta.env.VITE_RAPIDAPI_KEY,
      'X-RapidAPI-Host': import.meta.env.VITE_JSEARCH_HOST,
    },
  });

  if (!response.ok) {
    throw new Error(`JSearch API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.data || [];
}

/**
 * Compute a 0–100 match score for a job against a user profile.
 * @param {object} job     - Raw JSearch job object
 * @param {object} profile - User profile from Supabase
 * @returns {number}
 */
export function computeMatchScore(job, profile) {
  let score = 0;

  // Title overlap — 50 pts
  const titles = profile.preferred_job_titles || [];
  const jobTitle = (job.job_title || '').toLowerCase();
  if (titles.some((t) => jobTitle.includes(t.toLowerCase()))) {
    score += 50;
  }

  // Salary fit — 30 pts
  const min = profile.salary_min;
  const max = profile.salary_max;
  const jobMax = job.job_max_salary;
  const jobMin = job.job_min_salary;
  const salaryOk =
    (!min || jobMax == null || jobMax >= min) &&
    (!max || jobMin == null || jobMin <= max);
  if (salaryOk) score += 30;

  // Remote — 20 pts
  if (job.job_is_remote) score += 20;

  return Math.min(score, 100);
}
