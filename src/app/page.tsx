import {
  BestSellersSection,
  CategorySection,
  FeaturedCollectionSection,
  HeroSection,
  NewArrivalsSection,
  NewsletterSection,
  PromoBannerSection,
  WhyFitWearSection,
} from "@/features/home";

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
