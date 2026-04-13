import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// TODO: Palitan ang config na ito ng galing sa iyong Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDAcN9ulzE3bFiIwnylANRFE0qcaPLf5gU",
  authDomain: "flow-pay-cea3f.firebaseapp.com",
  projectId: "flow-pay-cea3f",
  storageBucket: "flow-pay-cea3f.firebasestorage.app",
  messagingSenderId: "786846369574",
  appId: "1:786846369574:web:da250c994beec6209023e7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
