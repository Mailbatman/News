import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function OfflineFallback() {
  const [isOnline, setIsOnline] = useState(true);
  const [hasCachedContent, setHasCachedContent] = useState(false);

  useEffect(() => {
    // Check online status
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    setIsOnline(navigator.onLine);

    // Check if there's any cached content
    if ('caches' in window) {
      caches.has('next-data').then(hasCache => {
        setHasCachedContent(hasCache);
      });
    }

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      <Alert variant="destructive">
        <AlertTitle>You're offline</AlertTitle>
        <AlertDescription>
          {hasCachedContent ? (
            "You're viewing cached content. Some features may be limited."
          ) : (
            "Unable to connect to the internet. Please check your connection."
          )}
        </AlertDescription>
      </Alert>
    </div>
  );
}

export function OfflineContent() {
  return (
    <Card className="p-6 max-w-lg mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">No Internet Connection</h2>
      <p className="mb-4">
        It seems you're offline at the moment. This app works best with an internet connection.
      </p>
      <p className="mb-4">
        You can still access previously loaded content and analyze news that was cached during your last online session.
      </p>
      <Button 
        onClick={() => window.location.reload()} 
        className="w-full"
      >
        Try to reconnect
      </Button>
    </Card>
  );
}