import WeatherBoard from "@/components/weather/WeatherBoard";

export const metadata = { title: "Cuaca Gunung" };

export default function CuacaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6"><h1 className="text-3xl font-black sm:text-5xl">Cuaca <span className="text-[var(--hb-accent)]">Gunung</span></h1><p className="hb-mute mt-2 max-w-2xl text-sm sm:text-base">Prakiraan resmi BMKG untuk kawasan di sekitar tiap gunung. Suhu di puncak biasanya lebih dingin dari yang tertera.</p></div>
      <WeatherBoard role="public" />
    </div>
  );
}