// Older cached pages load this after /m.js. Keep a single feedback handler.
if (!window.__fb && !document.querySelector('script[src="/m.js"]')) {
  const monitor = document.createElement('script');
  monitor.src = '/m.js';
  monitor.dataset.site = location.hostname;
  document.head.appendChild(monitor);
}
