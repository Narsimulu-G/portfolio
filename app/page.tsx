import { getPublicPortfolioContent } from "@/lib/content";
import GlassHero from "../components/glass-hero";

export default async function Page() {
  const content = await getPublicPortfolioContent();
  return <GlassHero content={content} />;
}
