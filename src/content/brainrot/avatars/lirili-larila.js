/* Lirili Larila profile picture: an icon badge (original, no character art).
   To use real art later, add an image file next to this one and set `image`. */

export default {
  id: 'lirili-larila',
  name: 'Lirili Larila',
  description: 'Desert wanderer, keeps time.',
  price: 150,
  image: new URL('./lirili larila.webp', import.meta.url).href,
  icon: 'clock', // from src/core/icons.js
  color: '#ffcc80', // badge background
};
