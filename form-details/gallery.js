const detailView = document.getElementById('detail-view');
document.querySelectorAll('[data-garment-detail]').forEach(link => {
  link.addEventListener('click', event => {
    if (!detailView.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const photo = detailView.querySelector('img');
    photo.src = link.href;
    photo.alt = link.querySelector('img').alt;
    document.getElementById('detail-caption').textContent =
      link.querySelector('strong').textContent + ' · ' + link.querySelector('.detail-piece').textContent;
    detailView.showModal();
  });
});
