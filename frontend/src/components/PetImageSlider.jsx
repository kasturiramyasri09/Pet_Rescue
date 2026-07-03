import React, { useState, useEffect } from 'react';

const petImages = [
  'https://images.unsplash.com/photo-1507146426996-ef05306b995a?auto=format&fit=crop&w=1400&q=80', // Dog
  'https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1400&q=80', // Cat
  'https://images.unsplash.com/photo-1494256997604-768d1f608cac?auto=format&fit=crop&w=1400&q=80', // Dog
  'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=1400&q=80', // Cat
];

const PetImageSlider = ({ overlayContent }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % petImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[32px] bg-[#0C2B2C] text-white shadow-[0_35px_75px_rgba(12,43,44,0.35)] login-slide-up">
      {/* Image Slider */}
      <div className="absolute inset-0">
        {petImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <img
              src={image}
              alt={`Pet ${index + 1}`}
              className={`h-full w-full object-cover brightness-90 transition-transform duration-[3000ms] ease-out ${
                index === currentIndex ? 'scale-110' : 'scale-100'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#081E1B]/90 via-[#0C5B55]/70 to-[#D96E8A]/40 z-20" />

      {/* Overlay Content */}
      <div className="relative z-30 flex h-full flex-col justify-between p-8 text-white">
        {overlayContent}
      </div>
    </div>
  );
};

export default PetImageSlider;

