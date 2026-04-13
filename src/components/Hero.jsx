import React from 'react';

const Hero = ({ showNav, onWelcomeClick, onNavClick, heroImage, currentUser, onLogout, onAuthClick }) => {
  return (
    <div className="h-screen w-full relative overflow-hidden flex flex-col items-center justify-center snap-start">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 animate-hero-bg"
        style={{
          backgroundImage: `url('1.jpg.jpg')`,
          filter: showNav ? 'blur(10px) brightness(0.5)' : 'none'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30"></div>
      </div>

      {/* Top Navigation for Hero (Optional, for better UX) */}
      <div className={`absolute top-0 left-0 w-full p-8 flex justify-between items-center z-20 transition-all duration-700 ${showNav ? 'opacity-0 -translate-y-10' : 'opacity-100 translate-y-0'}`}>
        <div className="text-2xl font-['Playfair_Display'] italic font-bold tracking-tighter text-white">Flow Pay.</div>
        <div className="flex items-center gap-6">
          {currentUser && (
            <div className="flex items-center gap-4 bg-black/20 backdrop-blur-md px-6 py-2 rounded-full border border-white/10">
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">{currentUser.name}</span>
              <button 
                onClick={onLogout}
                className="text-[10px] font-bold text-white/60 uppercase tracking-widest hover:text-white transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Hero Content */}
      <div className={`relative z-10 w-full max-w-7xl mx-auto flex flex-col items-center justify-center text-white text-center transition-all duration-700 px-4 ${showNav ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <div className="max-w-2xl mb-8 animate-in slide-in-from-top duration-700">
          <p className="text-xs md:text-sm font-light leading-relaxed opacity-90 tracking-wide">
            I’m assuming you want to shift the focus from the physical buildings to the natural, flowing energy of a river while keeping that same thoughtful, serene tone.
          </p>
        </div>
        <div className="mb-12 animate-in zoom-in duration-1000">
          <h1 className="text-4xl md:text-6xl lg:text-[5.5rem] font-['Playfair_Display'] italic tracking-tight leading-[1.1] max-w-4xl mx-auto">
            Wealthstream: <span className="font-['Playfair_Display'] not-italic">The Inexhaustible Confluence of Prosperity</span>
          </h1>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <button 
            onClick={() => onNavClick('Home')}
            className="bg-[#0e2c2c] hover:bg-[#1a3d3d] active:scale-95 text-white px-10 py-4 rounded-full text-[10px] font-bold tracking-[0.3em] uppercase transition-all duration-300 transform shadow-2xl animate-welcome"
          >
            WELCOME
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;
