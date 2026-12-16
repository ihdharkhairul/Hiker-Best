import { Suspense } from "react";
import BookingWizard from "@/components/booking/BookingWizard";

export default function BookingBuatPage() {
  return <Suspense fallback={null}><BookingWizard /></Suspense>;
}