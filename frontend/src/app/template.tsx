"use client";

import { motion } from "framer-motion";

/** Transisi halus saat berpindah halaman. Hanya opacity dan geser vertikal supaya elemen fixed/sticky tidak terganggu. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}