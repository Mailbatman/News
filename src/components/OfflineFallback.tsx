import { useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export function OfflineFallback() {
  const { 
    isOnline, 
    hasCachedContent, 
    failedRequests,
    lastOnlineTimestamp,
    removeFailedRequest
  } = useOfflineStatus();

  const handleRetry = async (url: string) => {
    try {
      const response = await fetch(url);
      if (response.ok) {
        removeFailedRequest(url);
      }
    } catch (error) {
      console.error('Retry failed:', error);
    }
  };

  if (isOnline && failedRequests.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      {!isOnline && (
        <Alert variant="destructive" className="mb-2">
          <AlertTitle>You're offline</AlertTitle>
          <AlertDescription>
            {hasCachedContent ? (
              <>
                <p>You're viewing cached content. Some features may be limited.</p>
                <p className="text-xs mt-1">
                  Last online: {lastOnlineTimestamp ? new Date(lastOnlineTimestamp).toLocaleString() : 'Unknown'}
                </p>
              </>
            ) : (
              "Unable to connect to the internet. Please check your connection."
            )}
          </AlertDescription>
        </Alert>
      )}

      {failedRequests.length > 0 && (
        <Alert variant="warning" className="mb-2">
          <AlertTitle>Failed Requests</AlertTitle>
          <AlertDescription>
            <ScrollArea className="h-[100px] mt-2">
              {failedRequests.map((request, index) => (
                <div key={index} className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      Retry {request.retryCount}
                    </Badge>
                    <span className="text-xs truncate max-w-[150px]">
                      {new URL(request.url).pathname}
                    </span>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleRetry(request.url)}
                    disabled={!isOnline}
                  >
                    Retry
                  </Button>
                </div>
              ))}
            </ScrollArea>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}

export function OfflineContent() {
  const { hasCachedContent, lastOnlineTimestamp } = useOfflineStatus();

  return (
    <Card className="p-6 max-w-lg mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-4">No Internet Connection</h2>
      <p className="mb-4">
        It seems you're offline at the moment. This app works best with an internet connection.
      </p>
      {hasCachedContent ? (
        <>
          <p className="mb-2">
            You can still access previously loaded content and analyze news that was cached during your last online session.
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            Last online: {lastOnlineTimestamp ? new Date(lastOnlineTimestamp).toLocaleString() : 'Unknown'}
          </p>
        </>
      ) : (
        <p className="mb-4 text-yellow-600">
          No cached content available. You'll need an internet connection to load content.
        </p>
      )}
      <Button 
        onClick={() => window.location.reload()} 
        className="w-full"
      >
        Try to reconnect
      </Button>
    </Card>
  );
}