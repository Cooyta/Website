// src/contexts/AuthContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useRef } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { rateLimiter } from "@/lib/rateLimit";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  signIn: (opts: { email: string; password: string }) => Promise<{ error: unknown } | null>;
  signUp: (opts: { email: string; password: string; username?: string; displayName?: string }) => Promise<{ error: unknown } | null>;
  signInWithGoogle: () => Promise<{ error: unknown } | null>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: unknown } | null>;
  enable2FA: () => Promise<{ secret: string; qrCode: string } | { error: unknown }>;
  verify2FA: (token: string) => Promise<{ error: unknown } | null>;
  disable2FA: () => Promise<{ error: unknown } | null>;
  is2FAEnabled: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Timeout for auth initialization
const AUTH_INIT_TIMEOUT = 10000; // 10 seconds

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const loadingRef = useRef(true);

  // Keep ref in sync with loading state
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);

  useEffect(() => {
    let ignore = false;
    let timeoutId: NodeJS.Timeout;

    const init = async () => {
      try {
        // If Supabase is not configured, fail fast
        if (!isSupabaseConfigured) {
          console.warn("[Auth] Supabase not configured, skipping auth initialization");
          setError("Backend not configured");
          setLoading(false);
          return;
        }

        // Set a timeout to prevent infinite loading - use ref to get current value
        timeoutId = setTimeout(() => {
          if (!ignore && loadingRef.current) {
            console.warn("[Auth] Auth initialization timed out");
            setError("Connection timeout - please refresh the page");
            setLoading(false);
          }
        }, AUTH_INIT_TIMEOUT);

        const {
          data: { session: currentSession },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (!ignore) {
          if (sessionError) {
            console.error("[Auth] Session error:", sessionError.message);
            setError(sessionError.message);
            setSession(null);
            setUser(null);
          } else if (currentSession) {
            setSession(currentSession);
            setUser(currentSession?.user ?? null);
            // Profile should be created by DB trigger on auth.users INSERT
            // This RPC call is a safety net only - does not create duplicates
            (async () => {
              try {
                const u = currentSession?.user;
                if (u && isSupabaseConfigured) {
                  console.log('[Auth] Ensuring profile exists for user:', u.id);
                  const { error: ensureError } = await supabase.rpc('ensure_profile_exists');
                  if (ensureError) {
                    // Log but don't fail - trigger should have created the profile
                    console.warn('[Auth] ensure_profile_exists RPC failed (trigger may have handled it):', ensureError.message);
                  } else {
                    console.log('[Auth] Profile sync complete');
                  }
                }
              } catch (e) {
                console.warn('[Auth] Profile sync error:', e);
              }
            })();
            setError(null);
          } else {
            // No session, not an error, just logged out
            setSession(null);
            setUser(null);
            setError(null);
          }
          setLoading(false);
          clearTimeout(timeoutId);
        }
      } catch (err) {
        if (!ignore) {
          console.error("[Auth] Init error:", err);
          setError(err instanceof Error ? err.message : "Authentication failed");
          setSession(null);
          setUser(null);
          setLoading(false);
          clearTimeout(timeoutId);
        }
      }
    };

    init();

    // Only set up auth state listener if Supabase is configured
    let subscription: { unsubscribe: () => void } | null = null;
    
    if (isSupabaseConfigured) {
      const { data } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
        if (!ignore) {
          setSession(newSession);
          setUser(newSession?.user ?? null);
          setError(null);

          // Profile should be created by DB trigger - this is just a safety net
          try {
            const u = newSession?.user;
            if (u) {
              console.log('[Auth] Auth state changed, ensuring profile for:', u.id, 'event:', _event);
              const { error: ensureError } = await supabase.rpc('ensure_profile_exists');
              
              if (ensureError) {
                console.warn('[Auth] ensure_profile_exists failed on state change:', ensureError.message);
              } else {
                console.log('[Auth] Profile sync complete on state change');
              }
            }
          } catch (e) {
            console.warn('[Auth] Profile sync failed on auth state change:', e);
          }
        }
      });
      subscription = data.subscription;
    }

    return () => {
      ignore = true;
      clearTimeout(timeoutId);
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async ({ email, password }: { email: string; password: string }) => {
    try {
      // Check rate limiting
      const rateLimit = await rateLimiter.check('auth_login', email);
      if (!rateLimit.allowed) {
        return {
          error: {
            message: `Too many login attempts. Try again in ${Math.ceil((rateLimit.resetTime - Date.now()) / 1000 / 60)} minutes.`,
          }
        };
      }

      // Check account lockout
      // Note: We would need to get user ID after successful auth, so this is simplified
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        // Record failed attempt
        await rateLimiter.check('auth_login', email); // This will increment the counter
        return { error };
      }

      // Successful login - reset rate limit for this user
      rateLimiter.reset('auth_login', email);

      return null;
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async ({
    email,
    password,
    username,
    displayName,
  }: {
    email: string;
    password: string;
    username?: string;
    displayName?: string;
  }) => {
    const redirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback`
      : undefined;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          username,
          display_name: displayName,
        },
      },
    });
    return error ? { error } : null;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return error ? { error } : null;
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    });
    return error ? { error } : null;
  };

  const enable2FA = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-2fa-secret');
      if (error) return { error };
      return data;
    } catch (error) {
      return { error };
    }
  };

  const verify2FA = async (token: string) => {
    try {
      const { error } = await supabase.functions.invoke('verify-2fa-token', {
        body: { token }
      });
      if (!error) {
        setIs2FAEnabled(true);
      }
      return error ? { error } : null;
    } catch (error) {
      return { error };
    }
  };

  const disable2FA = async () => {
    try {
      const { error } = await supabase.functions.invoke('disable-2fa');
      if (!error) {
        setIs2FAEnabled(false);
      }
      return error ? { error } : null;
    } catch (error) {
      return { error };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        error,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        sendPasswordReset,
        enable2FA,
        verify2FA,
        disable2FA,
        is2FAEnabled,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
