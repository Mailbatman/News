import { useState, useEffect } from 'react';
import { useOfflineStatus } from './useOfflineStatus';
import { toast } from '@/components/ui/use-toast';

interface Company {
  id: string;
  name: string;
}

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache
const OFFLINE_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours for offline mode

export function useCompanyCache() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [lastFetch, setLastFetch] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const { isOnline } = useOfflineStatus();

  const fetchCompanies = async (force: boolean = false) => {
    const now = Date.now();
    const cacheAge = now - lastFetch;
    const maxAge = isOnline ? CACHE_DURATION : OFFLINE_CACHE_DURATION;

    // Return cached data if it's fresh enough
    if (!force && lastFetch && cacheAge < maxAge) {
      return companies;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/companies', {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        const sortedCompanies = data.sort((a: Company, b: Company) => 
          a.name.localeCompare(b.name)
        );
        setCompanies(sortedCompanies);
        setLastFetch(now);

        // Store in browser cache for offline access
        if ('caches' in window) {
          caches.open('companies-cache').then(cache => {
            cache.put('/api/companies', new Response(JSON.stringify({
              data: sortedCompanies,
              timestamp: now
            })));
          });
        }

        return sortedCompanies;
      }
      return [];
    } catch (error) {
      console.error('Error fetching companies:', error);
      // If offline and we have cached data, continue using it
      if (!isOnline && companies.length > 0) {
        return companies;
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCompany = async (companyId: string) => {
    // Optimistically remove the company from the UI
    const companyToDelete = companies.find(c => c.id === companyId);
    if (!companyToDelete) return;

    // Store the current state for potential rollback
    const previousCompanies = [...companies];
    
    // Update UI immediately
    setCompanies(companies.filter(c => c.id !== companyId));
    
    try {
      const response = await fetch(`/api/companies?id=${companyId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete company');
      }

      // Show success toast
      toast({
        title: "Company removed",
        description: `${companyToDelete.name} has been removed from your list`,
        duration: 3000,
      });

    } catch (error) {
      // Rollback on error
      setCompanies(previousCompanies);
      console.error('Error deleting company:', error);
      
      // Show error toast
      toast({
        title: "Error",
        description: "Failed to remove company. Please try again.",
        variant: "destructive",
        duration: 5000,
      });
    }
  };

  return {
    companies,
    isLoading,
    fetchCompanies,
    setCompanies,
    deleteCompany
  };
}