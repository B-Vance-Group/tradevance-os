import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, User, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

export interface UserData {
  role: 'Buyer' | 'Seller' | 'Operator';
  name: string;
  email: string;
  company: string;
  organizationId: string;
  country?: string;
  commodities?: string[];
  commercialIntent?: string;
  verificationStatus?: string;
  rfqQuota?: number;
  onboardingComplete?: boolean;
}

interface AuthContextType {
  currentUser: User | null;
  userData: UserData | null;
  loading: boolean;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUserProfile = useCallback(async (user: User) => {
    let role: 'Buyer' | 'Seller' | 'Operator' = 'Buyer';
    let company = 'Unassigned Organization';
    let organizationId = '';
    let verificationStatus = 'Unverified';
    let country = 'Indonesia';
    let commodities: string[] = [];
    let commercialIntent = '';
    let rfqQuota = 5;
    let onboardingComplete = false;
    let name = user.displayName || user.email?.split('@')[0] || 'User';

    const emailLower = user.email?.toLowerCase() || '';
    const isOperatorEmail =
      emailLower === 'info@tradevanceglobal.com' ||
      emailLower.endsWith('@tradevance.com') ||
      emailLower.endsWith('@tradevance.id');

    if (isOperatorEmail) {
      role = 'Operator';
    }

    try {
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await Promise.race([
        getDoc(docRef),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000)),
      ]);
      if (docSnap && docSnap.exists()) {
        const d = docSnap.data();
        if (!isOperatorEmail && (d.role === 'Seller' || d.role === 'Operator' || d.role === 'Buyer')) {
          role = d.role;
        }
        company = d.company || company;
        organizationId = d.organizationId || '';
        name = d.name || name;
        country = d.country || country;
        commodities = Array.isArray(d.commodities) ? d.commodities : [];
        commercialIntent = d.commercialIntent || '';
        rfqQuota = typeof d.rfqQuota === 'number' ? d.rfqQuota : 5;
        onboardingComplete = Boolean(d.onboardingComplete);
      }

      if (organizationId) {
        const orgSnap = await Promise.race([
          getDoc(doc(db, 'organizations', organizationId)),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
        ]);
        if (orgSnap && orgSnap.exists()) {
          const od = orgSnap.data();
          verificationStatus = od.verificationStatus || 'Unverified';
          company = od.name || company;
        }
      }
    } catch (err) {
      console.warn('Profile hydration warning:', err);
    }

    const hydrated: UserData = {
      role,
      name,
      email: user.email || '',
      company,
      organizationId,
      country,
      commodities,
      commercialIntent,
      verificationStatus,
      rfqQuota,
      onboardingComplete,
    };
    setUserData(hydrated);
    return hydrated;
  }, []);

  const refreshUserData = useCallback(async () => {
    if (auth.currentUser) {
      await loadUserProfile(auth.currentUser);
    } else if (currentUser) {
      await loadUserProfile(currentUser);
    }
  }, [currentUser, loadUserProfile]);

  useEffect(() => {
    // Safety fallback so slow/blocked auth never freezes the app loading state
    const safety = setTimeout(() => setLoading(false), 4000);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Hydrate profile immediately with a sensible baseline while Firestore returns
        const emailLower = user.email?.toLowerCase() || '';
        const op =
          emailLower === 'info@tradevanceglobal.com' ||
          emailLower.endsWith('@tradevance.com') ||
          emailLower.endsWith('@tradevance.id');
        setUserData((prev) =>
          prev && prev.email === (user.email || '')
            ? prev
            : {
                role: op ? 'Operator' : 'Buyer',
                name: user.displayName || user.email?.split('@')[0] || 'User',
                email: user.email || '',
                company: 'Loading Organization…',
                organizationId: '',
                verificationStatus: 'Unverified',
              }
        );
        setLoading(false);
        await loadUserProfile(user);
      } else {
        setUserData(null);
        setLoading(false);
      }
      clearTimeout(safety);
    });
    return () => {
      clearTimeout(safety);
      unsubscribe();
    };
  }, [loadUserProfile]);

  const logout = () => firebaseSignOut(auth);

  // Never block public pages behind loading — ProtectedRoute handles auth gating!
  return (
    <AuthContext.Provider value={{ currentUser, userData, loading, logout, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
}
