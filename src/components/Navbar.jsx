import React from 'react';

const Navbar = ({ navLinks, activeSection, onNavClick, currentUser, onLogout, onAuthClick }) => {
  return (
    <div className="w-full bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-6 flex items-center justify-between text-[#0e2c2c] sticky top-0 z-40">
      <div className="text-2xl font-['Playfair_Display'] italic font-bold tracking-tighter cursor-pointer" onClick={() => onNavClick('Hero')}>Flow Pay.</div>
      
      <nav className="hidden md:flex items-center gap-10">
        {navLinks.map((link) => (
          <button
            key={link.name}
            onClick={() => onNavClick(link.section)}
            className={`text-xs font-bold tracking-[0.2em] uppercase transition-colors hover:text-gray-400 ${activeSection === link.section ? 'border-b-2 border-[#0e2c2c] pb-1' : ''}`}
          >
            {link.name}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-4">
        {currentUser ? (
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-[#0e2c2c] uppercase tracking-widest">{currentUser.name}</p>
              <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">Customer</p>
            </div>
            <button 
              onClick={onLogout}
              className="bg-[#0e2c2c] text-white px-6 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all"
            >
              Logout
            </button>
          </div>
        ) : (
          <button 
            onClick={onAuthClick}
            className="border-2 border-[#0e2c2c] text-[#0e2c2c] px-6 py-2 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-[#0e2c2c] hover:text-white transition-all"
          >
            Sign In
          </button>
        )}
        
        {/* Mobile Menu Trigger */}
        <button 
          className="md:hidden p-2"
          onClick={() => onNavClick('Menu')}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Navbar;
