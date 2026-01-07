import { useState, useMemo, useRef } from 'react'
import GraphVisualization from './GraphVisualization'
import DataLoader from './DataLoader'
import SearchBar from './SearchBar'
import AddNodeModal from './AddNodeModal'
import MLWizard from './components/wizard/MLWizard'
import { convertToGraphData, generateSampleUserData } from './utils/dataAdapter'
import './App.css'

function App() {
  const [numNodes, setNumNodes] = useState(50)
  const [graphKey, setGraphKey] = useState(0)
  const [customData, setCustomData] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isWizardOpen, setIsWizardOpen] = useState(false)
  const [isLoadingFromApi, setIsLoadingFromApi] = useState(false)
  const [apiError, setApiError] = useState(null)
  const graphRef = useRef()

  const userNodes = useMemo(() => {
    return customData || generateSampleUserData(numNodes);
  }, [numNodes, graphKey, customData]);

  const graphData = useMemo(() => {
    // Convert to graph visualization format
    return convertToGraphData(userNodes);
  }, [userNodes])

  const handleDataLoad = (data) => {
    setCustomData(data);
    setGraphKey(prev => prev + 1);
  };

  const useSampleData = () => {
    setCustomData(null);
    setGraphKey(prev => prev + 1);
  };

  const regenerateGraph = () => {
    setGraphKey(prev => prev + 1)
  }

  const handleNodeSelect = (node) => {
    if (graphRef.current) {
      graphRef.current.selectNode(node.id);
    }
  };

  const handleAddNode = (newNode) => {
    // Add the new node to custom data
    const updatedNodes = [...userNodes, newNode];
    setCustomData(updatedNodes);
    setGraphKey(prev => prev + 1);
  };

  const loadFromApi = async () => {
    setIsLoadingFromApi(true);
    setApiError(null);

    try {
      const response = await fetch('http://localhost:3001/nodes/info');

      if (!response.ok) {
        throw new Error(`API responded with status ${response.status}`);
      }

      const data = await response.json();
      setCustomData(data);
      setGraphKey(prev => prev + 1);
    } catch (error) {
      console.error('Error loading data from API:', error);
      setApiError(error.message);
    } finally {
      setIsLoadingFromApi(false);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0 }}>
      <div style={{
        position: 'absolute',
        top: 10,
        right: 10,
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '15px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
        minWidth: '200px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Controls</h3>

        {customData ? (
          <div style={{
            marginBottom: '15px',
            padding: '10px',
            background: '#e8f5e9',
            borderRadius: '4px',
            fontSize: '12px'
          }}>
            <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', color: '#34a853' }}>
              Using custom data ({customData.length} features)
            </p>
            <button
              onClick={useSampleData}
              style={{
                width: '100%',
                padding: '6px',
                fontSize: '11px',
                cursor: 'pointer',
                background: '#666',
                color: 'white',
                border: 'none',
                borderRadius: '4px'
              }}
            >
              Switch to Sample Data
            </button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ fontSize: '12px', display: 'block', marginBottom: '5px' }}>
                Number of features: {numNodes}
              </label>
              <input
                type="range"
                min="10"
                max="500"
                value={numNodes}
                onChange={(e) => setNumNodes(parseInt(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
            <button
              onClick={regenerateGraph}
              style={{
                width: '100%',
                padding: '8px',
                fontSize: '12px',
                cursor: 'pointer',
                background: '#4285f4',
                color: 'white',
                border: 'none',
                borderRadius: '4px'
              }}
            >
              Regenerate Graph
            </button>
          </>
        )}

        <DataLoader onDataLoad={handleDataLoad} />

        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #ddd' }}>
          <button
            onClick={loadFromApi}
            disabled={isLoadingFromApi}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '12px',
              cursor: isLoadingFromApi ? 'not-allowed' : 'pointer',
              background: isLoadingFromApi ? '#ccc' : '#34a853',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              marginBottom: '5px'
            }}
          >
            {isLoadingFromApi ? 'Loading...' : 'Load from API Service'}
          </button>
          {apiError && (
            <div style={{
              padding: '8px',
              background: '#ffebee',
              color: '#c62828',
              fontSize: '11px',
              borderRadius: '4px',
              marginTop: '5px'
            }}>
              Error: {apiError}
            </div>
          )}
          <div style={{
            fontSize: '10px',
            color: '#666',
            marginTop: '5px',
            textAlign: 'center'
          }}>
            GET /nodes/info
          </div>
        </div>

        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #ddd' }}>
          <button
            onClick={() => setIsWizardOpen(true)}
            style={{
              width: '100%',
              padding: '8px',
              fontSize: '12px',
              cursor: 'pointer',
              background: '#fbbc04',
              color: '#333',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold'
            }}
          >
            Configure ML Models
          </button>
        </div>
      </div>

      <SearchBar nodes={graphData.nodes} onNodeSelect={handleNodeSelect} />

      {/* Floating Add Feature Button */}
      <button
        onClick={() => setIsAddModalOpen(true)}
        style={{
          position: 'fixed',
          bottom: '30px',
          right: '30px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: '#4285f4',
          color: 'white',
          border: 'none',
          fontSize: '32px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(66, 133, 244, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1500,
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => {
          e.target.style.transform = 'scale(1.1)';
          e.target.style.boxShadow = '0 6px 16px rgba(66, 133, 244, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'scale(1)';
          e.target.style.boxShadow = '0 4px 12px rgba(66, 133, 244, 0.4)';
        }}
        title="Add New Feature"
      >
        +
      </button>

      <AddNodeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddNode}
        existingNodes={userNodes}
      />

      <MLWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        allNodes={userNodes}
      />

      <GraphVisualization ref={graphRef} key={graphKey} data={graphData} />
    </div>
  )
}

export default App
