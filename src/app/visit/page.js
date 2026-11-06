import PublicNav from "@/components/PublicNav";
import StarField from "@/components/StarField";
import EarthSection from "@/components/EarthSection";

export default function VisitPage() {
  return (
    <div className="bl-page">
      <PublicNav />
      <div className="bl-visit">
        <StarField />
        <EarthSection />
      </div>
    </div>
  );
}