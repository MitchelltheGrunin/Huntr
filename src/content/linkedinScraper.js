// Artemis — LinkedIn Profile Scraper Content Script
// Injected on linkedin.com/in/* pages. Scrapes profile data and sends it to the popup.

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== 'SCRAPE_LINKEDIN') return false;

  try {
    const data = scrapeLinkedInProfile();
    sendResponse({ success: true, data });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }

  return true; // keep channel open for async sendResponse
});

function scrapeLinkedInProfile() {
  const name = document.querySelector('h1.text-heading-xlarge')?.innerText?.trim() || '';

  const summaryEl = document.querySelector(
    'div.pv-shared-text-with-see-more span[aria-hidden="true"]'
  );
  const summary = summaryEl?.innerText?.trim() || '';

  // Experience
  const expItems = [
    ...document.querySelectorAll(
      '#experience ~ .pvs-list__outer-container li.pvs-list__paged-list-item'
    ),
  ];
  const experience = expItems
    .map((el) => {
      const spans = el.querySelectorAll('span[aria-hidden="true"]');
      return {
        title: spans[0]?.innerText?.trim() || '',
        company: spans[1]?.innerText?.trim() || '',
        dateRange: el.querySelector('.pvs-entity__caption-wrapper')?.innerText?.trim() || '',
        description: spans[3]?.innerText?.trim() || '',
      };
    })
    .filter((e) => e.title);

  // Skills
  const skillEls = [
    ...document.querySelectorAll(
      '#skills ~ .pvs-list__outer-container li span[aria-hidden="true"]'
    ),
  ];
  const skills = [...new Set(skillEls.map((el) => el.innerText.trim()).filter(Boolean))];

  // Education
  const eduItems = [
    ...document.querySelectorAll(
      '#education ~ .pvs-list__outer-container li.pvs-list__paged-list-item'
    ),
  ];
  const education = eduItems
    .map((el) => {
      const spans = el.querySelectorAll('span[aria-hidden="true"]');
      return {
        institution: spans[0]?.innerText?.trim() || '',
        degree: spans[1]?.innerText?.trim() || '',
        years: el.querySelector('.pvs-entity__caption-wrapper')?.innerText?.trim() || '',
      };
    })
    .filter((e) => e.institution);

  return { name, summary, experience, skills, education };
}
