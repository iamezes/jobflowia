import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  onAuthStateChanged, 
  signOut as firebaseSignOut,
  User 
} from "firebase/auth";
import { useState, useEffect } from "react";

// --- CONFIGURATION FIREBASE (GenZ-Pro) ---
const firebaseConfig = {
  apiKey: "AIzaSyCGT_ZMedfZoAsLjQ65hx_kyfIY8SoMisE",
  authDomain: "genz-pro.firebaseapp.com",
  projectId: "genz-pro",
  storageBucket: "genz-pro.firebasestorage.app",
  messagingSenderId: "853435098139",
  appId: "1:853435098139:web:6c29b356de55534a2ec4be",
  measurementId: "G-7BXCD0GFPV"
};

// Initialisation de Firebase (Singleton pour éviter les initialisations multiples)
// Si une instance existe déjà, on la récupère, sinon on l'initialise.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Export de l'instance d'authentification pour AuthModal
export const auth = getAuth(app);

// --- CLIENT AUTH (Adaptateur pour l'application) ---
export const authClient = {
  useSession: () => {
    const [session, setSession] = useState<{ user: any } | null>(null);
    const [isPending, setIsPending] = useState(true);

    useEffect(() => {
      // Écoute des changements d'état d'authentification en temps réel
      const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
        if (user) {
          setSession({
            user: {
              id: user.uid,
              name: user.displayName || user.email?.split('@')[0] || "Utilisateur",
              email: user.email,
              image: user.photoURL,
              avatar: user.photoURL // Compatibilité
            }
          });
        } else {
          setSession(null);
        }
        setIsPending(false);
      });

      return () => unsubscribe();
    }, []);

    return { data: session, isPending };
  },

  signOut: async () => {
    await firebaseSignOut(auth);
  }
};