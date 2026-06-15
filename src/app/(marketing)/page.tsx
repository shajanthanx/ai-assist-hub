import { Hero } from "@/components/marketing/Hero";
import { FeatureGrid } from "@/components/marketing/FeatureGrid";
import { AssetTypeShowcase } from "@/components/marketing/AssetTypeShowcase";
import { CtaBanner } from "@/components/marketing/CtaBanner";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <FeatureGrid />
      <AssetTypeShowcase />
      <CtaBanner />
    </>
  );
}
