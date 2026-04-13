import React, { useState } from 'react';

const Login = ({ onLogin, onBack }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password === 'admin123') {
      onLogin();
    } else {
      setError('Incorrect password. Please try again.');
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#fdfdfd] p-6">
      <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in duration-700">
        <div className="text-center space-y-4">
          <div className="inline-block p-4 bg-[#0e2c2c]/5 rounded-3xl mb-4">
            <svg className="w-12 h-12 text-[#0e2c2c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-4xl font-['Playfair_Display'] italic text-[#0e2c2c]">Admin Login</h1>
          <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">Lisap River Wonders Management</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[2.5rem] shadow-2xl border border-gray-100 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Access Password</label>
            <input 
              required
              type="password" 
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••••••"
              className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none transition-all placeholder:text-gray-300"
            />
          </div>

          {error && (
            <p className="text-xs text-red-500 font-bold text-center animate-bounce">{error}</p>
          )}

          <button 
            type="submit"
            className="w-full bg-[#0e2c2c] text-white py-4 rounded-2xl text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-xl shadow-[#0e2c2c]/20 active:scale-[0.98]"
          >
            Enter Dashboard
          </button>

          <button 
            type="button"
            onClick={onBack}
            className="w-full text-gray-400 py-2 text-[10px] font-bold tracking-widest uppercase hover:text-[#0e2c2c] transition-colors"
          >
            Back to Site
          </button>
        </form>

        <p className="text-center text-[10px] text-gray-300 font-bold uppercase tracking-[0.3em]">Authorized Personnel Only</p>
      </div>
    </div>
  );
};

export default Login;
