import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

interface AuthDialogProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "login" | "signup";
}

export function AuthDialog({ isOpen, onClose, defaultMode = "login" }: AuthDialogProps) {
  const [mode, setMode] = useState<"login" | "signup">(defaultMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();

  // Reset mode when defaultMode prop changes
  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  // Reset form when dialog is closed
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
      setName("");
      setConfirmPassword("");
      setIsLoading(false);
    }
  }, [isOpen]);

  const validatePassword = (password: string) => {
    if (password.length < 6) {
      toast({
        variant: "destructive",
        title: "Invalid Password",
        description: "Password must be at least 6 characters long",
      });
      return false;
    }
    return true;
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        variant: "destructive",
        title: "Invalid Email",
        description: "Please enter a valid email address",
      });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(email) || !validatePassword(password)) {
      return;
    }

    if (mode === "signup" && !name.trim()) {
      toast({
        variant: "destructive",
        title: "Invalid Name",
        description: "Please enter your full name",
      });
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Password Mismatch",
        description: "Passwords do not match",
      });
      return;
    }

    setIsLoading(true);
    try {
      if (mode === "login") {
        await signIn(email, password);
        toast({
          title: "Welcome back!",
          description: "Successfully signed in",
        });
        onClose();
      } else {
        await signUp(email, password, name);
        toast({
          title: "Account created",
          description: "Please check your email to confirm your account",
        });
        onClose();
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      let errorMessage = "An unexpected error occurred. Please try again.";
      
      if (error.message?.toLowerCase().includes("invalid login credentials")) {
        errorMessage = "Invalid email or password";
      } else if (error.message?.toLowerCase().includes("email already exists")) {
        errorMessage = "This email is already registered";
      } else if (error.message?.toLowerCase().includes("network")) {
        errorMessage = "Network error. Please check your connection";
      }

      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const form = e.currentTarget.closest('form');
      if (form) {
        form.requestSubmit();
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden">
        <DialogHeader className={`p-6 ${mode === 'login' ? 'bg-blue-50' : 'bg-green-50'}`}>
          <DialogTitle className="text-2xl font-semibold">
            {mode === "login" ? (
              <>
                <span className="inline-block mr-2">🔐</span>
                Welcome Back
              </>
            ) : (
              <>
                <span className="inline-block mr-2">✨</span>
                Create Account
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {mode === "login" 
              ? "Sign in to access your personalized news dashboard"
              : "Join us to start tracking and analyzing business news"
            }
          </DialogDescription>
        </DialogHeader>
        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus={mode === "signup"}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus={mode === "login"}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
              />
            </div>
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  onKeyDown={handleKeyDown}
                  disabled={isLoading}
                />
              </div>
            )}
            <Button 
              type="submit" 
              className={`w-full ${mode === 'login' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {mode === "login" ? "Signing In..." : "Creating Account..."}
                </>
              ) : (
                mode === "login" ? "Sign In" : "Sign Up"
              )}
            </Button>
            <div className="text-center text-sm">
              {mode === "login" ? (
                <p>
                  Don't have an account?{" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto font-normal text-green-600"
                    onClick={() => setMode("signup")}
                    type="button"
                    disabled={isLoading}
                  >
                    Sign up
                  </Button>
                </p>
              ) : (
                <p>
                  Already have an account?{" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto font-normal text-blue-600"
                    onClick={() => setMode("login")}
                    type="button"
                    disabled={isLoading}
                  >
                    Sign in
                  </Button>
                </p>
              )}
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}