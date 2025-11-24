const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// Sample node data - this would typically come from a database
const nodesData = [
  {
    "name": "RawDataSource1",
    "alternativeName": "DataStream_A",
    "dependencies": [],
    "isLeaf": true,
    "isStored": false,
    "type": "string"
  },
  {
    "name": "RawDataSource2",
    "alternativeName": "DataStream_B",
    "dependencies": [],
    "isLeaf": true,
    "isStored": false,
    "type": "integer"
  },
  {
    "name": "RawDataSource3",
    "alternativeName": "DataStream_C",
    "dependencies": [],
    "isLeaf": true,
    "isStored": false,
    "type": "floating_point"
  },
  {
    "name": "CleanedData1",
    "alternativeName": "Cleansed_A",
    "dependencies": ["RawDataSource1"],
    "isLeaf": false,
    "isStored": true,
    "type": "string"
  },
  {
    "name": "CleanedData2",
    "alternativeName": "Cleansed_B",
    "dependencies": ["RawDataSource2"],
    "isLeaf": false,
    "isStored": true,
    "type": "integer"
  },
  {
    "name": "TransformedData1",
    "alternativeName": "Transform_AB",
    "dependencies": ["CleanedData1", "CleanedData2"],
    "isLeaf": false,
    "isStored": false,
    "type": "complex"
  },
  {
    "name": "TransformedData2",
    "alternativeName": "Transform_BC",
    "dependencies": ["CleanedData2", "RawDataSource3"],
    "isLeaf": false,
    "isStored": false,
    "type": "floating_point"
  },
  {
    "name": "AggregatedMetrics",
    "alternativeName": "Agg_Metrics",
    "dependencies": ["TransformedData1", "TransformedData2"],
    "isLeaf": false,
    "isStored": true,
    "type": "complex"
  },
  {
    "name": "DailyReport",
    "alternativeName": "Report_Daily",
    "dependencies": ["AggregatedMetrics"],
    "isLeaf": false,
    "isStored": false,
    "type": "string"
  },
  {
    "name": "WeeklyReport",
    "alternativeName": "Report_Weekly",
    "dependencies": ["AggregatedMetrics"],
    "isLeaf": false,
    "isStored": false,
    "type": "string"
  },
  {
    "name": "Dashboard",
    "alternativeName": "Live_Dashboard",
    "dependencies": ["DailyReport", "WeeklyReport", "TransformedData1"],
    "isLeaf": false,
    "isStored": false,
    "type": "boolean"
  }
];

// GET /nodes/info endpoint
app.get('/nodes/info', (req, res) => {
  try {
    res.json(nodesData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve nodes information' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'graph-service' });
});

app.listen(PORT, () => {
  console.log(`Graph service running on http://localhost:${PORT}`);
  console.log(`Nodes API available at http://localhost:${PORT}/nodes/info`);
});
