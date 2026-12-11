const readingMode = document.getElementById('reading-mode');
function applyReadingMode(enabled) {
  document.documentElement.classList.toggle('reading-mode', enabled);
  readingMode.checked = enabled;
}
try { applyReadingMode(localStorage.getItem('sw-reading-mode') === 'on'); } catch {}
readingMode.addEventListener('change', () => {
  applyReadingMode(readingMode.checked);
  try { localStorage.setItem('sw-reading-mode', readingMode.checked ? 'on' : 'off'); } catch {}
});
document.getElementById('news-form').addEventListener('submit', event => {
  event.preventDefault();
  document.getElementById('news-response').textContent = '订阅功能筹备中，本次未提交邮箱。';
});
