const grid = document.querySelector('.coast-grid');
coastCollection.forEach(look => {
  const card = document.createElement('a');
  card.href = 'prototype/#item/' + look.id;
  const image = new Image(768, 1024);
  image.src = 'prototype/' + look.image;
  image.alt = '';
  image.loading = 'lazy';
  const name = document.createElement('h3');
  name.textContent = look.name;
  const price = document.createElement('span');
  price.textContent = '¥' + look.price.toLocaleString('zh-CN');
  card.append(image, name, price);
  grid.append(card);
});
