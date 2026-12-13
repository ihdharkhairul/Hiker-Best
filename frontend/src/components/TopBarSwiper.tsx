"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { CloudSun, Ticket, Award } from "lucide-react";
import "swiper/css";

const ITEMS = [
  { icon: CloudSun, text: "Cuaca cerah di 8 gunung hari ini, cek status jalur sebelum berangkat" },
  { icon: Ticket, text: "Booking pendakian online 4 langkah, tiket langsung terbit" },
  { icon: Award, text: "Raih sertifikat digital QR dan level Bronze sampai Expert Hiker" },
];

export default function TopBarSwiper() {
  return (
    <div className="lg-glass-dark text-[11px] font-medium text-emerald-50 sm:text-xs">
      <Swiper modules={[Autoplay]} direction="vertical" loop speed={700} allowTouchMove={false}
        autoplay={{ delay: 3500, disableOnInteraction: false }} className="h-9">
        {ITEMS.map((it) => (
          <SwiperSlide key={it.text} className="!flex items-center justify-center gap-2 px-4 text-center">
            <it.icon className="h-3.5 w-3.5 shrink-0 text-emerald-200" strokeWidth={2} />
            <span className="truncate">{it.text}</span>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}