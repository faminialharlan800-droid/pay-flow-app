import React, { forwardRef } from 'react';

const Home = forwardRef(({ onBack, properties, homeImage }, ref) => {
  // Use the first property as fallback if homeImage is not provided
  const featuredProperty = properties && properties.length > 0 ? properties[0] : null;

  return (
    <div id="home" ref={ref} className="min-h-screen w-full flex flex-col py-24 px-4 md:px-12 max-w-7xl mx-auto border-b border-gray-100">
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
        <div className="space-y-8 animate-in slide-in-from-left duration-1000">
          <h2 className="text-5xl md:text-7xl font-['Playfair_Display'] italic text-[#0e2c2c] leading-tight">Guided by the <br /> River's Timeless Flow</h2>
          <p className="text-lg text-gray-600 leading-relaxed font-light">
            {featuredProperty ? `Experience the serenity of ${featuredProperty.name}. ` : ''}
            Our vision shifts from the static nature of buildings to the dynamic, life-giving energy of the water. We embrace the river's path—thoughtful, serene, and ever-flowing—to create a sanctuary that breathes with nature.
          </p>
          <button 
            onClick={() => onBack('Services')}
            className="border-b-2 border-[#0e2c2c] pb-1 text-sm font-bold tracking-widest uppercase hover:text-gray-400 hover:border-gray-400 transition-all"
          >
            Explore the Flow
          </button>
        </div>
        <div className="relative animate-in zoom-in duration-1000">
          <img 
            src={homeImage || (featuredProperty ? featuredProperty.image : 'https://images.unsplash.com/photo-1437719417032-8595fd9e9dc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80')} 
            alt="River Scene" 
            className="rounded-3xl shadow-2xl w-full h-[600px] object-cover animate-float"
          />
        </div>
      </div>

      {/* New Content Section: Nature's Highlights */}
      <div className="mt-32 space-y-16 animate-in fade-in duration-1000 delay-500">
        <div className="text-center space-y-4">
          <h3 className="text-4xl md:text-5xl font-['Playfair_Display'] italic text-[#0e2c2c]">Nature's Highlights</h3>
          <p className="text-gray-500 max-w-2xl mx-auto font-light tracking-wide">
            Discover the unique elements that make Lisap River Wonders a sanctuary for the soul and a playground for the heart.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              title: 'Crystal Waters', 
              desc: 'Fresh, flowing water directly from the mountain springs, perfect for a refreshing dip.',
              icon: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9'
            },
            { 
              title: 'Lush Greenery', 
              desc: 'Surround yourself with native trees and plants that provide natural shade and pure air.',
              icon: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z'
            },
            { 
              title: 'Serene Sunset', 
              desc: 'Witness the golden hour as it reflects off the river ripples, creating a magical atmosphere.',
              icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l.707.707M6.343 6.343l.707-.707M12 7a5 5 0 100 10 5 5 0 000-10z'
            }
          ].map((item, idx) => (
            <div key={item.title} className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 group">
              <div className="w-12 h-12 bg-[#0e2c2c]/5 rounded-2xl flex items-center justify-center text-[#0e2c2c] mb-6 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={item.icon} />
                </svg>
              </div>
              <h4 className="text-xl font-bold text-[#0e2c2c] mb-4">{item.title}</h4>
              <p className="text-sm text-gray-500 leading-relaxed font-light">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* New Content Section: Guest Reviews */}
      <div className="mt-40 mb-20 space-y-16 animate-in fade-in duration-1000 delay-700">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="space-y-4 max-w-xl text-left">
            <h3 className="text-4xl md:text-5xl font-['Playfair_Display'] italic text-[#0e2c2c]">Voices from the River</h3>
            <p className="text-gray-500 font-light tracking-wide leading-relaxed">
              Hear from those who have already experienced the magic of Lisap River Wonders. Their stories flow like the water itself.
            </p>
          </div>
          <button 
            onClick={() => onBack('Contact')}
            className="bg-[#0e2c2c] text-white px-10 py-4 rounded-full text-[10px] font-bold tracking-[0.3em] uppercase hover:bg-[#1a3d3d] transition-all shadow-xl"
          >
            Share Your Story
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {[
            { 
              name: 'Sarah Jane', 
              role: 'Nature Lover',
              text: 'The most peaceful weekend I’ve had in years. The sound of the river is truly healing. The kubos are clean and very comfortable!',
              rating: 5
            },
            { 
              name: 'Mark Anthony', 
              role: 'Family Trip',
              text: 'My kids loved the crystal clear water. It’s safe, beautiful, and very affordable. A hidden gem in Lisap!',
              rating: 5
            }
          ].map((review, idx) => (
            <div key={review.name} className="flex flex-col gap-6 p-8 bg-[#0e2c2c]/5 rounded-[3rem] border border-transparent hover:border-[#0e2c2c]/10 transition-all duration-500">
              <div className="flex gap-1 text-orange-400">
                {[...Array(review.rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-lg italic font-['Playfair_Display'] text-[#0e2c2c] leading-relaxed">"{review.text}"</p>
              <div className="flex items-center gap-4 mt-auto">
                <div className="w-10 h-10 bg-[#0e2c2c] rounded-full flex items-center justify-center text-white font-bold text-xs">{review.name[0]}</div>
                <div>
                  <p className="text-sm font-bold text-[#0e2c2c]">{review.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{review.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
});

export default Home;
