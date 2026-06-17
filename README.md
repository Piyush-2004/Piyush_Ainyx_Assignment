# App Dependency Graph Builder

🚀 **Live Demo**: [ainyx-phi.vercel.app](https://ainyx-phi.vercel.app)

An interactive, responsive single-page web application to visualize, mock, and adjust resource configuration profiles for a group of applications. Designed and optimized as a frontend intern take-home challenge.

---

## 🚀 Getting Started

Follow these steps to run the application locally on your system:

### 1. Prerequisites
Ensure you have **Node.js** (v18.x or higher recommended) and **npm** installed.

### 2. Installation
Navigate to the project root directory and install the necessary package dependencies:
```bash
npm install
```

### 3. Running Locally (Development Server)
Launch the development server. The Mock Service Worker (MSW) will initialize automatically in your browser console:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production
Bundle the application for production deployment (results output to the `dist/` directory):
```bash
npm run build
```

### 5. Running Code Quality Tools
Execute the quality assurance scripts configured for the repository:
```bash
# Run TypeScript compilation check
npm run typecheck

# Run ESLint validation
npm run lint

# Preview production build locally
npm run preview
```

---

## 🛠️ Key Architectural Decisions

1. **Mock Service Worker (MSW) Integration & Debounced Auto-Save**:
   - Instead of a mock wrapper returning delayed Promises, we deployed MSW to intercept native `fetch` requests at the network layer.
   - A debounced `useEffect` auto-save hook in the canvas tracks node positions and inspector properties, syncing them to the mock API server via a `PUT` endpoint. Query client caching is updated directly on success to prevent aggressive refetching loops, allowing changes to persist seamlessly when switching between applications.

2. **Zustand & ReactFlow Synced State**:
   - Global UI state (selected app, selected node, slide-over drawer toggle, and catalog open state) and active canvas elements are synchronized inside a Zustand store.
   - Deleting a node cleanly deletes all corresponding edges and updates the active selection in the details panel.

3. **High-Fidelity Layout Re-creation (Matching Screenshot)**:
   - **Floating App Catalog**: Positioned as a floating absolute container on the canvas, toggled by the dropdown app selector pill in the header.
   - **Left Navigation Rail**: Organizes technology brand icons (PostgreSQL, Redis, MongoDB, Docker/Kubernetes, AWS, ReactFlow branch) with the GitHub link at the top.
   - **Custom Canvas Nodes**: Restructured the visual card layout so raw metrics values sit directly above their respective tab buttons, and styled sliders with blue-green-red gradients and white thumbs.

4. **Dynamic Telemetry & Telemetry Dashboards**:
   - Designed a simulated telemetry interval inside the Node Inspector that fluctuates metrics (latency, CPU/RAM load, network throughput) dynamically. Latency and load spike when the status is "Degraded", and drop to zero when the node is marked "Down".

5. **Global Keyboard Shortcuts (Bonus)**:
   - Added event listeners for canvas shortcuts:
     - Pressing **`F`** fits the canvas view (`fitView`).
     - Pressing **`I`** toggles the visibility of the node inspector sidebar.

---

## ⚠️ Known Limitations & Future Improvements

1. **State Persistence Across Page Reloads**:
   - The mock database is stored in-memory inside the MSW service worker context. Reloading the browser page resets the graph nodes back to their default mock states.
   - *Future improvement*: Connect updates to `localStorage` inside MSW handlers to persist modifications across browser reloads.

2. **Automatic Node Positioning**:
   - Added nodes default to center canvas coordinates with randomized offsets.
   - *Future improvement*: Implement layout auto-centering algorithms (like d3-hierarchy or elkjs) to automatically align nodes.
