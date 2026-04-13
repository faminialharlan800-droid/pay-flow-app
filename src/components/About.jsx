import React, { forwardRef } from 'react';

const About = forwardRef(({ onBack, aboutImage }, ref) => {
  return (
    <div id="about" ref={ref} className="min-h-screen w-full flex flex-col py-24 px-4 md:px-12 max-w-7xl mx-auto border-b border-gray-100">
      <button 
        onClick={() => onBack('Hero')}
        className="self-start mb-12 flex items-center gap-2 text-[#0e2c2c] hover:text-gray-400 transition-all group"
      >
        <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        <span className="text-xs font-bold tracking-[0.2em] uppercase">Back</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center w-full flex-1">
        <div className="relative animate-in zoom-in duration-1000">
          <img src={aboutImage} alt="River Landscape" className="rounded-3xl shadow-2xl w-full h-[600px] object-cover animate-float"/>
        </div>
        <div className="space-y-8 animate-in slide-in-from-right duration-1000">
          <p className="text-xs tracking-[0.4em] uppercase text-gray-400 font-bold">The Essence of Flow</p>
          <h2 className="text-5xl md:text-7xl font-['Playfair_Display'] italic text-[#0e2c2c] leading-tight">Flowing with Nature's Rhythm</h2>
          <p className="text-lg text-gray-600 leading-relaxed font-light">
            Wealthstream was founded on the belief that life should flow as effortlessly as a river. We specialize in creating spaces that harmonize with the natural environment, where the energy of the water brings prosperity and peace to every home. Our mission is to provide a sanctuary where your story can unfold in perfect rhythm with the world around you.
          </p>
        </div>
      </div>
    </div>
  );
});

export default About;
