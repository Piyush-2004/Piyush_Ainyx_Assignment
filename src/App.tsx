import { useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { useStore } from './store/useStore';
import LeftRail from './components/layout/LeftRail';
import Header from './components/layout/Header';
import FlowCanvas from './components/canvas/FlowCanvas';
import AppSelector from './components/inspector/AppSelector';
import NodeInspector from './components/inspector/NodeInspector';
import AddNodeDialog from './components/canvas/AddNodeDialog';
import { X } from 'lucide-react';

export default function App() {
  const [isAddNodeOpen, setIsAddNodeOpen] = useState(false);
  const selectedNodeId = useStore((s) => s.selectedNodeId);
  const isAppCatalogOpen = useStore((s) => s.isAppCatalogOpen);
  const isMobilePanelOpen = useStore((s) => s.isMobilePanelOpen);
  const setIsMobilePanelOpen = useStore((s) => s.setIsMobilePanelOpen);

  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen flex bg-zinc-950 overflow-hidden text-zinc-150">
        
        {/* 1. Static Left Navigation Rail (Hidden on small mobile viewports) */}
        <div className="hidden sm:flex h-full">
          <LeftRail />
        </div>

        {/* 2. Main content area */}
        <div className="flex-1 flex flex-col min-w-0 h-full">
          
          {/* Top Header Panel */}
          <Header />

          {/* Canvas & Sidebar layout */}
          <div className="flex-1 flex min-h-0 relative">
            
            {/* ReactFlow Interactive Canvas */}
            <FlowCanvas />

            {/* Floating App Catalog Selector Panel (Toggled via dropdown in Header) */}
            {isAppCatalogOpen && (
              <div className="absolute top-4 left-4 z-20">
                <AppSelector onAddNodeClick={() => setIsAddNodeOpen(true)} />
              </div>
            )}

            {/* 3. Desktop Side Panel (Visible on large screens when a node is selected) */}
            {selectedNodeId && (
              <aside className="hidden lg:flex w-80 border-l border-zinc-900 bg-zinc-950/70 p-4 flex-col gap-4 overflow-y-auto flex-shrink-0 z-20">
                <NodeInspector />
              </aside>
            )}

            {/* 4. Responsive Mobile / Tablet Drawer Overlay (Triggered by menu button) */}
            {/* Backdrop */}
            <div 
              className={`lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
                isMobilePanelOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
              onClick={() => setIsMobilePanelOpen(false)}
            />

            {/* Slide-over side panel drawer */}
            <div 
              className={`lg:hidden fixed top-0 right-0 bottom-0 w-80 max-w-[calc(100vw-3rem)] bg-zinc-950 border-l border-zinc-850 z-50 p-4 flex flex-col gap-4 shadow-2xl transition-transform duration-300 ease-in-out ${
                isMobilePanelOpen ? 'translate-x-0' : 'translate-x-full'
              }`}
            >
              {/* Close drawer button */}
              <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                <span className="text-xs font-semibold text-zinc-400">App Graph Inspector</span>
                <button 
                  onClick={() => setIsMobilePanelOpen(false)}
                  className="p-1 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sidebar Content (Selector or Inspector based on select context) */}
              <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-0.5 no-scrollbar">
                {selectedNodeId ? (
                  <NodeInspector />
                ) : (
                  <AppSelector onAddNodeClick={() => setIsAddNodeOpen(true)} />
                )}
              </div>
            </div>

          </div>
        </div>

        {/* 5. Add Node Modal Dialog */}
        <AddNodeDialog 
          isOpen={isAddNodeOpen} 
          onOpenChange={setIsAddNodeOpen} 
        />
        
      </div>
    </ReactFlowProvider>
  );
}
