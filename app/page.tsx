import Hero from "@/components/home/Hero";
import TrustStrip from "@/components/home/TrustStrip";
import SignatureGallery from "@/components/home/SignatureGallery";
import Occasions from "@/components/home/Occasions";
import Showcase from "@/components/home/Showcase";
import Packages from "@/components/home/Packages";
import Testimonials from "@/components/home/Testimonials";
import FAQ from "@/components/home/FAQ";
import CTABanner from "@/components/CTABanner";
import RecentlyViewed from "@/components/RecentlyViewed";
import StickyOrderBar from "@/components/home/StickyOrderBar";
import { homeJsonLd } from "@/lib/structured-data";

export default function HomePage() {
  return (
    <>
      {/* "<" escaped so text can never close the script tag */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd()).replace(/</g, "\\u003c") }}
      />
      <Hero />

      <TrustStrip />
      <RecentlyViewed />
      <SignatureGallery />

      <Occasions />
      <div className="band-warm">
        <Showcase />
      </div>

      <div className="band-dark">
        <Packages />
      </div>

      <div className="band-warm">
        <Testimonials />
        <FAQ />
      </div>
      <CTABanner />
      <StickyOrderBar />
    </>
  );
}
