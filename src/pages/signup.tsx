import { useFormik } from 'formik';
import React, { useContext, useState } from 'react';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/contexts/AuthContext';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import Logo from '@/components/Logo';
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MaterialCard } from '@/components/ui/material-card';
import { MaterialButton } from '@/components/ui/material-button';

const SignUpPage = () => {
  const router = useRouter();
  const { initializing, signUp } = useContext(AuthContext);
  const [showPw, setShowPw] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSignUp = async (e: any) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { email, password, name } = formik.values;
      await signUp(email, password, name);
      router.push('/login');
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Sign up failed",
        description: error?.message || "Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const validationSchema = Yup.object().shape({
    name: Yup.string().required("Name is required"),
    email: Yup.string().required("Email is required").email("Email is invalid"),
    password: Yup.string()
      .required("Password is required")
      .min(6, "Password must be at least 6 characters")
      .max(40, "Must not exceed 40 characters"),
    confirmPassword: Yup.string()
      .required("Please confirm your password")
      .oneOf([Yup.ref('password')], "Passwords must match"),
  });

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validationSchema,
    onSubmit: handleSignUp,
  });

  const handleKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSignUp(e);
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
            <h1 className="text-2xl font-semibold">Sign up</h1>
          </div>
          
          <form onSubmit={handleSignUp} className="space-y-6">
            <div className="space-y-4">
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

            <div className="space-y-4">
              <p className="text-center text-sm text-muted-foreground">Enter your details</p>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="transition-shadow duration-200 hover:shadow-sm focus:shadow-md"
                    autoFocus
                  />
                  {formik.touched.name && formik.errors.name && (
                    <p className="text-destructive text-xs">{formik.errors.name}</p>
                  )}
                </div>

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
                      placeholder="Enter your password (min. 6 characters)"
                      value={formik.values.password}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="transition-shadow duration-200 hover:shadow-sm focus:shadow-md"
                      minLength={6}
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

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showPw ? 'text' : 'password'}
                      placeholder="Confirm your password"
                      value={formik.values.confirmPassword}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="transition-shadow duration-200 hover:shadow-sm focus:shadow-md"
                      minLength={6}
                    />
                  </div>
                  {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                    <p className="text-destructive text-xs">{formik.errors.confirmPassword}</p>
                  )}
                </div>

                <div className="flex justify-end text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span>Already have an account?</span>
                    <MaterialButton
                      type="button"
                      variant="text"
                      size="small"
                      onClick={() => router.push('/login')}
                    >
                      Log in
                    </MaterialButton>
                  </div>
                </div>
              </div>
            </div>

            <MaterialButton
              type="submit"
              fullWidth
              disabled={isLoading || initializing || !formik.values.email || !formik.values.password || !formik.isValid}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating Account...
                </span>
              ) : (
                "Sign Up"
              )}
            </MaterialButton>
          </form>
        </MaterialCard>
      </div>
    </div>
  );
};

export default SignUpPage;