import { useEffect } from "react";
import { useLocation } from "react-router-dom";


const ROUTE_CHUNKS: Record<string, string[]> = {
    '/': ['home'],
  '/dashboard': ['dashboard'],
  '/jobs': ['jobs', 'job'],
  '/companies': ['companies'],
  '/blog': ['blog'],
  '/profile': ['profile'],
  '/messages': ['messages'],
}

export const useRoutePrefetch = () => {
  const location = useLocation();

  useEffect(() => {
    // Prefetch likely next routes based on current location
    const currentPath = location.pathname;
    let prefetchRoutes: string[] = [];


    // Define prefetch strategy based on user journey
    if (currentPath === '/') {
      // From home, users likely go to jobs or companies
      prefetchRoutes = ['/jobs', '/companies'];
    } else if (currentPath.includes('/jobs')) {
      // From jobs, users might apply (needs profile) or check companies
      prefetchRoutes = ['/profile', '/companies'];
    } else if (currentPath.includes('/companies')) {
      // From companies, users might check jobs
      prefetchRoutes = ['/jobs'];
    }

    // Prefetch after a short delay to not interfere with current page load
    const timer = setTimeout(() => {
      prefetchRoutes.forEach(route => {
        const chunks = ROUTE_CHUNKS[route] || [];
        chunks.forEach(chunk => {
          // Create link element for prefetching
          const link = document.createElement('link');
          link.rel = 'prefetch';
          link.href = `/assets/${chunk}-chunk.js`;
          link.as = 'script';
          document.head.appendChild(link);
        });
      });
    }, 2000); // Wait 2 seconds after page load

    console.log(prefetchRoutes);

    return () => clearTimeout(timer);
  }, [location.pathname]);
};
