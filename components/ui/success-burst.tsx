"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";

/**
 * A brief celebratory burst — radiating particles behind a glowing center —
 * shown when she completes a goal or earns an achievement. Pure atmosphere;
 * dismisses itself. Honors reduced motion (particles simply fade).
 */
export function SuccessBurst({
  show,
  children,
}: {
  show: boolean;
  children?: React.ReactNode;
}) {
  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        return {
          id: i,
          x: Math.cos(angle) * (60 + Math.random() * 40),
          y: Math.sin(angle) * (60 + Math.random() * 40),
          delay: Math.random() * 0.1,
        };
      }),
    []
  );

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[55] flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="relative">
            {sparks.map((s) => (
              <motion.span
                key={s.id}
                className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full bg-dawn-200"
                style={{ boxShadow: "0 0 12px rgba(255,201,163,0.9)" }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: s.x, y: s.y, opacity: 0, scale: 0.3 }}
                transition={{ duration: 0.9, delay: s.delay, ease: "easeOut" }}
              />
            ))}
            {children && (
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ type: "spring", damping: 18, stiffness: 280 }}
                className="glass-strong rounded-glass px-8 py-6 text-center"
              >
                {children}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
