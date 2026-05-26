import { useState, useEffect } from "react";
import { AnimatePresence } from "motion/react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { ReservationSystem } from "./components/ReservationSystem";
import { Gallery } from "./components/Gallery";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { LoadingScreen } from "./components/LoadingScreen";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Smooth scroll to section
  const scrollToSection = (sectionId: string) => {
    if (sectionId === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  // Scroll to reservation from hero button
  const handleReserveClick = () => {
    scrollToSection("reservation");
  };

  return (
    <>
      <AnimatePresence>
        {isLoading && <LoadingScreen />}
      </AnimatePresence>

      {!isLoading && (
        <div className="min-h-screen bg-black text-[#f5f5f0] overflow-x-hidden">
          <Navbar onNavigate={scrollToSection} />

          <main>
            <Hero onReserveClick={handleReserveClick} />
            <ReservationSystem />
            <div id="gallery">
              <Gallery />
            </div>
            <div id="contact">
              <Contact />
            </div>
          </main>

          <Footer />
        </div>
      )}
    </>
  );
}