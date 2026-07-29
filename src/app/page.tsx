'use client';

import { theme as themeMap } from "@/agent/theme";
import { Navbar } from "@/components/Navbar";

// Home Components
import Hero from "@/components/home/Hero";
import Stats from "@/components/home/Stats";
import FeaturedNooks from "@/components/home/FeaturedNooks";
import Amenities from "@/components/home/Amenities";
import Spotlights from "@/components/home/Spotlights";
import ProductivityQuiz from "@/components/home/ProductivityQuiz";
import Newsletter from "@/components/home/Newsletter";
import Footer from "@/components/home/Footer";

export default function Home() {
  return (
    <div className={`min-h-screen ${themeMap.background} ${themeMap.text} transition-colors duration-200`}>
      
      {/* Shared Navigation Navbar */}
      <Navbar />

      {/* Modular Section Architecture */}
      <main>
        <Hero />
        <Stats />
        <FeaturedNooks />
        <Amenities />
        <Spotlights />
        <ProductivityQuiz />
        <Newsletter />
      </main>

      {/* Footer component */}
      <Footer />

    </div>
  );
}
