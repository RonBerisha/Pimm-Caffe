import { motion } from "motion/react";
import { MapPin, Clock, Phone, Mail, Instagram, Facebook, Twitter } from "lucide-react";

export function Contact() {
  return (
    <section className="py-20 px-4 relative overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-[#0a0a0a] to-black" />
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-600/5 rounded-full blur-[120px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="font-serif italic text-6xl md:text-7xl text-red-600 mb-4">Visit Us</h2>
          <p className="text-[#f5f5f0]/60 tracking-wide">We're waiting to serve you</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="backdrop-blur-xl bg-white/5 p-6 rounded-xl border border-red-600/20 hover:border-red-600/40 transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-red-600 mb-2">Address</h3>
                  <p className="text-[#f5f5f0]/80">123 Elegance Avenue</p>
                  <p className="text-[#f5f5f0]/80">Paris, France 75008</p>
                </div>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/5 p-6 rounded-xl border border-red-600/20 hover:border-red-600/40 transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-red-600 mb-2">Opening Hours</h3>
                  <p className="text-[#f5f5f0]/80">Monday - Friday: 8:00 AM - 10:00 PM</p>
                  <p className="text-[#f5f5f0]/80">Saturday - Sunday: 9:00 AM - 11:00 PM</p>
                </div>
              </div>
            </div>

            <div className="backdrop-blur-xl bg-white/5 p-6 rounded-xl border border-red-600/20 hover:border-red-600/40 transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-red-600/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-red-600 mb-2">Contact</h3>
                  <p className="text-[#f5f5f0]/80">+33 1 23 45 67 89</p>
                  <p className="text-[#f5f5f0]/80 flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    hello@pimm.cafe
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="backdrop-blur-xl bg-white/5 p-2 rounded-xl border border-red-600/20 h-[400px]"
          >
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.2916899913183!2d2.3124822!3d48.8738477!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66fec70fb1d8d%3A0x40b82c3688c9460!2sArc%20de%20Triomphe!5e0!3m2!1sen!2sfr!4v1234567890"
              width="100%"
              height="100%"
              style={{ border: 0, borderRadius: '0.5rem' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="opacity-80 hover:opacity-100 transition-opacity duration-300"
            />
          </motion.div>
        </div>

        {/* Social Media */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <h3 className="text-red-600 mb-6">Follow Our Journey</h3>
          <div className="flex justify-center gap-6">
            {[
              { Icon: Instagram, href: "#" },
              { Icon: Facebook, href: "#" },
              { Icon: Twitter, href: "#" },
            ].map(({ Icon, href }, index) => (
              <motion.a
                key={index}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-14 h-14 backdrop-blur-xl bg-white/5 rounded-full flex items-center justify-center border border-red-600/30 hover:border-red-600 hover:bg-red-600/10 transition-all duration-300"
                whileHover={{ scale: 1.1, y: -5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-6 h-6 text-red-600" />
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
