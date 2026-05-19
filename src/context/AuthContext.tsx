"use client";

import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { auth } from "@/lib/firebase";
import {
  UserProfile,
  createUserProfile,
  getUserProfile,
} from "@/lib/firestore";
import { getFirestoreErrorMessage } from "@/lib/permissions";

type SignUpInput = {
  name: string;
  email: string;
  password: string;
  phone: string;
};

type AuthContextValue = {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signUp: (input: SignUpInput) => Promise<void>;
  logIn: (email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(true);

      if (!currentUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        setProfile(await getUserProfile(currentUser.uid));
      } catch (profileError) {
        console.warn(getFirestoreErrorMessage(profileError, "Unable to load user profile."));
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      signUp: async ({ name, email, password, phone }) => {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );

        await updateProfile(credential.user, { displayName: name });
        const userProfile = await createUserProfile({
          user: credential.user,
          name,
          phone,
        });

        setUser(credential.user);
        setProfile(userProfile);
      },
      logIn: async (email, password) => {
        const credential = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );

        setUser(credential.user);
        setProfile(await getUserProfile(credential.user.uid));
      },
      logOut: async () => {
        await signOut(auth);
        setUser(null);
        setProfile(null);
      },
    }),
    [loading, profile, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
