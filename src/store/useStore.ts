import { create } from 'zustand';
import {
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import type { NodeData } from '../mocks/handlers';

// Extend the ReactFlow Node type to use our custom NodeData
export type CustomNode = Node<NodeData>;

interface StoreState {
  selectedAppId: string;
  selectedNodeId: string | null;
  isMobilePanelOpen: boolean;
  isAppCatalogOpen: boolean;
  activeInspectorTab: 'config' | 'runtime';
  nodes: CustomNode[];
  edges: Edge[];
  
  // Actions
  setSelectedAppId: (appId: string) => void;
  setSelectedNodeId: (nodeId: string | null) => void;
  setIsMobilePanelOpen: (open: boolean) => void;
  setIsAppCatalogOpen: (open: boolean) => void;
  setActiveInspectorTab: (tab: 'config' | 'runtime') => void;
  toggleMobilePanel: () => void;
  toggleAppCatalog: () => void;
  
  // ReactFlow state actions
  setNodes: (nodes: CustomNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  onNodesChange: (changes: NodeChange<CustomNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  
  // Editor / Data syncing actions
  updateNodeData: (nodeId: string, data: Partial<NodeData>) => void;
  deleteNode: (nodeId: string) => void;
  addNode: (node: CustomNode) => void;
}

export const useStore = create<StoreState>((set) => ({
  selectedAppId: 'supertokens-golang', // Default initial app
  selectedNodeId: null,
  isMobilePanelOpen: false,
  isAppCatalogOpen: false,
  activeInspectorTab: 'config',
  nodes: [],
  edges: [],

  setSelectedAppId: (appId) => set({ 
    selectedAppId: appId, 
    selectedNodeId: null, // Clear node selection when app changes
    isMobilePanelOpen: false, // Close mobile panel
    isAppCatalogOpen: false // Close app catalog on select
  }),
  
  setSelectedNodeId: (nodeId) => set({ selectedNodeId: nodeId }),
  
  setIsMobilePanelOpen: (open) => set({ isMobilePanelOpen: open }),
  
  setIsAppCatalogOpen: (open) => set({ isAppCatalogOpen: open }),
  
  setActiveInspectorTab: (tab) => set({ activeInspectorTab: tab }),
  
  toggleMobilePanel: () => set((state) => ({ isMobilePanelOpen: !state.isMobilePanelOpen })),
  
  toggleAppCatalog: () => set((state) => ({ isAppCatalogOpen: !state.isAppCatalogOpen })),

  setNodes: (nodes) => set({ nodes }),
  
  setEdges: (edges) => set({ edges }),

  onNodesChange: (changes) => set((state) => ({
    nodes: applyNodeChanges(changes, state.nodes),
  })),

  onEdgesChange: (changes) => set((state) => ({
    edges: applyEdgeChanges(changes, state.edges),
  })),

  onConnect: (connection) => set((state) => ({
    edges: addEdge({ ...connection, animated: true }, state.edges),
  })),

  updateNodeData: (nodeId, updatedData) => set((state) => {
    const updatedNodes = state.nodes.map((node) => {
      if (node.id === nodeId) {
        // Compute dynamically modified cost when CPU, memory, disk, or replicas details are updated
        const currentData = { ...node.data, ...updatedData };
        
        // Base calculation formula for demo
        const cpuCost = currentData.cpu * 0.5; // $0.50 per CPU core per hour
        const memoryCost = (currentData.memory || 0) * 0.02; // $0.02 per GB per hour
        const diskCost = (currentData.disk || 0) * 0.0005; // $0.0005 per GB per hour
        const replicas = currentData.replicas || 1;
        const calculatedCost = parseFloat(((cpuCost + memoryCost + diskCost) * replicas).toFixed(4));
        
        return {
          ...node,
          data: {
            ...currentData,
            cost: calculatedCost,
          },
        };
      }
      return node;
    });

    return { nodes: updatedNodes };
  }),

  deleteNode: (nodeId) => set((state) => {
    const nextSelectedNodeId = state.selectedNodeId === nodeId ? null : state.selectedNodeId;
    return {
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: nextSelectedNodeId,
    };
  }),

  addNode: (newNode) => set((state) => ({
    nodes: [...state.nodes, newNode],
  })),
}));
