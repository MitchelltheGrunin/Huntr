import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

const MODEL = 'claude-opus-4-5';

/**
 * Generate a tailored resume for a specific job.
 * @param {object} profile - User profile from Supabase
 * @param {object} job - Job listing object
 * @returns {Promise<string>} Generated resume text
 */
export async function generateResume(profile, job) {
  const prompt = buildResumePrompt(profile, job);
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  });
  return message.content[0].text;
}

/**
 * Generate a tailored cover letter for a specific job.
 * @param {object} profile - User profile from Supabase
 * @param {object} job - Job listing object
 * @returns {Promise<string>} Generated cover letter text
 */
export async function generateCoverLetter(profile, job) {
  const prompt = buildCoverLetterPrompt(profile, job);
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });
  return message.content[0].text;
}

// ── Prompt builders ─────────────────────────────────────────────────────────

function buildResumePrompt(profile, job) {
  return `You are an expert resume writer. Rewrite the candidate's resume to be tailored specifically for the job below. Make it ATS-optimized, highlight the most relevant experience and skills, and use the job's language where appropriate. Output plain text using standard resume section headers (Summary, Experience, Skills, Education).

CANDIDATE PROFILE:
Name: ${profile.full_name || ''}
Skills: ${(profile.skills || []).join(', ')}
Experience:
${formatExperience(profile.experience)}
Education:
${formatEducation(profile.education)}
${profile.summary ? `Summary: ${profile.summary}` : ''}

TARGET JOB:
Title: ${job.title}
Company: ${job.company}
Location: ${job.location}${job.remote ? ' (Remote)' : ''}
${job.salary_min || job.salary_max ? `Salary: ${formatSalary(job.salary_min, job.salary_max)}` : ''}

Job Description:
${job.description || ''}

Output only the resume text. Do not include any preamble or explanation.`;
}

function buildCoverLetterPrompt(profile, job) {
  return `You are an expert cover letter writer. Write a compelling, personalized cover letter for the candidate applying to the job below. Keep it to 3-4 paragraphs. Be specific, confident, and match the tone of the company. Output plain text only.

CANDIDATE PROFILE:
Name: ${profile.full_name || ''}
Skills: ${(profile.skills || []).slice(0, 10).join(', ')}
Most Recent Role: ${getMostRecentRole(profile.experience)}
${profile.summary ? `Summary: ${profile.summary}` : ''}

TARGET JOB:
Title: ${job.title}
Company: ${job.company}
Location: ${job.location}${job.remote ? ' (Remote)' : ''}

Job Description:
${job.description || ''}

Output only the cover letter text. Do not include any preamble or explanation.`;
}

// ── Format helpers ──────────────────────────────────────────────────────────

function formatExperience(experience = []) {
  if (!experience.length) return '  (none provided)';
  return experience
    .map(
      (e) =>
        `  - ${e.title || ''}${e.company ? ` at ${e.company}` : ''}${e.dateRange ? ` (${e.dateRange})` : ''}${e.description ? `: ${e.description}` : ''}`
    )
    .join('\n');
}

function formatEducation(education = []) {
  if (!education.length) return '  (none provided)';
  return education
    .map(
      (e) =>
        `  - ${e.degree || ''}${e.institution ? ` from ${e.institution}` : ''}${e.years ? ` (${e.years})` : ''}`
    )
    .join('\n');
}

function getMostRecentRole(experience = []) {
  if (!experience.length) return 'N/A';
  const e = experience[0];
  return `${e.title || ''}${e.company ? ` at ${e.company}` : ''}`;
}

function formatSalary(min, max) {
  const fmt = (n) => n ? `$${Number(n).toLocaleString()}` : null;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  if (max) return `up to ${fmt(max)}`;
  return '';
}
