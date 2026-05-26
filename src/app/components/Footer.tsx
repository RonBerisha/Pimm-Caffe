import { motion } from "motion/react";
import { Coffee } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative py-12 px-4 bg-black border-t border-red-600/20 overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-red-600/10 blur-[100px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-6"
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3">
            <Coffee className="w-8 h-8 text-red-600" />
            <span className="font-serif italic text-4xl text-red-600">Pimm</span>
          </div>

          {/* Tagline */}
          <p className="text-[#f5f5f0]/60 tracking-[0.2em] uppercase text-sm">
            Where Elegance Meets Coffee
          </p>

          {/* Divider */}
          <div className="w-32 h-px bg-gradient-to-r from-transparent via-red-600 to-transparent mx-auto" />

          {/* Copyright */}
          <p className="text-[#f5f5f0]/40 text-sm">
            © {new Date().getFullYear()} Pimm Café. All rights reserved.
          </p>

          {/* Subtle decoration */}
          <div className="flex justify-center gap-2 pt-4">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 bg-red-600/30 rounded-full"
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
