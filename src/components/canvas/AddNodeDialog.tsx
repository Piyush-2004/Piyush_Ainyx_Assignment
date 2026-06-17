import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useStore } from '../../store/useStore';
import { X, Plus, Cpu, Database } from 'lucide-react';
import type { CustomNode as StoreCustomNode } from '../../store/useStore';

interface AddNodeDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AddNodeDialog({ isOpen, onOpenChange }: AddNodeDialogProps) {
  const addNode = useStore((s) => s.addNode);

  const [name, setName] = useState('');
  const [type, setType] = useState<'service' | 'database'>('service');
  const [provider, setProvider] = useState<'aws' | 'gcp'>('aws');
  const [region, setRegion] = useState('us-east-1');
  const [status, setStatus] = useState<'Healthy' | 'Degraded' | 'Down'>('Healthy');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const nodeId = `${type}-${Math.random().toString(36).substring(2, 9)}`;

    // Set initial position at center canvas area
    const position = {
      x: 200 + Math.random() * 100,
      y: 150 + Math.random() * 100
    };

    // Calculate initial cost
    const initialCpu = type === 'service' ? 0.10 : 0.05;
    const initialMemory = type === 'service' ? 1.0 : 2.0;
    const initialDisk = type === 'service' ? 20 : 100;
    
    const cpuCost = initialCpu * 0.5;
    const memoryCost = initialMemory * 0.02;
    const diskCost = initialDisk * 0.0005;
    const calculatedCost = parseFloat((cpuCost + memoryCost + diskCost).toFixed(4));

    const newNode: StoreCustomNode = {
      id: nodeId,
      type: 'custom',
      position,
      data: {
        name: name.trim(),
        type,
        status,
        provider,
        cost: calculatedCost,
        cpu: initialCpu,
        memory: initialMemory,
        disk: initialDisk,
        region
      }
    };

    addNode(newNode);
    
    // Reset inputs
    setName('');
    setType('service');
    setProvider('aws');
    setRegion('us-east-1');
    setStatus('Healthy');

    onOpenChange(false);
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        {/* Overlay backdrop */}
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity" />

        {/* Dialog Content panel */}
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[400px] bg-zinc-950 border border-zinc-850 rounded-2xl shadow-2xl p-5 z-50 focus:outline-none glass-panel">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3.5 mb-4">
            <Dialog.Title className="text-sm font-semibold text-zinc-100 flex items-center gap-2 m-0">
              <Plus className="w-4 h-4 text-indigo-400" />
              Add Node
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                className="p-1 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 transition-all cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Name input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Node Name</label>
              <input
                type="text"
                required
                placeholder="e.g. redis-cache"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-zinc-500"
              />
            </div>

            {/* Type selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Node Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setType('service')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    type === 'service'
                      ? 'bg-indigo-950/45 border-indigo-500/50 text-indigo-400 shadow shadow-indigo-950/20'
                      : 'bg-zinc-900/30 border-zinc-850 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-900/60'
                  }`}
                >
                  <Cpu className="w-4 h-4" />
                  Service Node
                </button>
                <button
                  type="button"
                  onClick={() => setType('database')}
                  className={`flex items-center justify-center gap-2 py-2.5 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                    type === 'database'
                      ? 'bg-indigo-950/45 border-indigo-500/50 text-indigo-400 shadow shadow-indigo-950/20'
                      : 'bg-zinc-900/30 border-zinc-850 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-900/60'
                  }`}
                >
                  <Database className="w-4 h-4" />
                  Database Node
                </button>
              </div>
            </div>

            {/* Provider selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Cloud Provider</label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as 'aws' | 'gcp')}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-250 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="aws">Amazon Web Services (AWS)</option>
                <option value="gcp">Google Cloud Platform (GCP)</option>
              </select>
            </div>

            {/* Region selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Region</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-250 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="us-east-1">us-east-1 (N. Virginia)</option>
                <option value="us-west-2">us-west-2 (Oregon)</option>
                <option value="us-central1">us-central1 (Iowa)</option>
                <option value="eu-west-1">eu-west-1 (Ireland)</option>
                <option value="ap-southeast-1">ap-southeast-1 (Singapore)</option>
              </select>
            </div>

            {/* Status Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Healthy' | 'Degraded' | 'Down')}
                className="w-full px-3 py-2 bg-zinc-900 border border-zinc-850 rounded-lg text-xs text-zinc-250 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="Healthy">Healthy</option>
                <option value="Degraded">Degraded</option>
                <option value="Down">Down</option>
              </select>
            </div>

            {/* Submit Actions */}
            <div className="flex justify-end gap-2.5 mt-2 border-t border-zinc-900 pt-3.5">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-zinc-350 text-xs font-semibold cursor-pointer border border-zinc-850"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
              >
                Add Node
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
