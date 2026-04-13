import React, { useState } from 'react';
import { auth, db } from '../firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const UserAuth = ({ isOpen, onClose, onAuthSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isSignUp && formData.password !== formData.confirmPassword) {
      setError("Passwords don't match!");
      setLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        // Firebase Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        
        // Update profile with display name
        await updateProfile(user, {
          displayName: formData.name
        });

        const userData = {
          uid: user.uid,
          name: formData.name,
          email: user.email,
          role: 'user' // Default role
        };

        // Save to Firestore
        await setDoc(doc(db, "users", user.uid), userData);
        
        onAuthSuccess(userData);
        onClose();
      } else {
        // Firebase Sign In
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        
        // Fetch user data from Firestore to get role
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const userData = userDoc.exists() ? userDoc.data() : {
          uid: user.uid,
          name: user.displayName || user.email.split('@')[0],
          email: user.email,
          role: 'user'
        };
        
        onAuthSuccess(userData);
        onClose();
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('Email already registered!');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Invalid email or password!');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError('An error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-md p-4 animate-in fade-in duration-300 overflow-y-auto">
      <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-md my-8 overflow-hidden animate-in zoom-in duration-300 relative">
        <div className="max-h-[90vh] overflow-y-auto custom-scrollbar">
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 transition-colors p-2 z-10"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>

          <div className="p-8 md:p-12">
            <div className="text-center space-y-4 mb-10">
              <div className="inline-block p-4 bg-[#0e2c2c]/5 rounded-3xl mb-2">
                <svg className="w-10 h-10 text-[#0e2c2c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-3xl font-['Playfair_Display'] italic text-[#0e2c2c]">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {isSignUp ? 'Join Lisap River Wonders' : 'Sign in to your account'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {isSignUp && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Juan Dela Cruz"
                    disabled={loading}
                    className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none transition-all disabled:opacity-50"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                <input 
                  required
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="juan@example.com"
                  disabled={loading}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none transition-all disabled:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Password</label>
                <input 
                  required
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  disabled={loading}
                  className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none transition-all disabled:opacity-50"
                />
              </div>

              {isSignUp && (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Confirm Password</label>
                  <input 
                    required
                    type="password" 
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    disabled={loading}
                    className="w-full bg-gray-50 border-0 rounded-2xl px-6 py-4 text-sm font-medium text-[#0e2c2c] focus:ring-2 focus:ring-[#0e2c2c]/20 outline-none transition-all disabled:opacity-50"
                  />
                </div>
              )}

              {error && (
                <p className="text-xs text-red-500 font-bold text-center animate-bounce">{error}</p>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-[#0e2c2c] text-white py-4 rounded-2xl text-xs font-bold tracking-widest uppercase hover:bg-[#1a3d3d] transition-all shadow-xl shadow-[#0e2c2c]/20 active:scale-[0.98] disabled:bg-gray-400 disabled:shadow-none"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </div>
                ) : (
                  isSignUp ? 'Sign Up' : 'Sign In'
                )}
              </button>
            </form>

            <div className="mt-8 text-center pb-4">
              <p className="text-xs text-gray-400 font-medium">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                <button 
                  onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                  disabled={loading}
                  className="ml-2 text-[#0e2c2c] font-bold hover:underline disabled:no-underline disabled:opacity-50"
                >
                  {isSignUp ? 'Sign In' : 'Create One'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


export default UserAuth;
