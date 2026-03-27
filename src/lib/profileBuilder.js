/**
 * Merge raw resume text and scraped LinkedIn data into a unified profile object.
 * LinkedIn data takes precedence for structured fields.
 * Resume text fills in gaps via simple heuristics.
 *
 * @param {string} resumeText  - Raw text extracted from PDF/DOCX
 * @param {object} linkedinData - Scraped LinkedIn data { name, summary, experience, skills, education }
 * @returns {object} Profile shape matching the Supabase `profiles` table
 */
export function buildProfile(resumeText = '', linkedinData = {}) {
  const resumeSkills = extractSkillsFromResume(resumeText);
  const resumeExperience = extractExperienceFromResume(resumeText);

  const skills = dedupeStrings([
    ...(linkedinData.skills || []),
    ...resumeSkills,
  ]);

  const experience =
    linkedinData.experience?.length > 0
      ? linkedinData.experience
      : resumeExperience;

  const education = linkedinData.education || [];

  return {
    full_name: linkedinData.name || extractNameFromResume(resumeText),
    summary: linkedinData.summary || '',
    skills,
    experience,
    education,
    raw_resume_text: resumeText,
    linkedin_raw: linkedinData,
  };
}

// ── Heuristic helpers ───────────────────────────────────────────────────────

function extractNameFromResume(text) {
  // The first non-empty line of a resume is usually the candidate's name
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines[0] || '';
}

function extractSkillsFromResume(text) {
  const lower = text.toLowerCase();
  const skillsStart = lower.indexOf('skills');
  if (skillsStart === -1) return [];

  // Grab the 500 chars after the SKILLS header
  const section = text.slice(skillsStart, skillsStart + 500);
  const lines = section.split('\n').slice(1, 10); // skip the header line

  const skills = [];
  for (const line of lines) {
    // Stop if we hit another common section header
    if (/^(experience|education|summary|objective|work|employment)/i.test(line.trim())) break;
    // Split on commas, bullets, pipes, semicolons
    const tokens = line.split(/[,|•·;]+/).map((t) => t.trim()).filter((t) => t.length > 1 && t.length < 40);
    skills.push(...tokens);
  }
  return skills;
}

function extractExperienceFromResume(text) {
  const lower = text.toLowerCase();
  const expStart = lower.search(/\b(experience|employment|work history)\b/);
  if (expStart === -1) return [];

  const section = text.slice(expStart, expStart + 3000);
  const lines = section.split('\n').map((l) => l.trim()).filter(Boolean).slice(1);

  const entries = [];
  let current = null;
  const datePattern = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4})\b/i;

  for (const line of lines) {
    if (/^(education|skills|summary|objective|certifications|projects)/i.test(line)) break;

    if (datePattern.test(line)) {
      if (current) entries.push(current);
      current = { title: '', company: '', dateRange: line, description: '' };
    } else if (current) {
      if (!current.title) {
        current.title = line;
      } else if (!current.company) {
        current.company = line;
      } else {
        current.description += (current.description ? ' ' : '') + line;
      }
    }
  }
  if (current) entries.push(current);
  return entries;
}

function dedupeStrings(arr) {
  const seen = new Set();
  return arr.filter((s) => {
    const key = s.toLowerCase().trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
