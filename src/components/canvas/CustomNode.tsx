import { useState, type MouseEvent, type ChangeEvent } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { useStore } from '../../store/useStore';
import type { NodeData } from '../../mocks/handlers';
import { 
  Cpu, 
  Database, 
  Settings, 
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Layers,
  Globe
} from 'lucide-react';

export default function CustomNode({ id, selected, data }: NodeProps<Node<NodeData>>) {
  const updateNodeData = useStore((s) => s.updateNodeData);
  const setSelectedNodeId = useStore((s) => s.setSelectedNodeId);
  const setActiveInspectorTab = useStore((s) => s.setActiveInspectorTab);

  // Local state for which resource the node-embedded slider is currently controlling
  const [activeResource, setActiveResource] = useState<'cpu' | 'memory' | 'disk' | 'region'>('cpu');

  const onSettingsClick = (e: MouseEvent) => {
    e.stopPropagation();
    setSelectedNodeId(id);
    setActiveInspectorTab('config'); // Open config in inspector
  };

  // Status mapping for node card footer to match screenshot pills (Success/Warning/Error)
  const getStatusConfig = (status: 'Healthy' | 'Degraded' | 'Down') => {
    switch (status) {
      case 'Healthy':
        return { 
          bg: 'bg-emerald-950/50', 
          text: 'text-emerald-400', 
          border: 'border-emerald-500/20', 
          label: 'Success', 
          icon: <CheckCircle2 className="w-3.5 h-3.5" /> 
        };
      case 'Degraded':
        return { 
          bg: 'bg-amber-950/50', 
          text: 'text-amber-400', 
          border: 'border-amber-500/20', 
          label: 'Warning', 
          icon: <AlertTriangle className="w-3.5 h-3.5" /> 
        };
      case 'Down':
        return { 
          bg: 'bg-rose-950/50', 
          text: 'text-rose-400', 
          border: 'border-rose-500/20', 
          label: 'Error', 
          icon: <XCircle className="w-3.5 h-3.5" /> 
        };
    }
  };

  const statusStyle = getStatusConfig(data.status);

  // Resource parameters configurations
  const resourceConfigs = {
    cpu: { min: 0.01, max: 2.0, step: 0.01, unit: '' },
    memory: { min: 0.05, max: 16.0, step: 0.05, unit: 'GB' },
    disk: { min: 1, max: 500, step: 1, unit: 'GB' },
    region: { min: 1, max: 5, step: 1, unit: 'Region' }
  };

  const currentResConfig = resourceConfigs[activeResource === 'region' ? 'region' : activeResource];

  // Helper to retrieve numerical values for slider mapping
  const getResourceValue = (): number => {
    if (activeResource === 'region') {
      const regionsList = ['us-east-1', 'us-west-2', 'us-central1', 'eu-west-1', 'ap-southeast-1'];
      const index = regionsList.indexOf(data.region);
      return index !== -1 ? index + 1 : 1;
    }
    return data[activeResource] as number;
  };

  const handleSliderChange = (e: ChangeEvent<HTMLInputElement>) => {
    const rawVal = parseFloat(e.target.value);
    if (activeResource === 'region') {
      const regionsList = ['us-east-1', 'us-west-2', 'us-central1', 'eu-west-1', 'ap-southeast-1'];
      const index = Math.round(rawVal) - 1;
      updateNodeData(id, { region: regionsList[index] });
    } else {
      updateNodeData(id, { [activeResource]: rawVal });
    }
  };

  // Brand logos to match the screenshot custom icons
  const getNodeBrandMeta = (nameStr: string) => {
    const name = nameStr.toLowerCase();
    if (name.includes('postgres')) {
      return {
        icon: (
          <svg className="w-4.5 h-4.5 text-[#336791]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5.67-1.5 1.5-1.5 1.5.67 1.5 1.5zm-1.5-3.5c-.55 0-1-.45-1-1V8c0-.55.45-1 1-1s1 .45 1 1v4c0 .55-.45 1-1 1z" />
          </svg>
        ),
        color: 'text-[#336791]'
      };
    } else if (name.includes('redis')) {
      return {
        icon: (
          <svg className="w-4.5 h-4.5 text-[#d82c20]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z" fill="currentColor" fillOpacity="0.1" />
            <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        ),
        color: 'text-[#d82c20]'
      };
    } else if (name.includes('mongodb') || name.includes('mongo')) {
      return {
        icon: (
          <svg className="w-4.5 h-4.5 text-[#47a248]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2s3 4.5 3 9.5S13.5 22 12 22s-3-5.5-3-10.5S12 2 12 2z" fill="currentColor" fillOpacity="0.1" />
            <path d="M12 2v20" />
          </svg>
        ),
        color: 'text-[#47a248]'
      };
    }
    // Fallback default database/service icons
    return {
      icon: data.type === 'service' ? <Cpu className="w-4.5 h-4.5 text-zinc-400" /> : <Database className="w-4.5 h-4.5 text-zinc-400" />,
      color: 'text-zinc-400'
    };
  };

  const brandMeta = getNodeBrandMeta(data.name);

  // Convert region names to shorter codes for the status bar
  const getRegionShortCode = (regionStr: string) => {
    switch (regionStr) {
      case 'us-east-1': return 'US-East-1';
      case 'us-west-2': return 'US-West-2';
      case 'us-central1': return 'US-Cent-1';
      case 'eu-west-1': return 'EU-West-1';
      case 'ap-southeast-1': return 'AP-SE-1';
      default: return 'Region';
    }
  };

  return (
    <div className={`w-[290px] rounded-2xl bg-[#0a0a0a] border text-zinc-100 flex flex-col overflow-hidden custom-node select-none transition-all ${
      selected ? 'border-indigo-500 ring-2 ring-indigo-500/25' : 'border-zinc-900'
    }`}>
      {/* Node Input Connector */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-2.5 h-2.5 !bg-indigo-500 !border-2 !border-zinc-950 !top-[-5px]"
      />

      {/* Node Header Area */}
      <div className="p-3.5 border-b border-zinc-900/60 flex items-center justify-between bg-zinc-950/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-900/80 border border-zinc-850 flex items-center justify-center">
            {brandMeta.icon}
          </div>
          <div>
            <h3 className="text-xs font-semibold m-0 text-zinc-200 leading-none">{data.name}</h3>
            <span className="text-[8px] text-zinc-500 font-semibold tracking-wider uppercase mt-1 block">
              {data.type}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Green Hourly Cost Tag */}
          <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950/45 px-2 py-0.5 rounded border border-emerald-500/10">
            ${data.cost ? data.cost.toFixed(2) : '0.00'}/HR
          </span>
          <button
            onClick={onSettingsClick}
            className="p-1 rounded text-zinc-500 hover:text-indigo-400 hover:bg-zinc-900 transition-all cursor-pointer"
            title="Configure Node"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4-Column Metric Values (Directly above respective tab buttons, matching screenshot) */}
      <div className="px-3.5 pt-3.5 pb-1 grid grid-cols-4 gap-1 text-center font-mono text-[10px] text-zinc-350 font-semibold">
        <div>{data.cpu.toFixed(2)}</div>
        <div>{data.memory.toFixed(2)} GB</div>
        <div>{data.disk.toFixed(2)} GB</div>
        <div>{data.replicas || 1}</div>
      </div>

      {/* Embedded Configuration Tabs (Matching Screenshot) */}
      <div className="px-3.5 pb-3.5 pt-1.5 flex flex-col gap-3">
        {/* Row of Tab Buttons (Aligned directly below values) */}
        <div className="grid grid-cols-4 p-0.5 bg-zinc-900/70 border border-zinc-850 rounded-lg">
          {(['cpu', 'memory', 'disk', 'region'] as const).map((res) => {
            const isActive = activeResource === res;
            return (
              <button
                key={res}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveResource(res);
                }}
                className={`py-1 text-[9px] font-bold rounded capitalize transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  isActive
                    ? 'bg-white text-black shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {res === 'cpu' && <Cpu className="w-2.5 h-2.5" />}
                {res === 'memory' && <Layers className="w-2.5 h-2.5" />}
                {res === 'disk' && <Database className="w-2.5 h-2.5" />}
                {res === 'region' && <Globe className="w-2.5 h-2.5" />}
                {res}
              </button>
            );
          })}
        </div>

        {/* Embedded Synced Slider & Numeric input */}
        <div className="flex items-center gap-3 bg-zinc-900/20 border border-zinc-900/40 rounded-xl p-2">
          {/* Custom Styled HTML Slider with gradient track & white thumb */}
          <input
            type="range"
            min={currentResConfig.min}
            max={currentResConfig.max}
            step={currentResConfig.step}
            value={getResourceValue()}
            onChange={handleSliderChange}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-red-500 rounded-lg appearance-none cursor-pointer accent-white outline-none"
            style={{
              WebkitAppearance: 'none',
              // Override accent to force white thumb behavior on Chrome/Safari/Firefox
            }}
          />

          {/* Numeric Value text on the right of the slider */}
          <div className="text-[10px] font-mono font-semibold text-zinc-300 bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded flex-shrink-0 select-none">
            {activeResource === 'region' ? (
              getRegionShortCode(data.region)
            ) : (
              `${data[activeResource]}${currentResConfig.unit ? ' ' + currentResConfig.unit : ''}`
            )}
          </div>
        </div>
      </div>

      {/* Node Status Pill & Cloud Provider Logo Footer */}
      <div className="p-3.5 border-t border-zinc-900/60 bg-zinc-950/40 flex items-center justify-between">
        {/* Styled Status Pill Badge */}
        <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border} text-[9px] font-bold`}>
          {statusStyle.icon}
          <span>{statusStyle.label}</span>
        </div>

        {/* Cloud provider brand name / logo */}
        <div className="flex items-center gap-1.5 opacity-80">
          <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider">
            {data.provider}
          </span>
          <span className="text-[10px] text-zinc-400 font-black italic tracking-tighter uppercase">
            {data.provider === 'aws' ? 'aws' : 'gcp'}
          </span>
        </div>
      </div>

      {/* Node Output Connector */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="w-2.5 h-2.5 !bg-indigo-500 !border-2 !border-zinc-950 !bottom-[-5px]"
      />
    </div>
  );
}
