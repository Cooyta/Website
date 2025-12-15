import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { useNavigate } from "react-router-dom";

type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;

  // Auth actions:
  signUp: (email: string, password: string, username?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  // Password reset:
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // ============================================================
  // Load initial session
  // ============================================================
  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setSession(session ?? null);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    init();

    // Listen for auth events (login, logout, password reset)
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session ?? null);
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // ============================================================
  // Sign Up
  // ============================================================
  async function signUp(email: string, password: string, username?: string) {
    console.log('AuthContext: signUp called with', email, username);
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: username ? { username } : {},
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    console.log('AuthContext: signUp result', { data: !!data.user, error });
    setLoading(false);

    if (error) throw error;
    if (!data.user) throw new Error("Signup failed.");

    // Optional: navigate to email confirmation page
  }

  // ============================================================
  // Sign In (Email + Password)
  // ============================================================
  async function signIn(email: string, password: string) {
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) throw error;

    setUser(data.user ?? null);
    setSession(data.session ?? null);

    navigate("/");
  }

  // ============================================================
  // Sign In With Google
  // ============================================================
  async function signInWithGoogle() {
    setLoading(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);

    if (error) throw error;
  }

  // ============================================================
  // Password Reset Request
  // ============================================================
  async function sendPasswordReset(email: string) {
    setLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/change-password`,
    });

    setLoading(false);

    if (error) throw error;
  }

  // ============================================================
  // Update Password (After reset link)
  // ============================================================
  async function updatePassword(newPassword: string) {
    setLoading(true);

    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setLoading(false);

    if (error) throw error;

    // Auto-login
    if (data?.user) setUser(data.user);
  }

  // ============================================================
  // Sign Out
  // ============================================================
  async function signOut() {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setLoading(false);

    if (error) throw error;

    setUser(null);
    setSession(null);
    navigate("/auth");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signUp,
        signIn,
        signOut,
        signInWithGoogle,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Hook:
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
