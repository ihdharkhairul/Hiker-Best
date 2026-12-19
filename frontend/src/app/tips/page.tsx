import PublicPageHeader from "@/components/PublicPageHeader";
import TipBrowser from "@/components/TipBrowser";

export const metadata = { title: "Tips Pendakian" };

export default function TipsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PublicPageHeader title="Tips" accent="Pendakian" sub="Panduan persiapan, peralatan, kesehatan, dan keadaan darurat dari tim HikerBest." />
      <TipBrowser />
    </div>
  );
}
