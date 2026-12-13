"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import MountainCard from "./MountainCard";
import type { Mountain } from "@/lib/mockData";

export default function MountainSwiper({ mountains }: { mountains: Mountain[] }) {
  return (
    <Swiper
      modules={[Pagination, Autoplay]}
      spaceBetween={20}
      slidesPerView={1.1}
      autoplay={{ delay: 4200, disableOnInteraction: true }}
      pagination={{ clickable: true }}
      breakpoints={{
        640: { slidesPerView: 2, spaceBetween: 20 },
        1024: { slidesPerView: 3, spaceBetween: 24 },
      }}
      className="!pb-12 !px-1"
    >
      {mountains.map((mountain) => (
        <SwiperSlide key={mountain.id}>
          <MountainCard mountain={mountain} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}