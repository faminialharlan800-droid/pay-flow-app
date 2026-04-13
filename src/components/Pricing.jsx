import React, { forwardRef, useState } from 'react';

const Pricing = forwardRef(({ onBack, properties, setBookings, bookings, currentUser, onAuthClick }, ref) => {
  const [selectedKubo, setSelectedKubo] = useState(null);
  const [bookingStep, setBookingStep] = useState(0); // 0: Select, 1: Dates, 2: Payment, 3: Success
  const [counts, setCounts] = useState({ adults: 0, kids: 0, seniors: 0, pwds: 0, videoke: 0, salbabida: 0 });
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' });
  const [paymentMethod, setPaymentMethod] = useState('GCash');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [userName, setUserName] = useState(currentUser?.displayName || currentUser?.name || '');
  const [errors, setErrors] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);

  const paymentDetails = {
    'GCash': { number: '0954 342 8219', name: 'JUAN D. (ADMIN)', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=GCash-09543428219' },
    'PayMaya': { number: '0998 765 4321', name: 'JUAN D. (ADMIN)', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=PayMaya-09987654321' },
    'Credit Card': { number: '4111 2222 3333 4444', name: 'FLOWPAY RESORT', qr: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Visa-4111222233334444' }
  };

  const updateCount = (type, delta) => {
    setCounts(prev => ({
      ...prev,
      [type]: Math.max(0, prev[type] + delta)
    }));
  };

  const calculateTotal = () => {
    if (!selectedKubo) return 0;
    const kuboPrice = parseInt(selectedKubo.price.replace('₱', ''));
    const entranceTotal = (counts.adults * 10) + (counts.kids * 5) + (counts.seniors * 5) + (counts.pwds * 0);
    const addonsTotal = (counts.videoke * 500) + (counts.salbabida * 50);
    const subtotal = kuboPrice + entranceTotal + addonsTotal;
    
    // 20% Discount if there's a Senior or PWD (discount applies to subtotal)
    const hasDiscount = counts.seniors > 0 || counts.pwds > 0;
    return hasDiscount ? subtotal * 0.8 : subtotal;
  };

  const handleBookingClick = (kubo) => {
    setSelectedKubo(kubo);
    setBookingStep(1);
    setCounts({ adults: 1, kids: 0, seniors: 0, pwds: 0, videoke: 0, salbabida: 0 });
    const today = new Date().toISOString().split('T')[0];
    setDates({ checkIn: today, checkOut: today });
    // Don't reset userName if it already has a value (from currentUser or previous typing)
    if (!userName) setUserName('');
    setReferenceNumber('');
  };

  const handleFinishPayment = async () => {
    const newErrors = {};
    if (!userName) newErrors.userName = "Please enter your name.";
    if (!referenceNumber) newErrors.referenceNumber = "Reference number is required.";
    if (!paymentMethod) newErrors.paymentMethod = "Please select a payment method.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!currentUser) {
      if (window.confirm("Kailangan mong mag-login muna bago mag-book para masiguradong mase-save ang iyong data. Gusto mo bang mag-login ngayon?")) {
        onAuthClick();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    // Add to global bookings
    const newBooking = {
      id: Date.now().toString(), // Always use string for Firestore compatibility
      user: userName,
      email: currentUser.email, // Store user's email for receipts
      property: selectedKubo.name,
      date: dates.checkIn,
      checkOut: dates.checkOut,
      status: 'Pending',
      total: `₱${calculateTotal()}`,
      reference: referenceNumber,
      guests: { ...counts },
      payment: paymentMethod,
      timestamp: new Date().toISOString()
    };
    
    try {
      // 1. Optimistic Update: Show success screen immediately
      setBookingStep(3);
      
      // 2. Call setBookings (syncBookings from App.jsx) in the background
      // This is now much faster due to Promise.all in App.jsx
      setBookings([newBooking, ...bookings]);
    } catch (error) {
      console.error("Booking error:", error);
      alert("There was an error saving your booking. Please try again.");
      setBookingStep(2); // Go back if it fails
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetBooking = () => {
    setSelectedKubo(null);
    setBookingStep(0);
    setCounts({ adults: 0, kids: 0, seniors: 0, pwds: 0, videoke: 0, salbabida: 0 });
    setDates({ checkIn: '', checkOut: '' });
    setPaymentMethod('GCash');
    setReferenceNumber('');
    setUserName(currentUser?.displayName || currentUser?.name || '');
    setErrors({});
  };

  return (
    <div id="pricing" ref={ref} className="min-h-screen w-full flex flex-col py-24 px-4 md:px-12 max-w-7xl mx-auto border-b border-gray-100">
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
          <p className="text-xs tracking-[0.4em] uppercase text-gray-400 font-bold">Entrance & Bookings</p>
          <h2 className="text-5xl md:text-7xl font-['Playfair_Display'] italic text-[#0e2c2c]">Pricing & Listings</h2>
        </div>

        {/* Entrance Fees Section */}
        <div className="mb-24">
          <div className="bg-[#0e2c2c] rounded-[3rem] p-12 md:p-16 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="flex flex-col md:flex-row justify-between items-end gap-8">
                <div className="space-y-4">
                  <p className="text-xs tracking-[0.4em] uppercase text-white/60 font-bold">Daily Rates</p>
                  <h3 className="text-4xl md:text-5xl font-['Playfair_Display'] italic">Entrance Fees</h3>
                  <p className="text-white/60 max-w-md font-light">Enjoy our world-class facilities. Please settle entrance fees before booking your cottages or villas.</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto">
                  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2">Adult</p>
                    <p className="text-3xl font-bold">₱10</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2">Kids</p>
                    <p className="text-3xl font-bold">₱5</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2">Senior</p>
                    <p className="text-3xl font-bold">₱5</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-2">PWD</p>
                    <p className="text-3xl font-bold italic">FREE</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {properties && properties.map((p) => (
            <div key={p.id} onClick={() => handleBookingClick(p)} className="group cursor-pointer">
              <div className="relative overflow-hidden rounded-3xl mb-6">
                <img 
                  src={p.image} 
                  alt={p.name} 
                  className="w-full h-[400px] object-cover transition-transform duration-700 group-hover:scale-110" 
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full text-[10px] font-bold text-[#0e2c2c] uppercase tracking-widest">
                  {p.status}
                </div>
              </div>
              <h3 className="text-2xl font-['Playfair_Display'] italic text-[#0e2c2c] mb-2">{p.name}</h3>
              <p className="text-sm text-gray-500 font-light">{p.location} • {p.price}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Booking Modal Overlay */}
      {selectedKubo && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-y-auto max-h-[90vh] animate-in zoom-in duration-300">
            <div className="p-8 md:p-12">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-['Playfair_Display'] italic text-[#0e2c2c]">
                  {bookingStep === 1 && `Booking ${selectedKubo.name}`}
                  {bookingStep === 2 && 'Payment Details'}
                  {bookingStep === 3 && 'Booking Confirmed!'}
                </h2>
                <button onClick={resetBooking} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>

              {/* Step 1: Select People, Dates & Add-ons */}
              {bookingStep === 1 && (
                <div className="space-y-8 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {/* Dates Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Check-in Date</label>
                      <input type="date" value={dates.checkIn} onChange={(e) => setDates({ ...dates, checkIn: e.target.value })} className="w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none"/>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Check-out Date</label>
                      <input type="date" value={dates.checkOut} onChange={(e) => setDates({ ...dates, checkOut: e.target.value })} className="w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none"/>
                    </div>
                  </div>

                  {/* People Selection */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Entrance Fees</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {['adults', 'kids', 'seniors', 'pwds'].map((type) => (
                        <div key={type} className="bg-gray-50 p-6 rounded-2xl flex items-center justify-between">
                          <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{type}</p>
                            <p className="text-sm font-bold text-[#0e2c2c]">{type === 'pwds' ? 'FREE' : type === 'adults' ? '₱10' : '₱5'}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <button onClick={() => updateCount(type, -1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-[#0e2c2c] hover:bg-gray-100 hover:border-[#0e2c2c] transition-all font-bold">-</button>
                            <span className="font-bold text-2xl w-8 text-center text-[#0e2c2c]">{counts[type]}</span>
                            <button onClick={() => updateCount(type, 1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-[#0e2c2c] hover:bg-gray-100 hover:border-[#0e2c2c] transition-all font-bold">+</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Add-ons Section */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Optional Add-ons</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 p-6 rounded-2xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Videoke</p>
                          <p className="text-sm font-bold text-[#0e2c2c]">₱500</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <button onClick={() => updateCount('videoke', -1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-[#0e2c2c] hover:bg-gray-100 hover:border-[#0e2c2c] transition-all font-bold">-</button>
                          <span className="font-bold text-2xl w-8 text-center text-[#0e2c2c]">{counts.videoke}</span>
                          <button onClick={() => updateCount('videoke', 1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-[#0e2c2c] hover:bg-gray-100 hover:border-[#0e2c2c] transition-all font-bold">+</button>
                        </div>
                      </div>
                      <div className="bg-gray-50 p-6 rounded-2xl flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Salbabida</p>
                          <p className="text-sm font-bold text-[#0e2c2c]">₱50/ea</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <button onClick={() => updateCount('salbabida', -1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-[#0e2c2c] hover:bg-gray-100 hover:border-[#0e2c2c] transition-all font-bold">-</button>
                          <span className="font-bold text-2xl w-8 text-center text-[#0e2c2c]">{counts.salbabida}</span>
                          <button onClick={() => updateCount('salbabida', 1)} className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center text-[#0e2c2c] hover:bg-gray-100 hover:border-[#0e2c2c] transition-all font-bold">+</button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100 sticky bottom-0 bg-white">
                    <div className="flex justify-between items-center mb-6">
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Total Amount</p>
                      <div className="text-right">
                        {(counts.seniors > 0 || counts.pwds > 0) && (
                          <p className="text-xs text-green-500 font-bold mb-1">20% Senior/PWD Discount Applied!</p>
                        )}
                        <p className="text-4xl font-bold text-[#0e2c2c]">₱{calculateTotal()}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setBookingStep(2)}
                      className="w-full bg-[#0e2c2c] text-white py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-xl"
                    >
                      Proceed to Payment
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Payment */}
              {bookingStep === 2 && (
                <div className="space-y-6 max-h-[65vh] overflow-y-auto pr-2 custom-scrollbar">
                  {/* Summary Section */}
                  <div className="bg-[#0e2c2c]/5 p-6 rounded-3xl border border-[#0e2c2c]/10">
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-[10px] font-bold text-[#0e2c2c] uppercase tracking-widest">Booking Summary</p>
                      <p className="text-xl font-bold text-[#0e2c2c]">₱{calculateTotal()}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                      <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest">Schedule</p>
                        <p className="text-xs font-bold text-[#0e2c2c]">{dates.checkIn} to {dates.checkOut}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest">Guests</p>
                        <p className="text-xs text-gray-600">
                          {counts.adults > 0 && `Adults: ${counts.adults} `}
                          {counts.kids > 0 && `Kids: ${counts.kids} `}
                          {counts.seniors > 0 && `Seniors: ${counts.seniors} `}
                          {counts.pwds > 0 && `PWDs: ${counts.pwds} `}
                        </p>
                      </div>
                      {(counts.videoke > 0 || counts.salbabida > 0) && (
                        <div className="space-y-1 md:col-span-2 border-t border-[#0e2c2c]/5 pt-2">
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest">Add-ons</p>
                          <p className="text-xs text-gray-600">
                            {counts.videoke > 0 && `Videoke: ${counts.videoke} `}
                            {counts.salbabida > 0 && `Salbabida: ${counts.salbabida} `}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Select Payment Method</p>
                    <div className="grid grid-cols-3 gap-3">
                      {['GCash', 'PayMaya', 'Credit Card'].map((method) => (
                        <button 
                          key={method}
                          onClick={() => { setPaymentMethod(method); setErrors({...errors, paymentMethod: null}); }}
                          className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${paymentMethod === method ? 'border-[#0e2c2c] bg-[#0e2c2c]/5' : 'border-gray-100 hover:border-gray-200'}`}
                        >
                          <span className="text-[10px] font-bold text-[#0e2c2c]">{method}</span>
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${paymentMethod === method ? 'border-[#0e2c2c]' : 'border-gray-300'}`}>
                            {paymentMethod === method && <div className="w-2 h-2 bg-[#0e2c2c] rounded-full"></div>}
                          </div>
                        </button>
                      ))}
                    </div>
                    {errors.paymentMethod && <p className="text-[10px] text-red-500 font-bold ml-2 uppercase tracking-widest">{errors.paymentMethod}</p>}
                  </div>

                  {/* Payment Details Card */}
                  {paymentMethod && (
                    <div className="bg-white border-2 border-dashed border-[#0e2c2c]/20 rounded-3xl p-6 space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                      <div className="flex flex-col items-center text-center space-y-3">
                        <img 
                          src={paymentDetails[paymentMethod].qr} 
                          alt="Payment QR" 
                          className="w-32 h-32 rounded-xl shadow-md border-4 border-white"
                        />
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Send payment to</p>
                          <p className="text-lg font-bold text-[#0e2c2c]">{paymentDetails[paymentMethod].number}</p>
                          <p className="text-xs font-medium text-gray-500">{paymentDetails[paymentMethod].name}</p>
                        </div>
                      </div>
                      
                      {/* Payment Inputs */}
                      <div className="space-y-4 border-t border-gray-100 pt-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Your Full Name</label>
                          <input 
                            required
                            type="text" 
                            value={userName} 
                            onChange={(e) => { setUserName(e.target.value); setErrors({...errors, userName: null}); }} 
                            placeholder="Your Name"
                            className={`w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 outline-none ${errors.userName ? 'ring-2 ring-red-500/20 bg-red-50' : 'focus:ring-[#0e2c2c]/20'}`}
                          />
                          {errors.userName && <p className="text-[10px] text-red-500 font-bold ml-2 uppercase tracking-widest">{errors.userName}</p>}
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Reference Number</label>
                          <input 
                            required
                            type="text" 
                            value={referenceNumber} 
                            onChange={(e) => { setReferenceNumber(e.target.value); setErrors({...errors, referenceNumber: null}); }} 
                            placeholder="From GCash/Bank receipt"
                            className={`w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 outline-none ${errors.referenceNumber ? 'ring-2 ring-red-500/20 bg-red-50' : 'focus:ring-[#0e2c2c]/20'}`}
                          />
                          {errors.referenceNumber && <p className="text-[10px] text-red-500 font-bold ml-2 uppercase tracking-widest">{errors.referenceNumber}</p>}
                        </div>
                      </div>

                      <p className="text-[9px] text-center text-gray-400 leading-relaxed italic">Please scan the QR code and enter Your Name and Reference Number after paying for Admin validation.</p>
                    </div>
                  )}

                  <div className="pt-6 border-t border-gray-100 sticky bottom-0 bg-white">
                    <button 
                      onClick={handleFinishPayment}
                      className={`w-full bg-[#0e2c2c] text-white py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-xl flex flex-col items-center justify-center ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-3">
                          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span>Saving Your Booking...</span>
                        </div>
                      ) : (
                        <>
                          <span className="text-[10px] opacity-60 mb-0.5">Click here once paid</span>
                          <span>I HAVE PAID VIA {paymentMethod || '...'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Success */}
              {bookingStep === 3 && (
                <div className="text-center py-6 space-y-6 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
                  <div className="w-16 h-16 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
                  </div>
                  <h3 className="text-2xl font-bold text-[#0e2c2c]">Thank You!</h3>
                  <div className="bg-gray-50 p-6 rounded-3xl text-left max-w-xs mx-auto space-y-2 border border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 border-b border-gray-200 pb-2">Final Receipt</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">Schedule</p>
                    <p className="text-xs font-bold text-[#0e2c2c] mb-2">{dates.checkIn} to {dates.checkOut}</p>
                    
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">Breakdown</p>
                    {counts.adults > 0 && <p className="text-xs text-gray-600 flex justify-between"><span>Adults</span> <span className="font-bold">{counts.adults}</span></p>}
                    {counts.kids > 0 && <p className="text-xs text-gray-600 flex justify-between"><span>Kids</span> <span className="font-bold">{counts.kids}</span></p>}
                    {counts.seniors > 0 && <p className="text-xs text-gray-600 flex justify-between"><span>Seniors</span> <span className="font-bold">{counts.seniors}</span></p>}
                    {counts.pwds > 0 && <p className="text-xs text-gray-600 flex justify-between"><span>PWDs</span> <span className="font-bold">{counts.pwds}</span></p>}
                    {counts.videoke > 0 && <p className="text-xs text-gray-600 flex justify-between"><span>Videoke</span> <span className="font-bold">{counts.videoke}</span></p>}
                    {counts.salbabida > 0 && <p className="text-xs text-gray-600 flex justify-between"><span>Salbabida</span> <span className="font-bold">{counts.salbabida}</span></p>}
                    
                    <div className="pt-2 border-t border-gray-200 mt-2 flex justify-between items-center">
                      <span className="text-xs font-bold text-[#0e2c2c]">Total Paid</span>
                      <span className="text-lg font-bold text-[#0e2c2c]">₱{calculateTotal()}</span>
                    </div>
                  </div>
                  <div className="space-y-4 pt-4">
                    <p className="text-gray-500 max-w-xs mx-auto text-sm">Your booking for <span className="font-bold text-[#0e2c2c]">{selectedKubo.name}</span> is now confirmed using <span className="font-bold">{paymentMethod}</span>.</p>
                    <button 
                      onClick={resetBooking}
                      className="w-full bg-[#0e2c2c] text-white py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-lg"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default Pricing;
