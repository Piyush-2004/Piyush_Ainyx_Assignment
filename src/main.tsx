import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevents aggressive refetching while editing nodes
      staleTime: 5 * 60 * 1000,   // Cache graph data for 5 minutes
    },
  },
});

async function enableMocking() {
  // Always enable MSW in browser context for review previews (like on Vercel/GH Pages)
  const { worker } = await import('./mocks/browser');
  return worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js', // Serve from root public folder
    },
  });
}

enableMocking()
  .catch((error) => {
    console.error('Failed to enable Mock Service Worker:', error);
  })
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </StrictMode>
    );
  });
