import { http, HttpResponse } from 'msw';

export interface AppInfo {
  id: string;
  name: string;
  description: string;
  status: 'Success' | 'Error' | 'Warning';
  provider: 'aws' | 'gcp';
}

export interface NodeData extends Record<string, unknown> {
  name: string;
  type: 'service' | 'database';
  status: 'Healthy' | 'Degraded' | 'Down';
  provider: 'aws' | 'gcp';
  cost: number;
  cpu: number; // in cores, e.g. 0.02
  memory: number; // in GB, e.g. 0.05
  disk: number; // in GB, e.g. 10
  region: string; // Region name
  replicas?: number; // Replicas count for autoscaling limits (0-100)
}

export interface FlowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: NodeData;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
}

export interface AppGraph {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

// In-memory mock database that persists updates during the session
const apps: AppInfo[] = [
  {
    id: 'supertokens-golang',
    name: 'supertokens-golang',
    description: 'Golang authorization, authentication, and user session service.',
    status: 'Success',
    provider: 'aws',
  },
  {
    id: 'supertokens-java',
    name: 'supertokens-java',
    description: 'Java Spring Boot identity service linked with heavy MongoDB clusters.',
    status: 'Error',
    provider: 'gcp',
  },
  {
    id: 'supertokens-python',
    name: 'supertokens-python',
    description: 'Python FastAPI oauth gateway with Redis transient session cache.',
    status: 'Warning',
    provider: 'aws',
  },
  {
    id: 'supertokens-ruby',
    name: 'supertokens-ruby',
    description: 'Rails monolithic core API application backend.',
    status: 'Success',
    provider: 'aws',
  },
];

const graphs: Record<string, AppGraph> = {
  'supertokens-golang': {
    nodes: [
      {
        id: 'auth-api',
        type: 'custom',
        position: { x: 300, y: 100 },
        data: {
          name: 'auth-api',
          type: 'service',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.05,
          cpu: 0.05,
          memory: 0.5,
          disk: 15,
          region: 'us-east-1',
        },
      },
      {
        id: 'redis-session',
        type: 'custom',
        position: { x: 100, y: 300 },
        data: {
          name: 'Redis',
          type: 'database',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.03,
          cpu: 0.02,
          memory: 0.05,
          disk: 10.0,
          region: 'us-east-1',
        },
      },
      {
        id: 'postgres-user',
        type: 'custom',
        position: { x: 500, y: 250 },
        data: {
          name: 'Postgres',
          type: 'database',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.03,
          cpu: 0.02,
          memory: 0.05,
          disk: 10.0,
          region: 'us-east-1',
        },
      },
    ],
    edges: [
      { id: 'e-auth-redis', source: 'auth-api', target: 'redis-session', animated: true },
      { id: 'e-auth-postgres', source: 'auth-api', target: 'postgres-user', animated: true },
    ],
  },
  'supertokens-java': {
    nodes: [
      {
        id: 'java-core',
        type: 'custom',
        position: { x: 250, y: 80 },
        data: {
          name: 'java-core',
          type: 'service',
          status: 'Degraded',
          provider: 'gcp',
          cost: 0.08,
          cpu: 0.20,
          memory: 2.0,
          disk: 50,
          region: 'us-central1',
        },
      },
      {
        id: 'mongodb-cluster',
        type: 'custom',
        position: { x: 250, y: 320 },
        data: {
          name: 'Mongodb',
          type: 'database',
          status: 'Down',
          provider: 'gcp',
          cost: 0.03,
          cpu: 0.40,
          memory: 8.0,
          disk: 200,
          region: 'us-central1',
        },
      },
    ],
    edges: [
      { id: 'e-java-mongo', source: 'java-core', target: 'mongodb-cluster', animated: true },
    ],
  },
  'supertokens-python': {
    nodes: [
      {
        id: 'fastapi-app',
        type: 'custom',
        position: { x: 300, y: 80 },
        data: {
          name: 'fastapi-app',
          type: 'service',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.04,
          cpu: 0.05,
          memory: 0.25,
          disk: 15,
          region: 'us-west-2',
        },
      },
      {
        id: 'redis-cache',
        type: 'custom',
        position: { x: 100, y: 280 },
        data: {
          name: 'Redis',
          type: 'database',
          status: 'Degraded',
          provider: 'aws',
          cost: 0.03,
          cpu: 0.02,
          memory: 0.5,
          disk: 5.0,
          region: 'us-west-2',
        },
      },
      {
        id: 'mysql-main',
        type: 'custom',
        position: { x: 500, y: 280 },
        data: {
          name: 'mysql-main',
          type: 'database',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.06,
          cpu: 0.10,
          memory: 2.0,
          disk: 50.0,
          region: 'us-west-2',
        },
      },
    ],
    edges: [
      { id: 'e-py-redis', source: 'fastapi-app', target: 'redis-cache', animated: true },
      { id: 'e-py-mysql', source: 'fastapi-app', target: 'mysql-main', animated: true },
    ],
  },
  'supertokens-ruby': {
    nodes: [
      {
        id: 'rails-api',
        type: 'custom',
        position: { x: 300, y: 100 },
        data: {
          name: 'rails-api',
          type: 'service',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.07,
          cpu: 0.12,
          memory: 1.5,
          disk: 30,
          region: 'eu-west-1',
        },
      },
      {
        id: 'postgres-db',
        type: 'custom',
        position: { x: 300, y: 300 },
        data: {
          name: 'Postgres',
          type: 'database',
          status: 'Healthy',
          provider: 'aws',
          cost: 0.03,
          cpu: 0.25,
          memory: 4.0,
          disk: 120.0,
          region: 'eu-west-1',
        },
      },
    ],
    edges: [
      { id: 'e-rails-pg', source: 'rails-api', target: 'postgres-db', animated: true },
    ],
  },
};

// Global error simulator flag (can be toggled by a HTTP request)
let simulateError = false;

export const handlers = [
  // Fetch list of apps
  http.get('/api/apps', () => {
    if (simulateError) {
      return new HttpResponse(null, { status: 500, statusText: 'Simulated API Server Error' });
    }
    return HttpResponse.json(apps);
  }),

  // Fetch graph for a single app
  http.get('/api/apps/:appId/graph', ({ params }) => {
    if (simulateError) {
      return new HttpResponse(null, { status: 500, statusText: 'Simulated API Server Error' });
    }

    const { appId } = params;
    const graph = graphs[appId as string];

    if (!graph) {
      return new HttpResponse(null, { status: 404, statusText: 'Application not found' });
    }

    return HttpResponse.json(graph);
  }),

  // Update node coordinates or properties back to in-memory MSW database
  http.put('/api/apps/:appId/graph', async ({ params, request }) => {
    const { appId } = params;
    const body = await request.json() as AppGraph;

    if (!graphs[appId as string]) {
      return new HttpResponse(null, { status: 404, statusText: 'Application not found' });
    }

    graphs[appId as string] = body;
    return HttpResponse.json({ success: true });
  }),

  // Toggle API Simulator Error State
  http.post('/api/simulator/error', async ({ request }) => {
    const body = await request.json() as { error: boolean };
    simulateError = body.error;
    return HttpResponse.json({ success: true, simulateError });
  }),

  http.get('/api/simulator/error', () => {
    return HttpResponse.json({ simulateError });
  }),
];
