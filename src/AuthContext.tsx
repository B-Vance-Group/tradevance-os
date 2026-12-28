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

    try {
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const d = docSnap.data();
        if (d.role === 'Seller' || d.role === 'Operator' || d.role === 'Buyer') {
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

      const emailLower = user.email?.toLowerCase() || '';
      if (
        emailLower === 'info@tradevanceglobal.com' ||
        emailLower.endsWith('@tradevance.com') ||
        emailLower.endsWith('@tradevance.id')
      ) {
        role = 'Operator';
      }

      if (organizationId) {
        const orgSnap = await getDoc(doc(db, 'organizations', organizationId));
        if (orgSnap.exists()) {
          const od = orgSnap.data();
          verificationStatus = od.verificationStatus || 'Unverified';
          company = od.name || company;
        }
      }
    } catch (err) {
      console.warn('Profile hydration warning:', err);
    }

    setUserData({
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
    });
  }, []);

  const refreshUserData = useCallback(async () => {
    if (currentUser) {
      await loadUserProfile(currentUser);
    }
  }, [currentUser, loadUserProfile]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        await loadUserProfile(user);
      } else {
        setUserData(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [loadUserProfile]);

  const logout = () => firebaseSignOut(auth);

  return (
    <AuthContext.Provider value={{ currentUser, userData, loading, logout, refreshUserData }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
