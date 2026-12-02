import lotusPond from "@assets/candle-lotus-pond.jpg";
import terracottaFloral from "@assets/candle-terracotta-floral.jpg";
import holidaySculpted from "@assets/candle-holiday-sculpted.jpg";
import teddyGift from "@assets/candle-teddy-gift.jpg";
import archSculpture from "@assets/candle-arch-sculpture.jpg";
import floralPetals from "@assets/candle-floral-petals.jpg";
import creamTeddy from "@assets/candle-cream-teddy.jpg";
import heartRoses from "@assets/candle-heart-roses.jpg";
import makingStudio from "@assets/candle-making-studio.jpg";
import makingKit from "@assets/candle-making-kit.jpg";
import workshopCreative from "@assets/candle-workshop-creative.jpg";
import giftsCreative from "@assets/candle-gifts-creative.jpg";

export const images = {
  hero: makingStudio,
  scented: floralPetals,
  decorative: lotusPond,
  gift: teddyGift,
  making: makingKit,
  lotusPond,
  terracottaFloral,
  holidaySculpted,
  teddyGift,
  archSculpture,
  floralPetals,
  creamTeddy,
  heartRoses,
  makingStudio,
  makingKit,
  workshopCreative,
  giftsCreative,
};

export const collections: {
  title: string;
  subtitle: string;
  image: string;
  category: string;
  position?: string;
}[] = [
  { title: "Scented Candles", subtitle: "Beautiful fragrances, quieter moments.", image: images.lotusPond, category: "Scented", position: "center" },
  { title: "Decorative Candles", subtitle: "Little works of art for your space.", image: images.holidaySculpted, category: "Decorative", position: "center 22%" },
  { title: "Luxury Jar Candles", subtitle: "An everyday ritual, beautifully refined.", image: images.terracottaFloral, category: "Jar Candles", position: "center" },
  { title: "Gift Collections", subtitle: "Thoughtful gifts with a personal glow.", image: images.teddyGift, category: "Gifts", position: "center 82%" },
  { title: "Classical Arch Sculpture", subtitle: "Hand-poured botanical & classical artistry.", image: images.archSculpture, category: "Decorative", position: "center" },
  { title: "Floral Petal Candles", subtitle: "Vibrant blossoms crafted in pure wax.", image: images.floralPetals, category: "Scented", position: "center" },
  { title: "Cream Teddy Gift Candle", subtitle: "A sweet keepsake wrapped in ribbon.", image: images.creamTeddy, category: "Gifts", position: "center" },
  { title: "Heart Rose Candles", subtitle: "Delicate petals for heartfelt moments.", image: images.heartRoses, category: "Gifts", position: "center" },
];
