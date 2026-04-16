"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useScroll, useTransform, useSpring, motion } from "framer-motion";

/**
 * Scroll-driven canvas hero that loads the actual frame images from
 * public/images/window-hero/ and public/images/mobile-hero/.
 *
 * CRITICAL FIX: The actual files are named `ezgif-frame-001.jpg` (3-digit
 * zero-padded, .jpg extension) — NOT `1.webp` as the old code assumed.
 */

const TOTAL_FRAMES = 200;

/** Zero-pad a number to 3 digits: 1 → "001" */
const pad = (n: number) => String(n).padStart(3, "0");

export default function CanvasHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState(false);
  const imagesMap = useRef<Map<number, HTMLImageElement>>(new Map());
  const animationFrameId = useRef<number | null>(null);
  const lastDrawnFrame = useRef<number>(-1);

  /* -- Framer-motion scroll tracking --------------------------- */
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    damping: 30,
    stiffness: 100,
    mass: 0.1,
  });

  const currentFrame = useTransform(smoothProgress, [0, 1], [1, TOTAL_FRAMES]);

  /* -- Responsive breakpoint ----------------------------------- */
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  /* -- Render a frame to the canvas ---------------------------- */
  const renderFrame = useCallback((frameProgress: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frameIdx = Math.max(1, Math.min(Math.round(frameProgress), TOTAL_FRAMES));
    if (lastDrawnFrame.current === frameIdx) return;

    const img = imagesMap.current.get(frameIdx);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    // High-DPI support
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
    }

    // Cover-fit the image
    const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const x = (canvas.width - w) / 2;
    const y = (canvas.height - h) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, x, y, w, h);
    lastDrawnFrame.current = frameIdx;
  }, []);

  const requestRender = useCallback(
    (frameProgress: number) => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = requestAnimationFrame(() => renderFrame(frameProgress));
    },
    [renderFrame]
  );

  /* -- Preload images ------------------------------------------ */
  useEffect(() => {
    const prefix = isMobile ? "/images/mobile-hero/" : "/images/window-hero/";
    imagesMap.current.clear();
    lastDrawnFrame.current = -1;

    const loadImage = (index: number): Promise<void> =>
      new Promise((resolve) => {
        if (imagesMap.current.has(index)) {
          resolve();
          return;
        }
        const img = new Image();
        // Actual filename: ezgif-frame-001.jpg  (3-digit zero-padded, JPG)
        img.src = `${prefix}ezgif-frame-${pad(index)}.jpg`;
        img.onload = () => {
          imagesMap.current.set(index, img);
          // Render first frame immediately
          if (index === 1) requestRender(1);
          resolve();
        };
        img.onerror = () => resolve(); // skip broken frames silently
      });

    const preload = async () => {
      // Critical first batch — load synchronously for instant UX
      const firstBatch: Promise<void>[] = [];
      for (let i = 1; i <= Math.min(30, TOTAL_FRAMES); i++) {
        firstBatch.push(loadImage(i));
      }
      await Promise.all(firstBatch);

      // Background-load the rest in small batches
      const BATCH = 20;
      for (let start = 31; start <= TOTAL_FRAMES; start += BATCH) {
        const batch: Promise<void>[] = [];
        for (let i = start; i < start + BATCH && i <= TOTAL_FRAMES; i++) {
          batch.push(loadImage(i));
        }
        await Promise.all(batch);
        // Yield to the main thread between batches
        await new Promise((r) => setTimeout(r, 0));
      }
    };

    preload();
  }, [isMobile, requestRender]);

  /* -- Subscribe to scroll progress ---------------------------- */
  useEffect(() => {
    const unsub = currentFrame.on("change", (latest) => requestRender(latest));
    const handleResize = () => requestRender(currentFrame.get());
    window.addEventListener("resize", handleResize);

    return () => {
      unsub();
      window.removeEventListener("resize", handleResize);
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [currentFrame, requestRender]);

  /* -- JSX ----------------------------------------------------- */
  return (
    <div
      ref={containerRef}
      className="relative h-[400vh] bg-slate-900 w-full"
      id="hero"
    >
      {/* Sticky full-viewport wrapper */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Canvas — absolute fill */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-black/40 pointer-events-none" />

        {/* Text overlay */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative z-10 text-center flex flex-col items-center px-4"
        >
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tight mb-6 drop-shadow-lg">
            Cook. Share. Connect.
          </h1>
          <p className="text-xl md:text-2xl text-white/80 max-w-2xl font-medium mb-10 drop-shadow-md">
            Turn your recipes into stories. Connect with food lovers.
          </p>
          <a
            href="/login"
            className="px-8 py-4 bg-primary text-white font-bold text-lg rounded-full shadow-[0_0_40px_-5px_rgba(255,140,66,0.5)] hover:shadow-[0_0_60px_-5px_rgba(255,140,66,0.7)] hover:bg-primary-hover transition-all hover:-translate-y-1"
          >
            Start Sharing
          </a>
        </motion.div>
      </div>
    </div>
  );
}
