import { useState, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { useAppsQuery } from '../../services/api';
import { 
  Search, 
  ChevronRight, 
  Lightbulb, 
  Settings, 
  Rocket, 
  FileText, 
  Puzzle,
  Plus,
  Loader2,
  XCircle
} from 'lucide-react';

interface AppSelectorProps {
  onAddNodeClick?: () => void;
}

export default function AppSelector({ onAddNodeClick }: AppSelectorProps) {
  const selectedAppId = useStore((s) => s.selectedAppId);
  const setSelectedAppId = useStore((s) => s.setSelectedAppId);

  // Queries
  const { data: apps, isLoading, error } = useAppsQuery();

  // Local Search State
  const [searchTerm, setSearchTerm] = useState('');

  // Filter apps locally based on inputs
  const filteredApps = useMemo(() => {
    if (!apps) return [];
    return apps.filter((app) => 
      app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [apps, searchTerm]);

  // Map app ID to specific screenshot icons and color themes
  const getAppMeta = (appId: string) => {
    switch (appId) {
      case 'supertokens-golang':
        return {
          icon: <Lightbulb className="w-4 h-4 text-indigo-400" />,
          bg: 'bg-indigo-950/60 border-indigo-500/20'
        };
      case 'supertokens-java':
        return {
          icon: <Settings className="w-4 h-4 text-purple-400" />,
          bg: 'bg-purple-950/60 border-purple-500/20'
        };
      case 'supertokens-python':
        return {
          icon: <Rocket className="w-4 h-4 text-rose-400" />,
          bg: 'bg-rose-950/60 border-rose-500/20'
        };
      case 'supertokens-ruby':
        return {
          icon: <FileText className="w-4 h-4 text-pink-400" />,
          bg: 'bg-pink-950/60 border-pink-500/20'
        };
      default: // default or supertokens-go / supertokens-golang fallback
        return {
          icon: <Puzzle className="w-4 h-4 text-sky-400" />,
          bg: 'bg-sky-950/60 border-sky-500/20'
        };
    }
  };

  if (isLoading) {
    return (
      <div className="w-[300px] flex flex-col gap-4 p-4 border border-zinc-850 rounded-xl bg-zinc-950/90 glass-panel shadow-2xl">
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
          <span className="text-xs text-zinc-400 font-semibold">Loading applications...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-[300px] p-4 border border-rose-950/40 rounded-xl bg-rose-950/20 text-rose-300 flex flex-col gap-2">
        <h3 className="font-semibold text-xs flex items-center gap-2">
          <XCircle className="w-4 h-4 text-rose-400" />
          Failed to load apps
        </h3>
        <p className="text-[10px] text-rose-400/80 leading-relaxed">
          Simulated API Server Error (500). Disable the simulator in the header to retry.
        </p>
      </div>
    );
  }

  return (
    <div className="w-[290px] flex flex-col gap-3.5 p-4 border border-zinc-850 rounded-2xl bg-zinc-950/90 glass-panel shadow-2xl select-none">
      {/* Title */}
      <h2 className="text-xs font-bold text-zinc-250 tracking-wide uppercase">
        Application
      </h2>

      {/* Search Bar + Add Node Button (Matching Layout) */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8.5 pr-3 py-1.5 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-zinc-500"
          />
        </div>
        
        {/* Blue Add Node Trigger Button */}
        <button
          onClick={onAddNodeClick}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-all cursor-pointer shadow-md shadow-blue-600/20 flex-shrink-0"
          title="Add Custom Node"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Application List */}
      <div className="flex flex-col gap-1.5 max-h-[260px] overflow-y-auto pr-0.5 no-scrollbar">
        {filteredApps.length > 0 ? (
          filteredApps.map((app) => {
            const isSelected = app.id === selectedAppId;
            const meta = getAppMeta(app.id);
            return (
              <button
                key={app.id}
                onClick={() => setSelectedAppId(app.id)}
                className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-900 border-zinc-700 text-zinc-100'
                    : 'bg-zinc-900/10 border-zinc-900/40 text-zinc-400 hover:text-zinc-250 hover:bg-zinc-900/40'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  {/* Technology Specific Icon */}
                  <div className={`w-7.5 h-7.5 rounded-lg flex items-center justify-center border ${meta.bg} flex-shrink-0`}>
                    {meta.icon}
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="text-xs font-semibold truncate leading-snug">{app.name}</h3>
                  </div>
                </div>
                
                <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 transition-transform ${
                  isSelected ? 'text-indigo-400 translate-x-0.5' : 'text-zinc-600'
                }`} />
              </button>
            );
          })
        ) : (
          <div className="py-6 text-center border border-dashed border-zinc-850 rounded-xl">
            <p className="text-[11px] text-zinc-500 font-medium">No results found</p>
          </div>
        )}
      </div>
    </div>
  );
}
