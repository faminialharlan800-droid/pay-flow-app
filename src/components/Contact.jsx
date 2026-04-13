import React, { forwardRef, useState } from 'react';

const Contact = forwardRef(({ onBack }, ref) => {
  const [formState, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Inquiry',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate sending
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', email: '', subject: 'Inquiry', message: '' });
    }, 5000);
  };

  return (
    <div id="contact" ref={ref} className="min-h-screen w-full flex flex-col py-24 px-4 md:px-12 max-w-7xl mx-auto">
      <button 
        onClick={() => onBack('Hero')}
        className="self-start mb-12 flex items-center gap-2 text-[#0e2c2c] hover:text-gray-400 transition-all group"
      >
        <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        <span className="text-xs font-bold tracking-[0.2em] uppercase">Back</span>
      </button>

      <div className="bg-[#0e2c2c] text-white py-20 px-8 md:px-20 rounded-[3rem] w-full flex-1 flex flex-col items-center">
        <div className="text-center mb-16 space-y-4">
          <p className="text-xs tracking-[0.4em] uppercase opacity-60">Get in Touch</p>
          <h2 className="text-5xl md:text-7xl font-['Playfair_Display'] italic leading-tight">Let's Plan Your <br /> Perfect Getaway</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 w-full max-w-6xl">
          {/* Contact Info Column */}
          <div className="space-y-12 flex flex-col justify-center">
            <div className="space-y-8">
              <div className="flex items-start gap-6 group cursor-pointer" onClick={() => window.location.href = 'mailto:hello@flowpay.com'}>
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-[#0e2c2c] transition-all duration-500 flex-shrink-0">
                  <svg className="w-6 h-6 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Email Us</p>
                  <p className="text-xl font-light">hello@flowpay.com</p>
                </div>
              </div>

              <div className="flex items-start gap-6 group cursor-pointer" onClick={() => window.location.href = 'tel:+639543428219'}>
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-white group-hover:text-[#0e2c2c] transition-all duration-500 flex-shrink-0">
                  <svg className="w-6 h-6 opacity-50 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Call Us</p>
                  <p className="text-xl font-light">+63 954 342 8219</p>
                </div>
              </div>

              <div className="flex items-start gap-6 group">
                <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/><path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"/></svg>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Visit Us</p>
                  <p className="text-xl font-light leading-relaxed">Lisap River, Bongabong, <br /> Oriental Mindoro, PH</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form Column */}
          <div className="bg-white/5 backdrop-blur-md p-10 rounded-[2.5rem] border border-white/10 relative overflow-hidden">
            {isSubmitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in duration-500 py-12">
                <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-3xl font-['Playfair_Display'] italic">Message Flowing!</h3>
                <p className="text-gray-400 font-light max-w-xs mx-auto">Thank you for reaching out. A Lisap River representative will contact you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-1">Your Name</label>
                    <input 
                      required
                      type="text" 
                      value={formState.name}
                      onChange={(e) => setFormData({ ...formState, name: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-light focus:ring-2 focus:ring-white/20 outline-none transition-all placeholder:text-white/20"
                      placeholder="Juan Dela Cruz"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-1">Email Address</label>
                    <input 
                      required
                      type="email" 
                      value={formState.email}
                      onChange={(e) => setFormData({ ...formState, email: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-light focus:ring-2 focus:ring-white/20 outline-none transition-all placeholder:text-white/20"
                      placeholder="juan@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-1">Subject</label>
                  <select 
                    value={formState.subject}
                    onChange={(e) => setFormData({ ...formState, subject: e.target.value })}
                    className="w-full bg-[#0e2c2c] border border-white/10 rounded-2xl px-6 py-4 text-sm font-light focus:ring-2 focus:ring-white/20 outline-none transition-all"
                  >
                    <option value="Inquiry">General Inquiry</option>
                    <option value="Booking">Booking Question</option>
                    <option value="Event">Event Hosting</option>
                    <option value="Feedback">Feedback</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest opacity-40 ml-1">Your Message</label>
                  <textarea 
                    required
                    rows="4"
                    value={formState.message}
                    onChange={(e) => setFormData({ ...formState, message: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm font-light focus:ring-2 focus:ring-white/20 outline-none transition-all placeholder:text-white/20 resize-none"
                    placeholder="How can we help you today?"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-white text-[#0e2c2c] py-5 rounded-2xl text-xs font-bold tracking-[0.3em] uppercase hover:bg-gray-100 transition-all shadow-2xl active:scale-[0.98]"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

export default Contact;
