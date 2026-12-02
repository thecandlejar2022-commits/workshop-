import hero from "@/assets/candle-hero.webp.asset.json";
import scented from "@/assets/candle-scented.webp.asset.json";
import decorative from "@/assets/candle-decorative.webp.asset.json";
import gift from "@/assets/candle-gift.webp.asset.json";
import making from "@/assets/candle-workshop.webp.asset.json";
export const images = { hero: hero.url, scented: scented.url, decorative: decorative.url, gift: gift.url, making: making.url };
export const collections = [
  { title: "Scented Candles", subtitle: "Beautiful fragrances, quieter moments.", image: images.scented, category: "Scented" },
  { title: "Decorative Candles", subtitle: "Little works of art for your space.", image: images.decorative, category: "Decorative" },
  { title: "Luxury Jar Candles", subtitle: "An everyday ritual, beautifully refined.", image: images.hero, category: "Jar Candles" },
  { title: "Gift Collections", subtitle: "Thoughtful gifts with a personal glow.", image: images.gift, category: "Gifts" },
];
