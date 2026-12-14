import dynamic from "next/dynamic";
import {
  CategorySection,
  HeroSection,
  NewArrivalsSection,
} from "@/features/home";

const PromoBannerSection = dynamic(() =>
  import("@/features/home/components/promo-banner-section").then(
    (mod) => mod.PromoBannerSection,
  ),
);
const BestSellersSection = dynamic(() =>
  import("@/features/home/components/best-sellers-section").then(
    (mod) => mod.BestSellersSection,
  ),
);
const FeaturedCollectionSection = dynamic(() =>
  import("@/features/home/components/featured-collection-section").then(
    (mod) => mod.FeaturedCollectionSection,
  ),
);
const WhyFitWearSection = dynamic(() =>
  import("@/features/home/components/why-fitwear-section").then(
    (mod) => mod.WhyFitWearSection,
  ),
);
const NewsletterSection = dynamic(() =>
  import("@/features/home/components/newsletter-section").then(
    (mod) => mod.NewsletterSection,
  ),
);

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <CategorySection />
      <NewArrivalsSection />
      <PromoBannerSection />
      <BestSellersSection />
      <FeaturedCollectionSection />
      <WhyFitWearSection />
      <NewsletterSection />
    </main>
  );
}
