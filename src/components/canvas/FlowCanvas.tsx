import { useEffect, useMemo } from 'react';
import { 
  ReactFlow, 
  Background, 
  BackgroundVariant, 
  Controls,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useStore } from '../../store/useStore';
import { useAppGraphQuery, useUpdateGraphMutation } from '../../services/api';
import CustomNode from './CustomNode';
import { XCircle, Loader2, RefreshCw } from 'lucide-react';

export default function FlowCanvas() {
  const selectedAppId = useStore((s) => s.selectedAppId);
  const setSelectedNodeId = useStore((s) => s.setSelectedNodeId);
  const selectedNodeId = useStore((s) => s.selectedNodeId);
  const deleteNode = useStore((s) => s.deleteNode);
  
  const nodes = useStore((s) => s.nodes);
  const edges = useStore((s) => s.edges);
  const setNodes = useStore((s) => s.setNodes);
  const setEdges = useStore((s) => s.setEdges);
  const onNodesChange = useStore((s) => s.onNodesChange);
  const onEdgesChange = useStore((s) => s.onEdgesChange);
  const onConnect = useStore((s) => s.onConnect);

  const { fitView } = useReactFlow();

  // Fetch dependency graph from TanStack Query
  const { data: graphData, isLoading, error, refetch } = useAppGraphQuery(selectedAppId);
  
  const { mutate: updateGraph } = useUpdateGraphMutation(selectedAppId);

  // Debounced auto-save logic
  useEffect(() => {
    if (nodes.length === 0) return;

    const debounceTimer = setTimeout(() => {
      const graphPayload = {
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.type || 'custom',
          position: n.position,
          data: n.data,
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          animated: e.animated,
        })),
      };
      
      updateGraph(graphPayload);
    }, 1000);

    return () => clearTimeout(debounceTimer);
  }, [nodes, edges, selectedAppId, updateGraph]);

  // Listen for global keyboard shortcuts (F to fit view, I to toggle inspector selection)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (
        activeElement &&
        (activeElement.tagName === 'INPUT' ||
         activeElement.tagName === 'TEXTAREA' ||
         activeElement.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        fitView({ padding: 0.15, duration: 400 });
      }

      if (e.key.toLowerCase() === 'i') {
        e.preventDefault();
        if (selectedNodeId) {
          setSelectedNodeId(null);
        } else if (nodes.length > 0) {
          setSelectedNodeId(nodes[0].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fitView, selectedNodeId, setSelectedNodeId, nodes]);

  // Sync React Query data to Zustand store
  useEffect(() => {
    if (graphData) {
      // Map initial mock data to ReactFlow nodes
      const customNodes = graphData.nodes.map((node) => ({
        ...node,
        type: 'custom', // enforce our CustomNode style
      }));
      setNodes(customNodes);
      setEdges(graphData.edges);

      // Perform fitView after a tiny delay so the DOM has time to render
      setTimeout(() => {
        fitView({ padding: 0.15, duration: 400 });
      }, 50);
    }
  }, [graphData, setNodes, setEdges, fitView]);

  // Node types registration
  const nodeTypes = useMemo(() => ({
    custom: CustomNode,
  }), []);

  // Display loading indicator
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 dotted-bg relative">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <span className="text-xs text-zinc-400 font-medium">Resolving graph dependencies...</span>
        </div>
      </div>
    );
  }

  // Display error card
  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-zinc-950 dotted-bg p-8">
        <div className="max-w-md p-6 border border-rose-950/40 rounded-2xl bg-zinc-950/80 glass-panel shadow-2xl flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-rose-950/30 text-rose-400 flex items-center justify-center mb-4 border border-rose-500/25">
            <XCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-200">Dependency Fetch Failed</h3>
          <p className="text-xs text-zinc-500 mt-2 mb-6 leading-relaxed">
            A simulated 500 API Gateway failure has occurred. Switch off the "Simulate API Error" toggle in the header or retry to resolve.
          </p>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md shadow-rose-600/25 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Query
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-zinc-950 relative h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        onNodesDelete={(deletedNodes) => {
          deletedNodes.forEach((node) => {
            deleteNode(node.id);
          });
        }}
        deleteKeyCode={['Backspace', 'Delete']}
        fitView
      >
        {/* Dotted canvas background grid */}
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={20} 
          size={1.5} 
          color="rgba(139, 92, 246, 0.08)" 
        />
        
        {/* Minimal canvas controls panel */}
        <Controls 
          showInteractive={false} 
          className="!bg-zinc-900 !border-zinc-800 !shadow-lg !rounded-lg overflow-hidden [&_button]:!bg-zinc-900 [&_button]:!border-zinc-800 [&_button_svg]:!fill-zinc-400"
        />
      </ReactFlow>
    </div>
  );
}
