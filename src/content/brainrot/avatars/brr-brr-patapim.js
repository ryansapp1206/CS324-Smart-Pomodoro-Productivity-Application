/* Brr Brr Patapim profile picture: an icon badge (original, no character art).
   To use real art later, add an image file next to this one and set `image`. */

export default {
  id: 'brr-brr-patapim',
  name: 'Brr Brr Patapim',
  description: 'Forest energy. Big feet.',
  price: 80,
  image: new URL('./brr brr patapim.webp', import.meta.url).href,
  icon: 'tree', // from src/core/icons.js
  color: '#a5d6a7', // badge background
};
