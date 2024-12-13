import { useFormik } from 'formik';
import React, { useContext, useState } from 'react';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/contexts/AuthContext';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import GoogleButton from '@/components/GoogleButton';
import Logo from '@/components/Logo';
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useIsIFrame } from '@/hooks/useIsIFrame';
import { MaterialCard } from '@/components/ui/material-card';
import { MaterialButton } from '@/components/ui/material-button';

const LoginPage = () => {
  const router = useRouter();
  const { initializing, signIn } = useContext(AuthContext);
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isIframe } = useIsIFrame();
  const { toast } = useToast();

  const handleLogin = async (e: any) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { email, password } = formik.values;
      await signIn(email, password);
      router.push('/dashboard');
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Login failed",
        description: "Please check your credentials and try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const validationSchema = Yup.object().shape({
    email: Yup.string().required("Email is required").email("Email is invalid"),
    password: Yup.string()
      .required("Password is required")
      .min(4, "Must be at least 4 characters")
      .max(40, "Must not exceed 40 characters"),
  });

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: handleLogin,
  });

  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleLogin(e);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="flex flex-col gap-6 w-full max-w-[440px]">
        <div className="w-full flex justify-center cursor-pointer" onClick={() => router.push("/")}>
          <Logo />
        </div>

        <MaterialCard elevation="medium" className="w-full" onKeyDown={handleKeyPress}>
          <div className="text-center mb-6">
            <h1 className="text-2xl font-semibold">Log in</h1>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-4">
              <GoogleButton />
              <MaterialButton
                variant="outlined"
                fullWidth
                onClick={(e) => {
                  e.preventDefault();
                  router.push('/magic-link-login');
                }}
              >
                Continue with Magic Link
              </MaterialButton>
            </div>

            <div className="flex items-center w-full">
              <Separator className="flex-1" />
              <span className="mx-4 text-muted-foreground text-sm font-semibold whitespace-nowrap">or</span>
              <Separator className="flex-1" />
            </div>

            <div className="space-y-4">
              <p className="text-center text-sm text-muted-foreground">Enter your credentials</p>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="transition-shadow duration-200 hover:shadow-sm focus:shadow-md"
                  />
                  {formik.touched.email && formik.errors.email && (
                    <p className="text-destructive text-xs">{formik.errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPw ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="transition-shadow duration-200 hover:shadow-sm focus:shadow-md"
                    />
                    <MaterialButton
                      type="button"
                      variant="text"
                      size="small"
                      className="absolute inset-y-0 right-0 px-3"
                      onClick={() => setShowPw(!showPw)}
                    >
                      {showPw
                        ? <FaEye className="text-muted-foreground" />
                        : <FaEyeSlash className="text-muted-foreground" />
                      }
                    </MaterialButton>
                  </div>
                  {formik.touched.password && formik.errors.password && (
                    <p className="text-destructive text-xs">{formik.errors.password}</p>
                  )}
                </div>
              </div>

              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <span>Need an account?</span>
                  <MaterialButton
                    type="button"
                    variant="text"
                    size="small"
                    onClick={() => router.push('/signup')}
                  >
                    Sign up
                  </MaterialButton>
                </div>
                <MaterialButton
                  type="button"
                  variant="text"
                  size="small"
                  onClick={() => router.push('/forgot-password')}
                >
                  Forgot password?
                </MaterialButton>
              </div>
            </div>

            <MaterialButton
              type="submit"
              fullWidth
              disabled={isLoading || initializing || !formik.values.email || !formik.values.password || !formik.isValid}
              onClick={handleLogin}
            >
              Continue
            </MaterialButton>
          </form>
        </MaterialCard>
      </div>
    </div>
  );
};

export default LoginPage;