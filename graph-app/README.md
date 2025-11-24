# Graph Visualizer

A React web application for visualizing and navigating graph structures with tens or hundreds of nodes and their dependencies.

## Features

- **Interactive Graph Visualization** - Force-directed layout with smooth animations
- **Navigation Controls** - Pan, zoom, click-to-center, and drag nodes
- **Directional Links** - Arrows showing parent → child dependencies
- **Dynamic Node Sizing** - Node size scales with the number of dependents
- **Color-Coded Nodes** - Visual distinction between Leaf, Stored, and Computed nodes
- **Custom Data Loading** - Upload JSON files, paste data, or load from API service
- **Sample Data Generator** - Test with automatically generated graphs (10-500 nodes)

## Node Data Structure

Each node must have the following properties:

```json
{
  "name": "string",              // Primary name of the node
  "alternativeName": "string",   // Alternative name for the node
  "dependencies": ["string"],    // Array of parent node names (unidirectional)
  "isLeaf": boolean,            // True if node is a leaf node
  "isStored": boolean,          // True if node is stored
  "type": "string"              // Data type: string, integer, floating_point, boolean, or complex
}
```

## Example Data

```json
[
  {
    "name": "RawDataA",
    "alternativeName": "DataSourceA",
    "dependencies": [],
    "isLeaf": true,
    "isStored": false,
    "type": "string"
  },
  {
    "name": "ProcessedDataB",
    "alternativeName": "TransformedB",
    "dependencies": ["RawDataA"],
    "isLeaf": false,
    "isStored": true,
    "type": "integer"
  },
  {
    "name": "AggregatedDataC",
    "alternativeName": "SummaryC",
    "dependencies": ["ProcessedDataB", "RawDataA"],
    "isLeaf": false,
    "isStored": false,
    "type": "floating_point"
  }
]
```

## Color Scheme

- **Red** (#ea4335) - Leaf nodes (nodes with no dependencies)
- **Green** (#34a853) - Stored nodes
- **Blue** (#4285f4) - Computed nodes (neither leaf nor stored)

## Usage

### Running the Application

```bash
npm install
npm run dev
```

Open http://localhost:5173/ in your browser.

### Loading Your Data

1. **Upload JSON File**: Click "Load Your Data" → "Upload JSON File"
2. **Paste JSON**: Click "Load Your Data" → paste JSON → "Load JSON"
3. **Load from API Service**: Click "Load from API Service" to fetch data from the backend service
4. **Sample Data**: Use the slider to generate sample graphs with 10-500 nodes

### Running with API Service

The application can fetch data from a separate backend service. To use this feature:

1. Start the backend service:
   ```bash
   cd ../graph-service
   npm install
   npm start
   ```
   The service will run on http://localhost:3001

2. Start the frontend application (if not already running):
   ```bash
   npm run dev
   ```

3. Click "Load from API Service" in the Controls panel

The API endpoint used is: `GET http://localhost:3001/nodes/info`

### Navigation Controls

- **Drag** - Pan around the graph
- **Scroll** - Zoom in/out
- **Click Node** - Center and zoom to node
- **Hover Node** - Highlight node and its connections
- **Drag Node** - Reposition individual nodes

## API

### convertToGraphData(userNodes)

Converts your node data format to the graph visualization format.

```javascript
import { convertToGraphData } from './utils/dataAdapter';

const myNodes = [
  {
    name: "NodeA",
    alternativeName: "AltA",
    dependencies: [],
    isLeaf: true,
    isStored: false
  },
  // ... more nodes
];

const graphData = convertToGraphData(myNodes);
// Returns: { nodes: [...], links: [...] }
```

### generateSampleUserData(numNodes)

Generates sample data for testing.

```javascript
import { generateSampleUserData } from './utils/dataAdapter';

const sampleNodes = generateSampleUserData(100);
// Returns array of 100 nodes with random dependencies
```

## Project Structure

```
src/
├── App.jsx                    # Main app component with controls
├── GraphVisualization.jsx     # Graph rendering component
├── DataLoader.jsx             # Data upload/input component
├── utils/
│   └── dataAdapter.js         # Data conversion utilities
└── index.css                  # Global styles
```

## Technologies

- **React** - UI framework
- **Vite** - Build tool
- **react-force-graph-2d** - Graph visualization library
- **D3.js** - (via react-force-graph) Force simulation

## Performance

The application can handle hundreds of nodes smoothly. Performance optimizations include:
- Canvas-based rendering (not DOM)
- Efficient force simulation with cooling
- Dynamic node sizing based on dependency count
- Selective rendering based on zoom level
- Memoized graph data generation

## License

MIT
