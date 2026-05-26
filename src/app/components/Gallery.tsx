import { motion } from "motion/react";
import { useState } from "react";

const galleryImages = [
  "https://images.unsplash.com/photo-1501492585564-8550c3b4c99d?q=80&w=800",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800",
  "https://images.unsplash.com/photo-1453614512568-c4024d13c247?q=80&w=800",
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=800",
  "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=800",
  "https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=800",
  "https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=800",
  "https://images.unsplash.com/photo-1559496417-e7f25cb247f6?q=80&w=800",
];

export function Gallery() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="py-20 px-4 relative overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-black to-[#0a0a0a]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="font-serif italic text-6xl md:text-7xl text-red-600 mb-4">Our Space</h2>
          <p className="text-[#f5f5f0]/60 tracking-wide">A glimpse into the Pimm experience</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {galleryImages.map((image, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="relative aspect-square overflow-hidden rounded-lg group cursor-pointer"
            >
              <motion.img
                src={image}
                alt={`Gallery ${index + 1}`}
                className="w-full h-full object-cover"
                animate={{
                  scale: hoveredIndex === index ? 1.1 : 1,
                }}
                transition={{ duration: 0.6 }}
              />
              <div className={`absolute inset-0 bg-gradient-to-t from-red-600/60 via-transparent to-transparent transition-opacity duration-300 ${hoveredIndex === index ? 'opacity-100' : 'opacity-0'}`} />

              {/* Glass overlay effect */}
              <div className={`absolute inset-0 backdrop-blur-[2px] bg-white/5 transition-opacity duration-300 ${hoveredIndex === index ? 'opacity-100' : 'opacity-0'}`} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
