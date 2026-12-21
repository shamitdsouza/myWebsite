(() => {
  // Public project token from PostHog's project settings.
  const projectToken = 'phc_yBEkYZ3XBuJsY6jTTnELZx7qGZPrfcohjunMwtXo2Jp2';
  const apiHost = 'https://us.i.posthog.com';

  // Keep local previews and development visits out of the site's analytics.
  if (!projectToken.startsWith('phc_') ||
      !['www.shamitdsouza.com', 'shamitdsouza.com'].includes(location.hostname)) return;

  const config = {
    api_host: apiHost,
    defaults: '2026-08-30',
    cookieless_mode: 'always',
    person_profiles: 'never',
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: true,
    disable_session_recording: true,
    disable_surveys: true,
    capture_heatmaps: false,
    advanced_disable_feature_flags: true
  };

  // Queue events while the SDK loads asynchronously.
  const queue = [];
  queue._i = [[projectToken, config, 'posthog']];
  queue.__SV = 1;
  queue.capture = (...args) => queue.push(['capture', ...args]);
  window.posthog = queue;

  const script = document.createElement('script');
  script.src = apiHost.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  document.head.append(script);

  document.addEventListener('click', event => {
    const button = event.target.closest('.sketch-toggle');
    if (button) {
      window.posthog.capture('sketch_toggled', {
        enabled: button.getAttribute('aria-pressed') === 'true',
        page: document.querySelector('.single-photo') ? 'photography' : 'home'
      });
    }
  });
})();
