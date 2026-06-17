import { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import * as Tabs from '@radix-ui/react-tabs';
import * as Slider from '@radix-ui/react-slider';
import { 
  Cpu, 
  Database, 
  TrendingUp, 
  Activity, 
  Trash2, 
  Sliders, 
  MapPin,
  Zap,
  Settings,
  Layers,
} from 'lucide-react';

export default function NodeInspector() {
  const selectedNodeId = useStore((s) => s.selectedNodeId);
  const nodes = useStore((s) => s.nodes);
  const updateNodeData = useStore((s) => s.updateNodeData);
  const deleteNode = useStore((s) => s.deleteNode);
  const activeTab = useStore((s) => s.activeInspectorTab);
  const setActiveTab = useStore((s) => s.setActiveInspectorTab);

  // Live fluctuating noise states
  const [latencyNoise, setLatencyNoise] = useState(0);
  const [throughputNoise, setThroughputNoise] = useState(0);
  const [cpuNoise, setCpuNoise] = useState(0);
  const [memoryNoise, setMemoryNoise] = useState(0);

  // Find the selected node object
  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const data = selectedNode?.data;
  const nodeStatus = data?.status;
  const nodeId = selectedNode?.id;

  // React to status changes to fluctuate simulated live metrics in intervals
  useEffect(() => {
    if (!nodeStatus || nodeStatus === 'Down') {
      return;
    }

    const interval = setInterval(() => {
      setLatencyNoise(Math.floor(Math.random() * 14) - 7);
      setThroughputNoise(parseFloat(((Math.random() * 0.2) - 0.1).toFixed(2)));
      setCpuNoise(Math.floor(Math.random() * 6) - 3);
      setMemoryNoise(Math.floor(Math.random() * 4) - 2);
    }, 1200);

    return () => clearInterval(interval);
  }, [nodeStatus, nodeId]);

  // Derived telemetry metrics
  let baseLatency = 0;
  let baseThroughput = 0;
  let baseCpu = 0;
  let baseMemory = 0;

  if (data) {
    if (data.status === 'Healthy') {
      baseLatency = 22;
      baseThroughput = 2.5;
      baseCpu = 38;
      baseMemory = 42;
    } else if (data.status === 'Degraded') {
      baseLatency = 580;
      baseThroughput = 0.2;
      baseCpu = 96;
      baseMemory = 88;
    }
  }

  const latency = data?.status === 'Down' ? 0 : Math.max(1, baseLatency + latencyNoise);
  const throughput = data?.status === 'Down' ? 0.0 : Math.max(0, parseFloat((baseThroughput + throughputNoise).toFixed(2)));
  const cpuUsage = data?.status === 'Down' ? 0 : Math.max(0, Math.min(100, baseCpu + cpuNoise));
  const memoryUsage = data?.status === 'Down' ? 0 : Math.max(0, Math.min(100, baseMemory + memoryNoise));

  if (!selectedNodeId || !selectedNode || !data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center border border-zinc-850 rounded-xl bg-zinc-950/45 glass-panel h-full min-h-[400px]">
        <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-4 animate-pulse">
          <Settings className="w-5 h-5" />
        </div>
        <h3 className="text-xs font-semibold text-zinc-350">No Node Selected</h3>
        <p className="text-[11px] text-zinc-500 max-w-xs mt-2 leading-relaxed">
          Select a service or database node from the canvas graph to adjust hardware thresholds and inspect live telemetry.
        </p>
      </div>
    );
  }

  // Change handler for basic input fields
  const handleInputChange = (field: string, value: string | number) => {
    updateNodeData(selectedNode.id, { [field]: value });
  };

  // Synced sliders change handler
  const handleSliderChange = (field: string, rawVal: number[]) => {
    const value = rawVal[0];
    updateNodeData(selectedNode.id, { [field]: value });
  };

  // Synced text input handler
  const handleNumberInputChange = (field: string, rawString: string, min: number, max: number) => {
    let num = parseFloat(rawString);
    if (isNaN(num)) return;
    
    // Clamp values
    if (num < min) num = min;
    if (num > max) num = max;
    
    updateNodeData(selectedNode.id, { [field]: num });
  };

  const getStatusColors = (status: 'Healthy' | 'Degraded' | 'Down') => {
    switch (status) {
      case 'Healthy':
        return {
          bg: 'bg-emerald-950/50',
          text: 'text-emerald-400',
          border: 'border-emerald-500/20',
          dot: 'bg-emerald-400'
        };
      case 'Degraded':
        return {
          bg: 'bg-amber-950/50',
          text: 'text-amber-400',
          border: 'border-amber-500/20',
          dot: 'bg-amber-400'
        };
      case 'Down':
        return {
          bg: 'bg-rose-950/50',
          text: 'text-rose-400',
          border: 'border-rose-500/20',
          dot: 'bg-rose-400'
        };
    }
  };

  const statusStyle = getStatusColors(data.status);

  return (
    <div className="flex-1 flex flex-col border border-zinc-850 rounded-xl bg-zinc-950/45 glass-panel shadow-xl overflow-hidden h-full">
      {/* Inspector Header */}
      <div className="p-4 border-b border-zinc-900 bg-zinc-950/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
            {data.type === 'service' ? <Cpu className="w-4 h-4" /> : <Database className="w-4 h-4" />}
          </div>
          <div className="overflow-hidden">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-semibold text-zinc-200 m-0 leading-none truncate max-w-[110px]">
                {data.name}
              </h2>
              {/* Status Pill Badge (Checklist 3A) */}
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-semibold ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot} ${data.status !== 'Down' ? 'animate-pulse' : ''}`} />
                {data.status}
              </span>
            </div>
            <span className="text-[9px] text-zinc-500 uppercase font-semibold mt-1 block">
              {data.type} node
            </span>
          </div>
        </div>

        {/* Delete button */}
        <button
          onClick={() => deleteNode(selectedNode.id)}
          className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-all cursor-pointer"
          title="Delete Node"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs Container */}
      <Tabs.Root 
        value={activeTab} 
        onValueChange={(v) => setActiveTab(v as 'config' | 'runtime')}
        className="flex-1 flex flex-col overflow-hidden"
      >
        <Tabs.List className="flex border-b border-zinc-900 bg-zinc-950/20 px-4">
          <Tabs.Trigger
            value="config"
            className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${
              activeTab === 'config'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-300'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Config
            </span>
          </Tabs.Trigger>
          <Tabs.Trigger
            value="runtime"
            className={`flex-1 py-3 text-xs font-semibold border-b-2 text-center transition-all cursor-pointer ${
              activeTab === 'runtime'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-300'
            }`}
          >
            <span className="flex items-center justify-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              Runtime
            </span>
          </Tabs.Trigger>
        </Tabs.List>

        {/* Tab 1: Config Tab */}
        <Tabs.Content 
          value="config" 
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 focus:outline-none"
        >
          {/* Node Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Node Name</label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900/60 border border-zinc-850 rounded-lg text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-zinc-500"
            />
          </div>

          {/* Node Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Description</label>
            <textarea
              rows={3}
              value={(data.description as string) || ''}
              placeholder="Provide a functional overview of this dependency..."
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900/60 border border-zinc-850 rounded-lg text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-zinc-500 resize-none"
            />
          </div>

          {/* Provider Select */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Cloud Provider</label>
            <select
              value={data.provider}
              onChange={(e) => handleInputChange('provider', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900/60 border border-zinc-850 rounded-lg text-xs text-zinc-250 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="aws">Amazon Web Services (AWS)</option>
              <option value="gcp">Google Cloud Platform (GCP)</option>
            </select>
          </div>

          {/* Region Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              Deploy Region
            </label>
            <select
              value={data.region}
              onChange={(e) => handleInputChange('region', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900/60 border border-zinc-850 rounded-lg text-xs text-zinc-250 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="us-east-1">us-east-1 (N. Virginia)</option>
              <option value="us-west-2">us-west-2 (Oregon)</option>
              <option value="us-central1">us-central1 (Iowa)</option>
              <option value="eu-west-1">eu-west-1 (Ireland)</option>
              <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
            </select>
          </div>

          <div className="w-full h-px bg-zinc-900 my-1"></div>

          {/* CPU Slider & Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                CPU Limit
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="2.00"
                  value={data.cpu}
                  onChange={(e) => handleNumberInputChange('cpu', e.target.value, 0.01, 2.0)}
                  className="w-14 px-1.5 py-0.5 bg-zinc-900 border border-zinc-850 rounded text-center text-[10px] font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <span className="text-[9px] text-zinc-500">Cores</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-4"
              value={[data.cpu]}
              max={2}
              min={0.01}
              step={0.01}
              onValueChange={(val) => handleSliderChange('cpu', val)}
            >
              <Slider.Track className="bg-zinc-900 relative grow h-1 rounded-full">
                <Slider.Range className="absolute bg-indigo-500 h-full rounded-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-3 h-3 bg-white rounded-full shadow hover:bg-zinc-150 focus:outline-none cursor-grab active:cursor-grabbing" aria-label="CPU" />
            </Slider.Root>
          </div>

          {/* Memory Slider & Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                Memory Limit
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.05"
                  min="0.05"
                  max="16.00"
                  value={data.memory}
                  onChange={(e) => handleNumberInputChange('memory', e.target.value, 0.05, 16.0)}
                  className="w-14 px-1.5 py-0.5 bg-zinc-900 border border-zinc-850 rounded text-center text-[10px] font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <span className="text-[9px] text-zinc-500">GB</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-4"
              value={[data.memory]}
              max={16}
              min={0.05}
              step={0.05}
              onValueChange={(val) => handleSliderChange('memory', val)}
            >
              <Slider.Track className="bg-zinc-900 relative grow h-1 rounded-full">
                <Slider.Range className="absolute bg-indigo-500 h-full rounded-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-3 h-3 bg-white rounded-full shadow hover:bg-zinc-150 focus:outline-none cursor-grab active:cursor-grabbing" aria-label="Memory" />
            </Slider.Root>
          </div>

          {/* Disk Slider & Input */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-indigo-400" />
                Disk Storage
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="1"
                  min="1"
                  max="500"
                  value={data.disk}
                  onChange={(e) => handleNumberInputChange('disk', e.target.value, 1, 500)}
                  className="w-14 px-1.5 py-0.5 bg-zinc-900 border border-zinc-850 rounded text-center text-[10px] font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <span className="text-[9px] text-zinc-500">GB</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-4"
              value={[data.disk]}
              max={500}
              min={1}
              step={1}
              onValueChange={(val) => handleSliderChange('disk', val)}
            >
              <Slider.Track className="bg-zinc-900 relative grow h-1 rounded-full">
                <Slider.Range className="absolute bg-indigo-500 h-full rounded-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-3 h-3 bg-white rounded-full shadow hover:bg-zinc-150 focus:outline-none cursor-grab active:cursor-grabbing" aria-label="Disk" />
            </Slider.Root>
          </div>
        </Tabs.Content>

        {/* Tab 2: Runtime Tab */}
        <Tabs.Content 
          value="runtime" 
          className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 focus:outline-none"
        >
          {/* Status Dropdown */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Runtime Status</label>
            <select
              value={data.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              className="w-full px-3 py-2 bg-zinc-900/60 border border-zinc-850 rounded-lg text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="Healthy">Healthy</option>
              <option value="Degraded">Degraded</option>
              <option value="Down">Down</option>
            </select>
          </div>

          {/* Replicas Synced Slider & Numeric input (Checklist 3C) */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                Target Replicas (0-100)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={data.replicas || 1}
                  onChange={(e) => handleNumberInputChange('replicas', e.target.value, 1, 100)}
                  className="w-14 px-1.5 py-0.5 bg-zinc-900 border border-zinc-850 rounded text-center text-[10px] font-mono text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <span className="text-[9px] text-zinc-500">Pods</span>
              </div>
            </div>
            <Slider.Root
              className="relative flex items-center select-none touch-none w-full h-4"
              value={[data.replicas || 1]}
              max={100}
              min={1}
              step={1}
              onValueChange={(val) => handleSliderChange('replicas', val)}
            >
              <Slider.Track className="bg-zinc-900 relative grow h-1 rounded-full">
                <Slider.Range className="absolute bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-full" />
              </Slider.Track>
              <Slider.Thumb className="block w-3 h-3 bg-white rounded-full shadow hover:bg-zinc-150 focus:outline-none cursor-grab active:cursor-grabbing" aria-label="Replicas" />
            </Slider.Root>
          </div>

          <div className="w-full h-px bg-zinc-900 my-1"></div>

          {/* Telemetry Visualizations Section (Aesthetics Requirement) */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 block">Live Telemetry</span>
            
            {/* Latency & Network stats grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-zinc-900/60 border border-zinc-850 rounded-lg flex flex-col gap-1">
                <span className="text-[9px] text-zinc-500 uppercase font-semibold">API Latency</span>
                <span className={`text-base font-mono font-bold tracking-tight ${data.status === 'Down' ? 'text-zinc-650' : data.status === 'Degraded' ? 'text-rose-450' : 'text-indigo-400'}`}>
                  {latency === 0 ? '—' : `${latency} ms`}
                </span>
              </div>
              <div className="p-3 bg-zinc-900/60 border border-zinc-850 rounded-lg flex flex-col gap-1">
                <span className="text-[9px] text-zinc-500 uppercase font-semibold">Network In/Out</span>
                <span className={`text-base font-mono font-bold tracking-tight ${data.status === 'Down' ? 'text-zinc-650' : 'text-indigo-400'}`}>
                  {throughput === 0 ? '—' : `${throughput} MB/s`}
                </span>
              </div>
            </div>

            {/* Simulated Live CPU Load Bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                <span>CPU Core Load</span>
                <span className="font-semibold">{cpuUsage}%</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-900 border border-zinc-850/60 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    cpuUsage > 90 
                      ? 'bg-rose-500 animate-pulse' 
                      : cpuUsage > 75 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${cpuUsage}%` }}
                />
              </div>
            </div>

            {/* Simulated Live Memory Load Bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                <span>Memory Allocation</span>
                <span className="font-semibold">{memoryUsage}%</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-900 border border-zinc-850/60 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    memoryUsage > 80 
                      ? 'bg-rose-500' 
                      : memoryUsage > 60 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${memoryUsage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Cost Estimates panel */}
          <div className="mt-2 p-3 bg-indigo-950/20 border border-indigo-950/45 rounded-lg flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] text-zinc-450 leading-none">Hourly Cost</span>
                  <span className="text-zinc-550 text-[8px] leading-none mt-1">({data.replicas || 1}x Node replicas)</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-semibold text-emerald-400 font-mono">
                  ${data.cost ? data.cost.toFixed(3) : '0.000'}/hr
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-indigo-950/40">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-[10px] text-zinc-450">Estimated Monthly</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold text-emerald-500 font-mono">
                  ${data.cost ? (data.cost * 24 * 30).toFixed(2) : '0.00'}/mo
                </span>
              </div>
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
