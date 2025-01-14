import React, { createContext, useState, ReactNode, useContext, useEffect } from 'react';
import { createClient } from '@/util/supabase/component';
import { User, Provider } from '@supabase/supabase-js';
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from 'next/router';

interface AuthContextType {
  user: User | null;
  createUser: (user: User) => Promise<void>;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  initializing: boolean;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  createUser: async () => {},
  signIn: async () => {},
  signUp: async () => {},
  signInWithGoogle: async () => {},
  signOut: async () => {},
  resetPassword: async () => {},
  initializing: false,
  isLoading: false
});

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState<{[key: string]: {attempts: number, timestamp: number}}>({});
  const supabase = createClient();
  const { toast } = useToast();

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Error fetching session:', error);
      } finally {
        setInitializing(false);
      }
    };

    fetchSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      setInitializing(false);

      // Handle session cleanup on sign out
      if (event === 'SIGNED_OUT') {
        try {
          const response = await fetch('/api/cleanup-user', { 
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            }
          });
          if (!response.ok && response.status !== 401) {
            console.error('Cleanup failed:', await response.text());
          }
        } catch (error) {
          console.error('Error cleaning up session:', error);
        }
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkLoginAttempts = (email: string): boolean => {
    const now = Date.now();
    const userAttempts = loginAttempts[email];

    if (userAttempts && userAttempts.attempts >= MAX_LOGIN_ATTEMPTS) {
      const timeSinceLockout = now - userAttempts.timestamp;
      if (timeSinceLockout < LOCKOUT_DURATION) {
        const minutesLeft = Math.ceil((LOCKOUT_DURATION - timeSinceLockout) / 60000);
        toast({
          variant: "destructive",
          title: "Account Temporarily Locked",
          description: `Too many login attempts. Please try again in ${minutesLeft} minutes.`,
        });
        return false;
      }
      // Reset attempts after lockout period
      setLoginAttempts(prev => ({...prev, [email]: {attempts: 0, timestamp: now}}));
    }
    return true;
  };

  const updateLoginAttempts = (email: string, success: boolean) => {
    const now = Date.now();
    if (success) {
      // Reset attempts on successful login
      setLoginAttempts(prev => ({...prev, [email]: {attempts: 0, timestamp: now}}));
    } else {
      // Increment attempts on failed login
      const currentAttempts = loginAttempts[email]?.attempts || 0;
      setLoginAttempts(prev => ({
        ...prev,
        [email]: {attempts: currentAttempts + 1, timestamp: now}
      }));
    }
  };

  const createUser = async (user: User) => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/companies', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        if (response.status === 401) {
          return;
        }
        throw new Error('Failed to verify user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create user profile. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string, rememberMe: boolean = false) => {
    if (!checkLoginAttempts(email)) {
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: {
          persistSession: rememberMe
        }
      });

      if (error) {
        updateLoginAttempts(email, false);
        throw error;
      }

      if (data.user) {
        updateLoginAttempts(email, true);
        await createUser(data.user);
        toast({
          title: "Welcome back!",
          description: "You have successfully signed in",
        });
        router.push('/dashboard');
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign in failed",
        description: error.message === 'Invalid login credentials'
          ? 'Incorrect email or password'
          : 'An error occurred during sign in. Please try again.',
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name
          }
        }
      });

      if (error) throw error;

      if (data.user) {
        await createUser(data.user);
        toast({
          title: "Account created",
          description: "Please check your email to confirm your account.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign up failed",
        description: error.message || 'An error occurred during sign up. Please try again.',
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setIsLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google' as Provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });
      
      if (error) throw error;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Google sign in failed",
        description: "An error occurred during Google sign in. Please try again.",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setIsLoading(true);
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast({
        title: "Signed out",
        description: "You have been successfully signed out.",
      });
      router.push('/');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Sign out failed",
        description: "An error occurred during sign out. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setIsLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) throw error;

      toast({
        title: "Password reset email sent",
        description: "Please check your email for the password reset link.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Password reset failed",
        description: "An error occurred while sending the reset email. Please try again.",
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      createUser,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      resetPassword,
      initializing,
      isLoading,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);