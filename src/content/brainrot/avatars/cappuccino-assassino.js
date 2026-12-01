/* Cappuccino Assassino profile picture: an icon badge (original, no character art).
   To use real art later, add an image file next to this one and set `image`. */

export default {
  id: 'cappuccino-assassino',
  name: 'Cappuccino Assassino',
  description: 'Silent, deadly, extra foam.',
  price: 150,
    image: new URL('./cappuccino assassino.jpg', import.meta.url).href,
  icon: 'zap', // from src/core/icons.js
  color: '#bcaaa4', // badge background
};
