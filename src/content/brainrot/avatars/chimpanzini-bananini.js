/* Chimpanzini Bananini profile picture: an icon badge (original, no character art).
   To use real art later, add an image file next to this one and set `image`. */

export default {
  id: 'chimpanzini-bananini',
  name: 'Chimpanzini Bananini',
  description: 'Half banana, all chaos.',
  price: 80,
  image: new URL('./chimpanzini bananini.jpg', import.meta.url).href,
  icon: 'leaf', // from src/core/icons.js
  color: '#fff176', // badge background
};
