import React, { useState } from 'react';

const Admin = ({ onLogout, onViewSite, properties, setProperties, bookings, setBookings, users, siteSettings, setSiteSettings, currentUser }) => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [reportPeriod, setReportPeriod] = useState('daily');
  
  // Local state for System Settings
  const [tempSettings, setTempSettings] = useState(siteSettings);
  const [hasSettingsChanges, setHasSettingsChanges] = useState(false);

  // State for Editing/Adding
  const [editingProperty, setEditingProperty] = useState(null);
  const [isAddingProperty, setIsAddingProperty] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', location: '', price: '', status: 'Active', image: '' });

  // State for Booking Details Modal
  const [viewingBooking, setViewingBooking] = useState(null);

  const handleSendReceipt = (booking) => {
    let recipientEmail = booking.email;
    
    if (!recipientEmail) {
      recipientEmail = window.prompt("No email found for this booking. Please enter the customer's email address manually:", "");
      if (!recipientEmail) return; // User cancelled
      
      // Basic email validation
      if (!recipientEmail.includes('@')) {
        alert("Please enter a valid email address.");
        return;
      }
    }

    const subject = `Booking Receipt - Lisap River Wonders (${booking.property})`;
    const body = `
OFFICIAL BOOKING RECEIPT
Lisap River Wonders

--------------------------------------------------
Reference: ${booking.reference || 'N/A'}
Status: ${booking.status}
Customer: ${booking.user}
Property: ${booking.property}
Check-in: ${booking.date}
Check-out: ${booking.checkOut || 'N/A'}
--------------------------------------------------
Breakdown:
${Object.entries(booking.guests || {}).map(([type, count]) => count > 0 ? `- ${type.charAt(0).toUpperCase() + type.slice(1)}: ${count}` : '').filter(Boolean).join('\n')}
--------------------------------------------------
Total Amount Paid: ${booking.total}
Payment Method: ${booking.payment}

Please present this email when you arrive at the resort.
Thank you for booking with Lisap River Wonders!
--------------------------------------------------
    `;

    // Encode for mailto link
    const mailtoLink = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // Open the default email client
    window.location.href = mailtoLink;
  };

  const stats = [
    { label: 'Total Properties', value: properties.length },
    { label: 'Active Listings', value: properties.filter(p => p.status === 'Active').length },
    { label: 'Total Bookings', value: bookings.length },
    { label: 'Revenue', value: `₱${bookings.reduce((acc, curr) => {
      const amount = curr.total ? parseInt(curr.total.toString().replace(/[^0-9]/g, '')) : 0;
      return acc + (isNaN(amount) ? 0 : amount);
    }, 0)}` },
  ];

  const handleDeleteProperty = (id) => {
    if(window.confirm("Are you sure you want to delete this property?")) {
      setProperties(properties.filter(p => p.id !== id));
    }
  };

  const handleEditClick = (property) => {
    setEditingProperty(property.id);
    setEditForm({ ...property });
  };

  const handleAddClick = () => {
    setIsAddingProperty(true);
    setEditForm({ name: '', location: '', price: '', status: 'Active', image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&h=600&fit=crop' });
  };

  // Ultra-fast compression that returns Base64 (No network call needed)
  const compressImage = async (file) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(img.src);
        const canvas = document.createElement('canvas');
        
        // 300px is perfect for thumbnails - very fast processing
        const MAX_DIM = 300;
        let w = img.width;
        let h = img.height;

        if (w > h) {
          if (w > MAX_DIM) { h *= MAX_DIM / w; w = MAX_DIM; }
        } else {
          if (h > MAX_DIM) { w *= MAX_DIM / h; h = MAX_DIM; }
        }

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'low'; 
        ctx.drawImage(img, 0, 0, w, h);
        
        // Return as DataURL (Base64) - instant "upload"
        const base64 = canvas.toDataURL('image/jpeg', 0.4);
        resolve(base64);
      };
      img.onerror = () => resolve('');
    });
  };

  const handleUpdateProperty = (e) => {
    e.preventDefault();
    setProperties(properties.map(p => p.id === editingProperty ? { ...editForm } : p));
    setEditingProperty(null);
    alert("Property updated!");
  };

  const handleSaveNewProperty = (e) => {
    e.preventDefault();
    const newId = properties.length > 0 ? Math.max(...properties.map(p => p.id)) + 1 : 1;
    setProperties([{ ...editForm, id: newId }, ...properties]);
    setIsAddingProperty(false);
    alert("New property added!");
  };

  const handlePropertyImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Instant local compression and preview
      const base64 = await compressImage(file);
      if (base64) {
        setEditForm({ ...editForm, image: base64 });
      }
    }
  };

  // We no longer need handleImageUpload for property images
  // It's all stored as base64 in the database now for instant performance.

  const getReportData = (period) => {
    const now = new Date();
    const startOfPeriod = new Date();

    if (period === 'daily') {
      startOfPeriod.setHours(0, 0, 0, 0);
    } else if (period === 'weekly') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Start of week (Monday)
      startOfPeriod.setDate(diff);
      startOfPeriod.setHours(0, 0, 0, 0);
    } else if (period === 'monthly') {
      startOfPeriod.setDate(1);
      startOfPeriod.setHours(0, 0, 0, 0);
    } else if (period === 'yearly') {
      startOfPeriod.setMonth(0, 1);
      startOfPeriod.setHours(0, 0, 0, 0);
    }

    const filteredBookings = bookings.filter(b => {
      // Use timestamp for transactions if available, otherwise use date
      const bDate = b.timestamp ? new Date(b.timestamp) : new Date(b.date);
      return bDate >= startOfPeriod && bDate <= now;
    });

    const totalRevenue = filteredBookings.reduce((acc, curr) => {
      const amount = curr.total ? parseInt(curr.total.toString().replace(/[^0-9]/g, '')) : 0;
      return acc + (isNaN(amount) ? 0 : amount);
    }, 0);
    
    return {
      count: filteredBookings.length,
      revenue: totalRevenue,
      bookings: filteredBookings
    };
  };

  const renderReports = () => {
    const daily = getReportData('daily');
    const weekly = getReportData('weekly');
    const monthly = getReportData('monthly');
    const yearly = getReportData('yearly');

    const activeReport = getReportData(reportPeriod);

    return (
      <div className="space-y-8 animate-in fade-in duration-500 print:p-0">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
          <div>
            <h2 className="text-2xl font-['Playfair_Display'] italic text-[#0e2c2c]">Financial Reports</h2>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Select period to print</p>
          </div>
          
          <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
            {[
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'yearly', label: 'Yearly' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setReportPeriod(p.id)}
                className={`px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${reportPeriod === p.id ? 'bg-[#0e2c2c] text-white shadow-md' : 'text-gray-400 hover:text-[#0e2c2c] hover:bg-gray-50'}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button 
            onClick={() => window.print()} 
            className="bg-[#0e2c2c] text-white px-8 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all flex items-center gap-2 shadow-lg shadow-[#0e2c2c]/20"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Print {reportPeriod.charAt(0).toUpperCase() + reportPeriod.slice(1)} Report
          </button>
        </div>

        {/* Print Header (Only visible when printing) */}
        <div className="hidden print:block text-center space-y-4 mb-12">
          <h1 className="text-4xl font-['Playfair_Display'] italic text-[#0e2c2c]">Lisap River Wonders</h1>
          <div className="space-y-1">
            <h2 className="text-xl font-bold uppercase tracking-[0.3em] text-gray-400">Financial Performance Statement</h2>
            <p className="text-sm font-medium text-[#0e2c2c] capitalize">{reportPeriod} Report - {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { id: 'daily', label: 'Today', data: daily, color: 'text-blue-600', bg: 'bg-blue-50' },
            { id: 'weekly', label: 'This Week', data: weekly, color: 'text-green-600', bg: 'bg-green-50' },
            { id: 'monthly', label: 'This Month', data: monthly, color: 'text-purple-600', bg: 'bg-purple-50' },
            { id: 'yearly', label: 'This Year', data: yearly, color: 'text-orange-600', bg: 'bg-orange-50' }
          ].map((item) => (
            <div 
              key={item.label} 
              className={`bg-white p-6 rounded-3xl border transition-all duration-500 ${reportPeriod === item.id ? 'border-[#0e2c2c] shadow-xl ring-4 ring-[#0e2c2c]/5 scale-105' : 'border-gray-100 shadow-sm opacity-60 print:hidden'}`}
            >
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
              <p className={`text-2xl font-bold ${item.color}`}>₱{item.data.revenue}</p>
              <p className="text-xs text-gray-500 font-medium">{item.data.count} Bookings</p>
              <div className={`h-1 w-full ${item.bg} rounded-full mt-4`}>
                <div className={`h-full bg-current ${item.color} rounded-full`} style={{ width: '100%' }}></div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-x-auto mt-8 print:shadow-none print:border-gray-200">
          <div className="p-8 border-b border-gray-50 flex justify-between items-center print:px-0">
            <h3 className="text-xl font-bold text-[#0e2c2c]">Transaction History</h3>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {reportPeriod.toUpperCase()} SUMMARY ({activeReport.count} ENTRIES)
            </span>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100 print:bg-white">
              <tr>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Customer</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Gmail</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Property</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Reference</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Amount</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 print:divide-gray-200">
              {activeReport.bookings.slice().reverse().map((b) => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors print:hover:bg-white">
                  <td className="px-8 py-4 text-sm font-medium text-gray-600">{b.date}</td>
                  <td className="px-8 py-4 text-sm font-bold text-[#0e2c2c]">{b.user}</td>
                  <td className="px-8 py-4 text-sm text-blue-500 font-medium">{b.email || 'N/A'}</td>
                  <td className="px-8 py-4 text-sm text-gray-500">{b.property}</td>
                  <td className="px-8 py-4 text-sm font-mono text-red-400">{b.reference}</td>
                  <td className="px-8 py-4 text-sm font-bold text-[#0e2c2c] text-right">{b.total}</td>
                  <td className="px-8 py-4 text-right print:hidden">
                    <button 
                      onClick={() => handleSendReceipt(b)}
                      className="text-blue-500 hover:text-blue-700 p-1"
                      title="Send Receipt"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </button>
                  </td>
                </tr>
              ))}
              {activeReport.count === 0 && (
                <tr>
                  <td colSpan="7" className="px-8 py-12 text-center text-gray-400 italic text-sm">No transactions found for this period.</td>
                </tr>
              )}
            </tbody>
            {activeReport.count > 0 && (
              <tfoot className="bg-gray-50/50 font-bold border-t-2 border-[#0e2c2c]/10 print:bg-white">
                <tr>
                  <td colSpan="5" className="px-8 py-6 text-sm text-[#0e2c2c] text-right uppercase tracking-widest">Total {reportPeriod} Revenue:</td>
                  <td className="px-8 py-6 text-xl text-[#0e2c2c] text-right">₱{activeReport.revenue}</td>
                  <td></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        
        <div className="hidden print:block mt-12 text-center text-[10px] text-gray-400 uppercase tracking-widest border-t pt-8">
          Lisap River Wonders - Official Financial Statement - Generated {new Date().toLocaleDateString()}
        </div>
      </div>
    );
  };

  const renderOverview = () => (
    <div className="animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{stat.label}</p>
            <p className="text-2xl font-bold text-[#0e2c2c]">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-['Playfair_Display'] italic text-[#0e2c2c] mb-6">Recent Payments</h2>
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <p className="text-sm text-gray-400 italic text-center py-4">No recent payments.</p>
            ) : (
              bookings.slice().reverse().slice(0, 5).map(b => (
                <div key={b.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-colors">
                  <div>
                    <p className="text-sm font-bold text-[#0e2c2c]">{b.user}</p>
                    <p className="text-[10px] text-blue-500 font-bold lowercase">{b.email || 'N/A'}</p>
                    <p className="text-[10px] text-gray-400 uppercase font-bold">{b.payment} - {b.reference || 'No Ref'}</p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-sm font-bold text-[#0e2c2c]">{b.total}</p>
                      <p className={`text-[9px] font-bold uppercase ${b.status === 'Confirmed' ? 'text-green-500' : 'text-blue-500'}`}>{b.status}</p>
                    </div>
                    <button 
                      onClick={() => handleSendReceipt(b)}
                      className="text-blue-500 hover:text-blue-700 p-1"
                      title="Send Receipt"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-['Playfair_Display'] italic text-[#0e2c2c] mb-6">System Health</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Server Status</span>
              <span className="text-green-500 font-bold">Online</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">Database</span>
              <span className="text-green-500 font-bold">Connected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProperties = () => (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-['Playfair_Display'] italic text-[#0e2c2c]">Property Inventory</h2>
        <button onClick={handleAddClick} className="bg-[#0e2c2c] text-white px-6 py-3 rounded-full text-[10px] font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all flex items-center gap-2 shadow-lg">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          Add New Property
        </button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Image</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Name</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Location</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Price</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {properties.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <img src={p.image} alt={p.name} className="w-12 h-12 rounded-lg object-cover shadow-sm border border-gray-100" />
                </td>
                <td className="px-6 py-4 text-sm font-bold text-[#0e2c2c]">{p.name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{p.location}</td>
                <td className="px-6 py-4 text-sm font-semibold text-[#0e2c2c]">{p.price}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${p.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>{p.status}</span>
                </td>
                <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                  <button onClick={() => handleEditClick(p)} className="text-blue-400 hover:text-blue-600 transition-colors p-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  </button>
                  <button onClick={() => handleDeleteProperty(p.id)} className="text-red-400 hover:text-red-600 transition-colors p-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Modal */}
      {(editingProperty || isAddingProperty) && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-y-auto max-h-[90vh] animate-in zoom-in duration-300">
            <div className="p-8 md:p-12">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-['Playfair_Display'] italic text-[#0e2c2c]">
                  {isAddingProperty ? 'Add New Property' : 'Edit Property'}
                </h2>
                <button onClick={() => { setEditingProperty(null); setIsAddingProperty(false); }} className="text-gray-400 hover:text-gray-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>

              <form onSubmit={isAddingProperty ? handleSaveNewProperty : handleUpdateProperty} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Property Name</label>
                    <input required type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none"/>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</label>
                    <input required type="text" value={editForm.location} onChange={(e) => setEditForm({ ...editForm, location: e.target.value })} className="w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none"/>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Price</label>
                    <input required type="text" value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} className="w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none"/>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status</label>
                    <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className="w-full bg-gray-50 border-0 rounded-xl px-4 py-3 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none">
                      <option value="Active">Active</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Property Picture</label>
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <img src={editForm.image} alt="Preview" className="w-24 h-24 rounded-2xl object-cover shadow-md border-2 border-white" />
                    </div>
                    <div className="flex-1">
                      <input type="file" id="image-upload" accept="image/*" onChange={handlePropertyImageChange} className="hidden" />
                      <label htmlFor="image-upload" className="inline-block bg-[#0e2c2c]/5 text-[#0e2c2c] px-6 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest cursor-pointer hover:bg-[#0e2c2c]/10 transition-colors">
                        Change Picture
                      </label>
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    type="submit" 
                    className="flex-1 bg-[#0e2c2c] text-white py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-xl"
                  >
                    {isAddingProperty ? 'Add Property' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => { setEditingProperty(null); setIsAddingProperty(false); }} className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-gray-200 transition-all">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderBookings = () => (
    <div className="animate-in fade-in duration-500">
      {bookings.length === 0 ? (
        <div className="bg-white p-12 rounded-[2rem] border border-gray-100 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-300">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          </div>
          <div>
            <p className="text-lg font-bold text-[#0e2c2c]">No bookings yet</p>
            <p className="text-sm text-gray-400">New bookings from users will appear here instantly.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-6 flex flex-col">
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <p className="text-xl font-bold text-[#0e2c2c]">{b.user}</p>
                  <p className="text-[11px] text-blue-500 font-bold lowercase mb-1 bg-blue-50/50 inline-block px-2 py-0.5 rounded-lg border border-blue-100/50">{b.email || 'no-email@saved.com'}</p>
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">{b.property}</p>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase shrink-0 ml-2 ${b.status === 'Confirmed' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>{b.status}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50 flex-1">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Check-in</p>
                  <p className="text-sm font-bold text-[#0e2c2c]">{b.date}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Total</p>
                  <p className="text-sm font-bold text-[#0e2c2c]">{b.total}</p>
                </div>
                <div className="col-span-2 pt-2 border-t border-gray-50/50">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Payment Method</p>
                      <p className="text-xs font-bold text-[#0e2c2c]">{b.payment || 'N/A'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Ref No.</p>
                      <p className="text-xs font-mono font-bold text-red-400">{b.reference || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex gap-2">
                  <button 
                    onClick={() => setViewingBooking(b)}
                    className="flex-1 bg-gray-50 text-[#0e2c2c] py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
                  >
                    Details
                  </button>
                  <button 
                    onClick={() => handleSendReceipt(b)}
                    className="flex-1 bg-blue-50 text-blue-600 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center justify-center gap-2"
                  >
                    Send Gmail
                  </button>
                </div>
                <div className="flex gap-2">
                  {b.status !== 'Confirmed' && (
                    <button 
                      onClick={() => setBookings(bookings.map(book => book.id === b.id ? { ...book, status: 'Confirmed' } : book))}
                      className="flex-1 bg-[#0e2c2c] text-white py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#1a3d3d] transition-all"
                    >
                      Approve
                    </button>
                  )}
                  <button 
                    onClick={() => {
                      if(window.confirm("Are you sure you want to remove this booking?")) {
                        setBookings(bookings.filter(book => book.id !== b.id));
                      }
                    }}
                    className="flex-1 border border-gray-200 text-gray-400 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-gray-50 transition-all"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Details Modal */}
      {viewingBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-y-auto max-h-[90vh] animate-in zoom-in duration-300">
            <div className="p-8 md:p-10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-3xl font-['Playfair_Display'] italic text-[#0e2c2c]">Booking Details</h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Reference: {viewingBooking.reference || 'N/A'}</p>
                </div>
                <button onClick={() => setViewingBooking(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Customer Name</p>
                    <p className="text-sm font-bold text-[#0e2c2c]">{viewingBooking.user}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Gmail Address</p>
                    <p className="text-sm font-bold text-blue-500">{viewingBooking.email || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase ${viewingBooking.status === 'Confirmed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>{viewingBooking.status}</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Check-in Date</p>
                    <p className="text-sm font-bold text-[#0e2c2c]">{viewingBooking.date}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Check-out Date</p>
                    <p className="text-sm font-bold text-[#0e2c2c]">{viewingBooking.checkOut || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Property Booked</p>
                    <p className="text-sm font-bold text-[#0e2c2c]">{viewingBooking.property}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Payment Method</p>
                    <p className="text-sm font-bold text-[#0e2c2c]">{viewingBooking.payment || 'N/A'}</p>
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-3xl space-y-4">
                  <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold border-b border-gray-200 pb-2">Guest & Add-ons Breakdown</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {viewingBooking.guests && Object.entries(viewingBooking.guests).map(([type, count]) => (
                      <div key={type} className="flex justify-between items-center py-1">
                        <span className="text-xs text-gray-500 capitalize">{type}</span>
                        <span className="text-xs font-bold text-[#0e2c2c]">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center p-6 bg-[#0e2c2c] rounded-3xl text-white">
                  <span className="text-xs font-bold uppercase tracking-widest opacity-60">Total Amount Paid</span>
                  <span className="text-2xl font-bold">{viewingBooking.total}</span>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3">
                <button 
                  onClick={() => handleSendReceipt(viewingBooking)}
                  className="w-full bg-blue-600 text-white py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  Send Receipt to Gmail
                </button>
                <div className="flex gap-4">
                  {viewingBooking.status !== 'Confirmed' && (
                    <button 
                      onClick={() => {
                        setBookings(bookings.map(book => book.id === viewingBooking.id ? { ...book, status: 'Confirmed' } : book));
                        setViewingBooking(null);
                      }}
                      className="flex-1 bg-[#0e2c2c] text-white py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-xl"
                    >
                      Approve Now
                    </button>
                  )}
                  <button 
                    onClick={() => setViewingBooking(null)}
                    className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-gray-200 transition-all"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-4 animate-in slide-in-from-right duration-500">
      {users.map((u) => (
        <div key={u.id} className="bg-white p-6 rounded-2xl flex items-center justify-between border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-[#0e2c2c] font-bold">{u.name[0]}</div>
            <div>
              <p className="font-bold text-[#0e2c2c]">{u.name}</p>
              <p className="text-xs text-gray-400">{u.email}</p>
            </div>
          </div>
          <span className="text-xs font-bold text-gray-400 bg-gray-50 px-3 py-1 rounded-full">{u.role}</span>
        </div>
      ))}
    </div>
  );

  const handleSaveSettings = () => {
    setSiteSettings(tempSettings);
    setHasSettingsChanges(false);
    alert("System settings updated successfully!");
  };

  const renderSettings = () => (
    <div className="bg-white p-10 rounded-3xl border border-gray-100 shadow-sm max-w-2xl animate-in zoom-in duration-500">
      <h2 className="text-2xl font-['Playfair_Display'] italic text-[#0e2c2c] mb-8">System Settings</h2>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-[#0e2c2c]">Maintenance Mode</p>
            <p className="text-xs text-gray-400">Put the site in maintenance mode for updates.</p>
          </div>
          <div 
            onClick={() => {
              setTempSettings({ ...tempSettings, maintenanceMode: !tempSettings.maintenanceMode });
              setHasSettingsChanges(true);
            }}
            className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors duration-300 ${tempSettings.maintenanceMode ? 'bg-red-500' : 'bg-gray-200'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-300 ${tempSettings.maintenanceMode ? 'right-1' : 'left-1'}`}></div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-[#0e2c2c]">Email Notifications</p>
            <p className="text-xs text-gray-400">Receive alerts for new property inquiries.</p>
          </div>
          <div 
            onClick={() => {
              setTempSettings({ ...tempSettings, emailNotifications: !tempSettings.emailNotifications });
              setHasSettingsChanges(true);
            }}
            className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors duration-300 ${tempSettings.emailNotifications ? 'bg-green-500' : 'bg-gray-200'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-300 ${tempSettings.emailNotifications ? 'right-1' : 'left-1'}`}></div>
          </div>
        </div>
        <button 
          onClick={handleSaveSettings}
          disabled={!hasSettingsChanges}
          className={`w-full py-4 rounded-full text-xs font-bold tracking-widest uppercase transition-all ${hasSettingsChanges ? 'bg-[#0e2c2c] text-white hover:bg-[#1a3d3d] shadow-lg shadow-[#0e2c2c]/20' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
        >
          {hasSettingsChanges ? 'Save Configuration' : 'Settings Up to Date'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex relative">
      {/* Global Loading Overlay (Only for critical system actions) */}
      {/* Property uploads now use local status indicators */}

      {/* Sidebar */}
      <div className="w-64 bg-[#0e2c2c] text-white p-8 flex flex-col">
        <div className="mb-12">
          <h1 className="text-2xl font-['Playfair_Display'] italic tracking-tighter">FlowPay Admin</h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Management Portal</p>
        </div>
        
        <nav className="space-y-4 flex-1">
          {['Overview', 'Properties', 'Reports', 'Bookings', 'Users', 'Settings'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`w-full text-left px-6 py-3 rounded-xl text-xs font-bold tracking-widest uppercase transition-all ${activeTab === tab ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="space-y-4 pt-8 border-t border-white/10">
          <button 
            onClick={onViewSite}
            className="w-full bg-white text-[#0e2c2c] py-3 rounded-xl text-xs font-bold tracking-widest uppercase hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
            View Site
          </button>
          <button 
            onClick={onLogout}
            className="w-full border border-white/20 text-white py-3 rounded-xl text-xs font-bold tracking-widest uppercase hover:bg-white/5 transition-all"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-12 overflow-y-auto max-h-screen">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-['Playfair_Display'] italic text-[#0e2c2c]">{activeTab}</h2>
            <p className="text-sm text-gray-400">Manage your real estate operations.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold text-[#0e2c2c]">Administrator</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Super Admin</p>
            </div>
            <div className="w-12 h-12 bg-[#0e2c2c] rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-[#0e2c2c]/20">
              A
            </div>
          </div>
        </header>

        {activeTab === 'Overview' && renderOverview()}
        {activeTab === 'Properties' && renderProperties()}
        {activeTab === 'Reports' && renderReports()}
        {activeTab === 'Bookings' && renderBookings()}
        {activeTab === 'Users' && renderUsers()}
        {activeTab === 'Settings' && renderSettings()}
      </div>
    </div>
  );
};

export default Admin;
