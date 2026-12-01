/* Ballerina Cappuccina profile picture: an icon badge (original, no character art).
   To use real art later, add an image file next to this one and set `image`. */

export default {
  id: 'ballerina-cappuccina',
  name: 'Ballerina Cappuccina',
  description: 'Graceful. Caffeinated.',
  price: 120,
  image: new URL('./ballerino cappuccino.webp', import.meta.url).href,
  icon: 'coffee', // from src/core/icons.js
  color: '#f8bbd0', // badge background
};
