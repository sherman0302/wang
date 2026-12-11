document.querySelectorAll('[data-zoom]').forEach(button => {
  button.addEventListener('click', () => {
    const detail = document.getElementById(button.dataset.zoom);
    const zoomed = detail.classList.toggle('zoom');
    button.setAttribute('aria-pressed', String(zoomed));
    button.textContent = zoomed ? '返回完整廓形' : '放大面料细节';
  });
});

// Browsers with cross-document transitions animate the ordinary link navigation.
if (!('onpageswap' in window)) {
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey || link.target ||
        link.hasAttribute('download') || link.origin !== location.origin ||
        link.pathname === location.pathname || document.documentElement.classList.contains('reading-mode') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    event.preventDefault();
    document.body.classList.add('exit');
    setTimeout(() => location.assign(link.href), 180);
  });
  addEventListener('pageshow', () => document.body.classList.remove('exit'));
}
