// Huntr background service worker
// Runs in the background, handles job alerts and data syncing

chrome.runtime.onInstalled.addListener(() => {
  console.log('Huntr installed.');
});

// Placeholder: will poll Supabase for new job matches and trigger notifications
