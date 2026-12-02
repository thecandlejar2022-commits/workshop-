import { createFileRoute } from "@tanstack/react-router";
import { PageIntro, StorySection, ValuesStrip, WorkshopSection } from "@/components/candle-sections";
import { pageHead } from "@/lib/workshop";
export const Route = createFileRoute("/about")({ head: () => pageHead("Our Story", "Meet THE CANDLE JAR: nature-inspired handmade candles, crafted with passion, creativity, and care."), component: About });
function About() { return <><PageIntro eyebrow="MADE BY HAND. FELT BY HEART." title="A Story in Every Candle." description="The simple joy of making something beautiful, and sharing its warmth with you." /><StorySection full /><ValuesStrip /><WorkshopSection /></>; }
