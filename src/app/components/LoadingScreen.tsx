import { motion } from "motion/react";
import { Coffee } from "lucide-react";

export function LoadingScreen() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
    >
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="inline-block mb-6"
          >
            <Coffee className="w-16 h-16 text-red-600" />
          </motion.div>

          <h1 className="font-serif italic text-6xl text-red-600 mb-4">Pimm</h1>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "200px" }}
            transition={{ duration: 1.5, delay: 0.3 }}
            className="h-0.5 bg-gradient-to-r from-transparent via-red-600 to-transparent mx-auto"
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
