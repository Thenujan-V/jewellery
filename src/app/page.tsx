import BridalFilm from "@/components/home/BridalFilm";
import CollectionsJourney from "@/components/home/CollectionsJourney";
import Commission from "@/components/home/Commission";
import Craft from "@/components/home/Craft";
import FeaturedStory from "@/components/home/FeaturedStory";
import Hero from "@/components/home/Hero";
import Manifesto from "@/components/home/Manifesto";
import Showcase from "@/components/home/Showcase";
import VisitSection from "@/components/VisitSection";
import { counts } from "@/data/products";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto total={counts.all} />
      <CollectionsJourney counts={counts} />
      <FeaturedStory total={counts.all} />
      <Showcase />
      <BridalFilm />
      <Craft />
      <Commission />
      <VisitSection />
    </>
  );
}
