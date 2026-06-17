import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import { useAppsQuery, useSimulatorErrorQuery, useToggleSimulatorErrorMutation } from '../../services/api';
import { 
  AlertOctagon, 
  Sun, 
  Moon, 
  Share2,
  ChevronDown,
  MoreHorizontal,
  Flame,
  LayoutGrid,
} from 'lucide-react';

export default function Header() {
  const selectedAppId = useStore((s) => s.selectedAppId);
  const toggleAppCatalog = useStore((s) => s.toggleAppCatalog);
  const isAppCatalogOpen = useStore((s) => s.isAppCatalogOpen);

  // Queries
  const { data: apps } = useAppsQuery();
  const { data: simError } = useSimulatorErrorQuery();
  const toggleErrorMutation = useToggleSimulatorErrorMutation();

  const selectedApp = apps?.find((a) => a.id === selectedAppId);

  // Theme support
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const isSimulatedError = simError?.simulateError || false;

  return (
    <header className="h-16 px-6 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between flex-shrink-0 z-30 select-none">
      {/* 1. Header Left: Logo and App Selector Dropdown Pill */}
      <div className="flex items-center gap-3">
        {/* Brand Logo (Dark square with white curve logo) */}
        <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0 shadow-md">
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </div>

        {/* Selected App Dropdown Pill (Triggers Floating App Catalog) */}
        <button
          onClick={toggleAppCatalog}
          className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
            isAppCatalogOpen
              ? 'bg-zinc-900 border-zinc-700 text-zinc-100'
              : 'bg-zinc-900/50 border-zinc-900 hover:border-zinc-800 text-zinc-300 hover:text-zinc-150'
          }`}
          title="Toggle Application List"
        >
          {/* Bulb/Icon representing status of active app */}
          <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] ${
            selectedApp?.status === 'Success'
              ? 'bg-indigo-950 text-indigo-400'
              : selectedApp?.status === 'Error'
              ? 'bg-rose-950 text-rose-400'
              : 'bg-amber-950 text-amber-400'
          }`}>
            {selectedApp?.status === 'Success' ? <Flame className="w-3 h-3" /> : <LayoutGrid className="w-3 h-3" />}
          </span>

          <span className="font-semibold">{selectedApp?.name || 'Loading app...'}</span>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          <div className="w-px h-3 bg-zinc-800 mx-0.5"></div>
          <MoreHorizontal className="w-3.5 h-3.5 text-zinc-500 hover:text-zinc-350" />
        </button>
      </div>

      {/* 2. Header Right: Error Simulator + Share + Theme Toggle + Profile */}
      <div className="flex items-center gap-3">
        {/* Error Simulator Toggle */}
        <button
          onClick={() => toggleErrorMutation.mutate(!isSimulatedError)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-medium transition-all cursor-pointer ${
            isSimulatedError
              ? 'bg-rose-950/40 border-rose-500/40 text-rose-300 hover:bg-rose-950/60 shadow-lg'
              : 'bg-zinc-900/40 border-zinc-900 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/80'
          }`}
          title={isSimulatedError ? 'API Error Active (500 status)' : 'Toggle API simulated server error'}
        >
          <AlertOctagon className="w-3.5 h-3.5" />
          <span>{isSimulatedError ? 'API: 500 Error' : 'Simulate API Error'}</span>
        </button>

        {/* Share Action Button */}
        <button
          className="p-2 rounded-lg bg-zinc-900/40 border border-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80 transition-all cursor-pointer"
          title="Share Dependency Graph"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {/* Theme Segmented Toggle Group */}
        <div className="flex bg-zinc-900/60 border border-zinc-900 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-zinc-850 text-white shadow-sm border border-zinc-800'
                : 'text-zinc-500 hover:text-zinc-350'
            }`}
            title="Light Theme"
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-md transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-zinc-850 text-white shadow-sm border border-zinc-800'
                : 'text-zinc-500 hover:text-zinc-350'
            }`}
            title="Dark Theme"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Profile Avatar (Pink/indigo anime style image placeholder) */}
        <div className="w-8 h-8 rounded-full border border-pink-500 bg-gradient-to-tr from-pink-500 via-purple-500 to-indigo-500 p-0.5 shadow-md shadow-pink-500/10 flex items-center justify-center">
          <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center text-[10px] font-bold text-pink-300">
            AG
          </div>
        </div>
      </div>
    </header>
  );
}
