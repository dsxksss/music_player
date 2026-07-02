import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface InteractiveBackgroundProps {
  imageUrl: string;
}

export default function InteractiveBackground({ imageUrl }: InteractiveBackgroundProps) {
  return (
    <div className="absolute inset-0 overflow-hidden w-full h-full -z-10 bg-slate-950">
      <AnimatePresence mode="popLayout">
        <motion.div
          key={imageUrl}
          initial={{ opacity: 0, scale: 1.15 }}
          animate={{ opacity: 1, scale: 1.05 }}
          exit={{ opacity: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={imageUrl}
            alt="Dynamic background"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover select-none pointer-events-none filter brightness-75 contrast-110 saturate-[1.1]"
          />
        </motion.div>
      </AnimatePresence>

      {/* Atmospheric vignette overlays to match Apple UI style */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-black/30 pointer-events-none" />
      <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/10 to-black/50 pointer-events-none" />
    </div>
  );
}
