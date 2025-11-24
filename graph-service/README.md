# Graph Service API

Backend service that provides node information for the graph visualization application.

## Features

- RESTful API for node data
- CORS enabled for cross-origin requests
- Simple Express.js server

## Installation

```bash
npm install
```

## Running the Service

```bash
npm start
```

The service will start on `http://localhost:3001`

## API Endpoints

### GET /nodes/info

Returns an array of node objects with their dependencies and metadata.

**Response:**

```json
[
  {
    "name": "string",              // Primary name of the node
    "alternativeName": "string",   // Alternative name for the node
    "dependencies": ["string"],    // Array of parent node names
    "isRaw": boolean,             // True if node is a leaf node
    "isPersisted": boolean,       // True if node is persisted
    "type": "string"              // Data type: string, integer, floating_point, boolean, or complex
  }
]
```

**Example:**

```bash
curl http://localhost:3001/nodes/info
```

### GET /health

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "service": "graph-service"
}
```

## Configuration

- **Port:** Set via `PORT` environment variable (default: 3001)

## Integration with UI

The graph visualization UI can load data from this service by clicking the "Load from API Service" button in the Controls panel.

## Data Format

The service currently returns sample data. In a production environment, this would typically be:
- Fetched from a database
- Computed from a data pipeline
- Retrieved from another service

## CORS

CORS is enabled for all origins to allow the frontend application to access the API during development.
