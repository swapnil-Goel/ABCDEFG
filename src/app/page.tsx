import { Hero } from "@/components/marketing/hero";
import { TrustStrip } from "@/components/marketing/trust-strip";
import { CategoryGrid } from "@/components/marketing/category-grid";
import { FeaturedListings } from "@/components/marketing/featured-listings";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Testimonials } from "@/components/marketing/testimonials";
import { Faq } from "@/components/marketing/faq";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { getFeaturedListings, getCategoryCounts, getListings } from "@/server/listings";
import { getHomeCampus } from "@/server/campus";
import { HERO_FLOATING_LISTING_IDS } from "@/data/listings";

export default async function HomePage() {
  const campus = await getHomeCampus();
  const campusId = campus.id;

  const [featured, counts, all] = await Promise.all([
    getFeaturedListings(campusId, 8),
    getCategoryCounts(campusId),
    getListings({ campusId, limit: 24 }),
  ]);

  const floatingIds: readonly string[] = HERO_FLOATING_LISTING_IDS;
  const floating = all.filter((l) => floatingIds.includes(l.id));
  const heroCards = (floating.length >= 2 ? floating : all).slice(0, 2);

  return (
    <>
      <Hero floating={heroCards} />
      <TrustStrip />
      <CategoryGrid counts={counts} />
      <FeaturedListings listings={featured} />
      <HowItWorks />
      <Testimonials />
      <Faq />
      <CtaBanner />
    </>
  );
}
