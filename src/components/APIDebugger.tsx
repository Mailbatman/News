import React from 'react';
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useEffect, useState } from 'react';

interface APILog {
  timestamp: string;
  endpoint: string;
  method: string;
  request?: any;
  response?: any;
  error?: any;
}

export function APIDebugger() {
  const [logs, setLogs] = useState<APILog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('/api/debug-logs');
        const data = await response.json();
        setLogs(data.logs);
      } catch (error) {
        console.error('Failed to fetch API logs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLogs();
    // Refresh logs every 10 seconds
    const interval = setInterval(fetchLogs, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="p-4">
      <h2 className="text-xl font-bold mb-4">API Debug Logs</h2>
      <ScrollArea className="h-[500px] w-full rounded-md border p-4">
        {isLoading ? (
          <p>Loading logs...</p>
        ) : logs.length === 0 ? (
          <p>No API logs available</p>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="mb-4 p-4 border rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <span className="font-semibold">{log.endpoint}</span>
                <span className="text-sm text-gray-500">{log.timestamp}</span>
              </div>
              <div className="text-sm mb-2">
                <span className={`px-2 py-1 rounded ${
                  log.method === 'GET' ? 'bg-blue-100' :
                  log.method === 'POST' ? 'bg-green-100' :
                  log.method === 'PUT' ? 'bg-yellow-100' :
                  log.method === 'DELETE' ? 'bg-red-100' : 'bg-gray-100'
                }`}>
                  {log.method}
                </span>
              </div>
              <div className="mt-2">
                <h4 className="font-semibold mb-1">Request:</h4>
                <pre className="bg-gray-50 p-2 rounded text-sm overflow-x-auto">
                  {JSON.stringify(log.request, null, 2)}
                </pre>
              </div>
              {log.response && (
                <div className="mt-2">
                  <h4 className="font-semibold mb-1">Response:</h4>
                  <pre className="bg-gray-50 p-2 rounded text-sm overflow-x-auto">
                    {JSON.stringify(log.response, null, 2)}
                  </pre>
                </div>
              )}
              {log.error && (
                <div className="mt-2">
                  <h4 className="font-semibold mb-1 text-red-500">Error:</h4>
                  <pre className="bg-red-50 p-2 rounded text-sm overflow-x-auto">
                    {JSON.stringify(log.error, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ))
        )}
      </ScrollArea>
    </Card>
  );
}