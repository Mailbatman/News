import { useContext } from 'react';
import { useRouter } from 'next/router';
import { AuthContext } from '@/contexts/AuthContext';
import Logo from '@/components/Logo';
import { MaterialButton } from "@/components/ui/material-button";
import { MaterialCard } from "@/components/ui/material-card";

const Header = () => {
  const { user, initializing, signOut } = useContext(AuthContext);
  const router = useRouter();

  const handleButtonClick = () => {
    if (user && router.pathname === '/dashboard') {
      signOut();
      router.push('/');
    } else {
      router.push(user ? "/dashboard" : "/signup");
    }
  };

  const buttonText = () => {
    if (user && router.pathname === '/dashboard') {
      return "Log out";
    }
    return user ? "Dashboard" : "Login";
  };

  return (
    <MaterialCard elevation="medium" className="w-full rounded-none">
      <div className="flex justify-between items-center py-4 px-4 sm:px-6 lg:px-8">
        <div className="cursor-pointer" onClick={() => router.push("/")}>
          <Logo />
        </div>
        {!initializing && (
          <div className="flex items-center space-x-4">
            <MaterialButton 
              onClick={handleButtonClick}
              variant={user && router.pathname === '/dashboard' ? "outlined" : "filled"}
              color="primary"
            >
              {buttonText()}
            </MaterialButton>
          </div>
        )}
      </div>
    </MaterialCard>
  );
};

export default Header;