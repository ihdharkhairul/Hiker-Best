"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const trig = (el: Element, start: string) => ({ trigger: el, start, once: true });
const delay = (el: HTMLElement) => Number(el.dataset.delay ?? 0) || 0;

/** Pasang animasi pada elemen bertanda data-* yang belum diproses. Aman dipanggil berulang. */
function run(root: ParentNode) {
  root.querySelectorAll<HTMLElement>("[data-split]:not([data-mo])").forEach((el) => {
    gsap.fromTo(el.querySelectorAll(".hb-wi"), { yPercent: 118, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.85, ease: "power3.out", stagger: 0.06, delay: delay(el), scrollTrigger: trig(el, "top 92%") });
    el.setAttribute("data-mo", "1");
  });
  root.querySelectorAll<HTMLElement>("[data-reveal]:not([data-mo])").forEach((el) => {
    // Fade-in lembut: naik sedikit, dari buram ke tajam (terasa halus, tidak kaku).
    gsap.fromTo(el, { y: 36, opacity: 0, filter: "blur(8px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.05, ease: "expo.out", delay: delay(el), clearProps: "transform,opacity,filter", scrollTrigger: trig(el, "top 90%") });
    el.setAttribute("data-mo", "1");
  });
  // Jaring pengaman: kartu (.hb-card) yang belum diberi atribut animasi dan tidak berada di dalam blok beranimasi ikut muncul saat digulir.
  root.querySelectorAll<HTMLElement>(".hb-card:not([data-mo])").forEach((el) => {
    if (el.closest("[data-reveal],[data-stagger],[data-mo],[role=dialog]") && el.closest("[data-reveal],[data-stagger],[data-mo],[role=dialog]") !== el) return;
    gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", clearProps: "transform,opacity", scrollTrigger: trig(el, "top 92%") });
    el.setAttribute("data-mo", "1");
  });
  root.querySelectorAll<HTMLElement>("[data-stagger]:not([data-mo])").forEach((el) => {
    gsap.fromTo(Array.from(el.children), { y: 30, opacity: 0, filter: "blur(6px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.95, ease: "expo.out", stagger: 0.09, delay: delay(el), clearProps: "transform,opacity,filter", scrollTrigger: trig(el, "top 90%") });
    el.setAttribute("data-mo", "1");
  });
  root.querySelectorAll<HTMLElement>("[data-img-reveal]:not([data-mo])").forEach((el) => {
    gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0% round 24px)" },
      { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.1, ease: "power3.inOut", delay: delay(el), clearProps: "clipPath", scrollTrigger: trig(el, "top 90%") });
    const img = el.querySelector("img");
    if (img) gsap.fromTo(img, { scale: 1.22 }, { scale: 1, duration: 1.5, ease: "power3.out", delay: delay(el), scrollTrigger: trig(el, "top 90%") });
    el.setAttribute("data-mo", "1");
  });
  root.querySelectorAll<HTMLElement>("[data-parallax]:not([data-mo])").forEach((el) => {
    const s = parseFloat(el.dataset.parallax ?? "0.1") || 0.1;
    gsap.to(el, { yPercent: -s * 100, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true } });
    el.setAttribute("data-mo", "1");
  });
}

/** Lenis (scroll halus) + GSAP ScrollTrigger. Animasi ditempel lewat atribut data-split, data-reveal, data-stagger, data-img-reveal, data-parallax. */
export default function MotionController() {
  const pathname = usePathname();

  useEffect(() => {
    if (reduced()) return;
    // allowNestedScroll: area yang bisa di-scroll di dalam halaman (sidebar panel, menu akun, modal, daftar) tetap bisa di-scroll
    // dengan roda mouse/touchpad; sebelumnya Lenis menangkap roda sehingga menu panel user/admin tidak bisa digulir ke bawah.
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, anchors: true, allowNestedScroll: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
  }, []);

  useEffect(() => {
    if (reduced()) return;
    const root = document.documentElement;
    root.setAttribute("data-hb-motion", "1");
    let raf = 0;
    let started = false;
    const sweep = () => {
      ScrollTrigger.getAll().forEach((t) => { const el = t.trigger as Element | undefined; if (el && !el.isConnected) t.kill(); });
      run(document.body);
    };
    const schedule = () => { if (!started) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(sweep); };
    const start = () => { started = true; sweep(); };

    const waitIntro = !root.hasAttribute("data-hb-seen") && !!document.getElementById("hb-intro");
    let timer = 0;
    if (waitIntro) { window.addEventListener("hb-intro-done", start, { once: true }); timer = window.setTimeout(start, 4500); } else start();

    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); cancelAnimationFrame(raf); window.clearTimeout(timer); window.removeEventListener("hb-intro-done", start); };
  }, []);

  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => window.clearTimeout(t);
  }, [pathname]);

  return null;
}