import MountainBrowser from "@/components/MountainBrowser";
import PublicPageHeader from "@/components/PublicPageHeader";

export const metadata = { title: "Destinasi Gunung" };

export default function DestinasiPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PublicPageHeader title="Destinasi" accent="Gunung" sub="Semua gunung di Jawa Barat yang bisa dipesan lewat HikerBest. Pilih gunung untuk melihat jalur, tiket, cuaca, dan ulasan pendaki." />
      <MountainBrowser />
    </div>
  );
}
