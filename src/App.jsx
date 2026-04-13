import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc,
  getDocs,
  deleteDoc
} from 'firebase/firestore';
import Hero from './components/Hero';
import Home from './components/Home';
import About from './components/About';
import Services from './components/Services';
import Pricing from './components/Pricing';
import Contact from './components/Contact';
import Navbar from './components/Navbar';
import Admin from './components/Admin';
import Login from './components/Login';
import UserAuth from './components/UserAuth';

function App() {
  const [activeSection, setActiveSection] = useState('Hero');
  const [showNav, setShowNav] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => {
    // Check if user was already logged in this session
    return sessionStorage.getItem('is_admin') === 'true';
  });

  // User Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Global Properties State
  const [properties, setProperties] = useState([
    { id: 1, name: 'Family Kubo', location: '15 to 20 person', price: '₱250', status: 'Active', image: '4.jpg.jpg' },
    { id: 2, name: 'Barkada Kubo', location: '5 to 15 person', price: '₱150', status: 'Active', image: '5.jpg.jpg' },
    { id: 3, name: 'Couple Kubo', location: '2 person', price: '₱100', status: 'Active', image: '6.jpg.jpg' },
  ]);

  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);

  const [siteImages, setSiteImages] = useState({
    hero: '/1.jpg.jpg',
    home: '/2.jpg.jpg',
    about: '/3.jpg.jpg'
  });

  const [siteSettings, setSiteSettings] = useState({
    maintenanceMode: false,
    emailNotifications: true
  });

  // Listen to Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Fetch user data from Firestore to get role
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          const userData = userDoc.exists() ? userDoc.data() : {};
          
          setCurrentUser({
            uid: user.uid,
            name: user.displayName || userData.name || user.email.split('@')[0],
            email: user.email,
            role: userData.role || 'staff' // Default to staff if no role in DB
          });
        } catch (error) {
          console.error("Error fetching user data:", error);
          setCurrentUser({
            uid: user.uid,
            name: user.displayName || user.email.split('@')[0],
            email: user.email,
            role: 'staff'
          });
        }
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Listen to Firestore data changes
  useEffect(() => {
    console.log("Setting up Firestore listeners...");
    
    // 1. Listen for Properties
    const unsubProperties = onSnapshot(collection(db, "properties"), (snapshot) => {
      if (!snapshot.empty) {
        const props = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProperties(props);
      } else {
        // Initial setup if empty
        properties.forEach(async (p) => {
          await setDoc(doc(db, "properties", p.id.toString()), p);
        });
      }
    }, (error) => console.error("Properties listener error:", error));

    // 2. Listen for Bookings
    const unsubBookings = onSnapshot(collection(db, "bookings"), (snapshot) => {
      const bks = snapshot.docs.map(doc => ({ 
        ...doc.data(), 
        id: doc.id.toString() // Ensure ID is always string from doc.id
      }));
      console.log("Bookings received from Firestore:", bks.length);
      setBookings(bks);
    }, (error) => {
      console.error("Bookings listener error:", error);
      if (error.code === 'permission-denied') {
        alert("Firestore Permission Denied: Only logged-in users or admins can see bookings. Please log in.");
      }
    });

    // 3. Listen for Users
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const usrList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usrList);
    }, (error) => console.error("Users listener error:", error));

    // 4. Listen for Site Images & Settings
    const unsubConfig = onSnapshot(doc(db, "site_config", "general"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.images) setSiteImages(data.images);
        if (data.settings) setSiteSettings(data.settings);
      } else {
        setDoc(doc(db, "site_config", "general"), {
          images: siteImages,
          settings: siteSettings
        });
      }
    }, (error) => console.error("Config listener error:", error));

    return () => {
      unsubProperties();
      unsubBookings();
      unsubUsers();
      unsubConfig();
    };
  }, []);

  // Updated Firestore sync functions with error handling
  const syncProperties = async (newProperties) => {
    try {
      setProperties(newProperties);
      
      // Update or add properties one by one
      for (const p of newProperties) {
        const docId = p.id.toString();
        await setDoc(doc(db, "properties", docId), p);
      }
      
      // Cleanup: remove properties from Firestore that are not in the new list
      const snapshot = await getDocs(collection(db, "properties"));
      const newIds = newProperties.map(p => p.id.toString());
      
      for (const firestoreDoc of snapshot.docs) {
        if (!newIds.includes(firestoreDoc.id)) {
          await deleteDoc(doc(db, "properties", firestoreDoc.id));
        }
      }
    } catch (error) {
      console.error("Error syncing properties:", error);
      alert("Failed to save changes to database. Please check your internet or image size.");
    }
  };

  const syncBookings = async (newBookings) => {
    try {
      // 1. Optimistically update local state for instant feel
      setBookings(newBookings);
      
      // 2. Identify the operation: Add, Update, or Delete
      const snapshot = await getDocs(collection(db, "bookings"));
      const currentFirestoreIds = snapshot.docs.map(doc => doc.id);
      const newIds = newBookings.map(b => b.id.toString());

      // Handle Deletions
      for (const id of currentFirestoreIds) {
        if (!newIds.includes(id)) {
          await deleteDoc(doc(db, "bookings", id));
        }
      }

      // Handle Additions/Updates
      // We only need to setDoc for the ones in newBookings
      for (const b of newBookings) {
        // Ensure id is a string for Firestore document ID
        const docId = b.id.toString();
        // Crucial: remove the id from data if it's already the doc name to avoid redundancy, 
        // or just keep it but ensure it matches. 
        await setDoc(doc(db, "bookings", docId), { ...b, id: docId });
      }
      
    } catch (error) {
      console.error("Error syncing bookings:", error);
      // More descriptive error for the user
      const msg = error.code === 'permission-denied' 
        ? "Access Denied: You must be logged in to book or manage bookings."
        : "Database Error: " + error.message;
      alert(msg);
    }
  };

  const syncSiteImages = async (newImages) => {
    try {
      // Optimistically update local state
      setSiteImages(newImages);
      // Save to Firestore
      await setDoc(doc(db, "site_config", "general"), { images: newImages }, { merge: true });
    } catch (error) {
      console.error("Error syncing site images:", error);
      alert("Failed to save image. It might be too large for the database.");
    }
  };

  const syncSiteSettings = async (newSettings) => {
    try {
      setSiteSettings(newSettings);
      await setDoc(doc(db, "site_config", "general"), { settings: newSettings }, { merge: true });
    } catch (error) {
      console.error("Error syncing site settings:", error);
    }
  };

  // Simple "Admin" link detection via URL or special button
  useEffect(() => {
    if (window.location.hash === '#admin') {
      setActiveSection('Admin');
      // Tinanggal ang setIsAdmin(true) para kailanganin ang login screen
    }
  }, []);

  const navLinks = [
    { name: 'About', section: 'About' },
    { name: 'Home', section: 'Home' },
    { name: 'Services', section: 'Services' },
    { name: 'Pricing', section: 'Pricing' },
    { name: 'Contact', section: 'Contact' }
  ];

  const switchSection = (section) => {
    if (section === 'Menu') {
      setShowNav(true);
      return;
    }
    setShowNav(false);
    setActiveSection(section);
  };

  const handleAdminAccess = () => {
    setActiveSection('Admin');
    window.location.hash = 'admin';
  };

  const handleAdminLoginSuccess = async () => {
    setIsAdmin(true);
    sessionStorage.setItem('is_admin', 'true');
    
    // If there's a current user, automatically promote them to admin in Firestore
    if (currentUser) {
      try {
        const updatedUser = { ...currentUser, role: 'admin' };
        await setDoc(doc(db, "users", currentUser.uid), updatedUser, { merge: true });
        setCurrentUser(updatedUser);
      } catch (error) {
        console.error("Error promoting user to admin:", error);
      }
    }
    
    setActiveSection('Admin');
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('is_admin');
    setActiveSection('Hero');
    window.location.hash = '';
  };

  const handleUserAuthSuccess = (user) => {
    setCurrentUser(user);
    alert(`Welcome to Lisap River Wonders, ${user.name}!`);
  };

  const handleUserLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      alert("Logged out successfully.");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (activeSection === 'Admin') {
    // 1. If not logged into admin mode (password check), show login
    if (!isAdmin) {
      return (
        <Login 
          onLogin={handleAdminLoginSuccess} 
          onBack={() => setActiveSection('Hero')} 
        />
      );
    }

    // 2. If everything is correct (isAdmin is true)
    return (
      <Admin 
        onLogout={handleAdminLogout} 
        onViewSite={() => setActiveSection('Home')} 
        properties={properties} 
        setProperties={syncProperties} 
        bookings={bookings}
        setBookings={syncBookings}
        users={users}
        siteSettings={siteSettings}
        setSiteSettings={syncSiteSettings}
        currentUser={currentUser}
      />
    );
  }


  // Maintenance Mode Screen
  if (siteSettings.maintenanceMode) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#fdfdfd] p-6 font-['Inter'] text-center">
        <div className="max-w-md space-y-8 animate-in fade-in zoom-in duration-1000">
          <div className="inline-block p-6 bg-[#0e2c2c]/5 rounded-[3rem] animate-pulse">
            <svg className="w-16 h-16 text-[#0e2c2c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div className="space-y-4">
            <h1 className="text-5xl font-['Playfair_Display'] italic text-[#0e2c2c]">Flowing Soon</h1>
            <p className="text-gray-500 leading-relaxed">
              We're currently refreshing our river sanctuary. Lisap River Wonders will be back with more serene experiences shortly.
            </p>
          </div>
          <div className="pt-8 flex flex-col items-center gap-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Estimated return in 1 hour</p>
            {/* Secret Admin link still works for login */}
            <div onDoubleClick={handleAdminAccess} className="opacity-0 cursor-default">Admin Portal</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen w-full bg-[#fdfdfd] font-['Inter'] selection:bg-[#0e2c2c] selection:text-white ${activeSection === 'Hero' ? 'overflow-hidden' : 'overflow-y-auto'}`}>
      
      {/* Navbar - only shows on content sections */}
      {activeSection !== 'Hero' && (
        <Navbar 
          navLinks={navLinks} 
          activeSection={activeSection} 
          onNavClick={switchSection} 
          currentUser={currentUser}
          onLogout={handleUserLogout}
          onAuthClick={() => setIsAuthOpen(true)}
        />
      )}

      {/* Hero Section */}
      {activeSection === 'Hero' && (
        <Hero 
          showNav={showNav} 
          onWelcomeClick={() => setShowNav(true)} 
          onNavClick={switchSection}
          heroImage={siteImages.hero}
          currentUser={currentUser}
          onLogout={handleUserLogout}
          onAuthClick={() => setIsAuthOpen(true)}
        />
      )}

      {/* User Auth Modal */}
      <UserAuth 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={handleUserAuthSuccess} 
      />

      {/* Page Content Sections */}
      <div className={activeSection !== 'Hero' ? 'block' : 'hidden'}>
        {activeSection === 'Home' && <Home onBack={switchSection} properties={properties} homeImage={siteImages.home} />}
        {activeSection === 'Services' && <Services onBack={switchSection} />}
        {activeSection === 'Pricing' && (
          <Pricing 
            onBack={switchSection} 
            properties={properties} 
            setBookings={syncBookings} 
            bookings={bookings}
            currentUser={currentUser}
            onAuthClick={() => setIsAuthOpen(true)}
          />
        )}
        {activeSection === 'About' && <About onBack={switchSection} aboutImage={siteImages.about} />}
        {activeSection === 'Contact' && <Contact onBack={switchSection} />}
      </div>

      {/* Hidden Admin Access (Double-click Logo in Navbar or Footer) */}
      <div 
        className="fixed bottom-4 right-4 opacity-0 hover:opacity-10 transition-opacity cursor-pointer"
        onDoubleClick={handleAdminAccess}
      >
        <span className="text-[8px] text-gray-400 uppercase tracking-widest font-bold">Admin Portal</span>
      </div>

      {/* Navigation Overlay */}
      {showNav && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md animate-in fade-in duration-500">
          <button 
            onClick={() => setShowNav(false)} 
            className="absolute top-8 right-8 text-white hover:text-gray-300 transition-colors p-2"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
          
          <nav className="flex flex-col items-center gap-8 md:gap-12">
            {navLinks.map((link, index) => (
              <a
                key={link.name}
                href={`#${link.name.toLowerCase()}`}
                className={`text-4xl md:text-6xl lg:text-7xl font-['Playfair_Display'] italic transition-all duration-300 transform hover:scale-110 animate-in slide-in-from-bottom-12 ${activeSection === link.section ? 'text-[#0e2c2c] font-bold' : 'text-white hover:text-gray-300'}`}
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={(e) => {
                  e.preventDefault();
                  switchSection(link.section);
                }}
              >
                {link.name}
              </a>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}

export default App;
