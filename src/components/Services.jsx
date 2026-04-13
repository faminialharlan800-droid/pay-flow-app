import React, { forwardRef } from 'react';

const Services = forwardRef(({ onBack }, ref) => {
  const services = [
    {
      title: "River Floating",
      desc: "Experience the peaceful flow of Lisap River with our floating tubes and riverside cottages.",
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 21c4.97 0 9-4.03 9-9s-4.03-9-9-9-9 4.03-9 9 4.03 9 9 9z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/><path d="M12 15a3 3 0 100-6 3 3 0 000 6z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    },
    {
      title: "Nature Retreat",
      desc: "A perfect getaway for families and friends who want to relax and reconnect with nature.",
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    },
    {
      title: "Kubo Experience",
      desc: "Feel the authentic provincial vibes in our traditional kubos with a modern touch near the river.",
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    },
    {
      title: "Event Hosting",
      desc: "Make your occasions special at our spacious and beautiful riverside venue.",
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5L6 9m0 0l1.333-1M6 9h12a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V9a2 2 0 012-2m12 2l-5-4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
    }
  ];

  return (
    <div id="services" ref={ref} className="min-h-screen w-full flex flex-col py-24 px-4 md:px-12 max-w-7xl mx-auto border-b border-gray-100">
      <button 
        onClick={() => onBack('Hero')}
        className="self-start mb-12 flex items-center gap-2 text-[#0e2c2c] hover:text-gray-400 transition-all group"
      >
        <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        <span className="text-xs font-bold tracking-[0.2em] uppercase">Back</span>
      </button>

      <div className="w-full flex-1">
        <div className="text-center mb-20 space-y-4">
          <p className="text-xs tracking-[0.4em] uppercase text-gray-400 font-bold">Experience the Flow</p>
          <h2 className="text-5xl md:text-7xl font-['Playfair_Display'] italic text-[#0e2c2c]">Lisap River Wonders</h2>
          <p className="max-w-2xl mx-auto text-gray-500 font-light leading-relaxed">Discover the beauty and serenity of Lisap River. We offer services and facilities that bring you closer to nature's flow.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, idx) => (
            <div key={idx} className="bg-white p-10 rounded-3xl border border-gray-100 hover:border-[#0e2c2c]/20 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-[#0e2c2c] group-hover:bg-[#0e2c2c] group-hover:text-white transition-all duration-500 mb-8">
                {service.icon}
              </div>
              <h3 className="text-2xl font-['Playfair_Display'] italic text-[#0e2c2c] mb-4">{service.title}</h3>
              <p className="text-gray-500 text-sm font-light leading-relaxed">{service.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default Services;
