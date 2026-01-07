import { useState, useRef } from 'react';
import GraphVisualization from '../../GraphVisualization';
import { convertToGraphData } from '../../utils/dataAdapter';
import './Screen1NodeSelection.css';

function Screen1NodeSelection({ allNodes, selectedNodes, targetField, onUpdate, onNext, onClose }) {
  const [searchTerm, setSearchTerm] = useState('');
  const graphRef = useRef();

  // Convert allNodes to graph data for visualization
  const graphData = convertToGraphData(allNodes);

  // Handle node click on graph
  const handleNodeClick = (node) => {
    const nodeName = node.name;
    const newSelectedNodes = new Set(selectedNodes);

    if (newSelectedNodes.has(nodeName)) {
      newSelectedNodes.delete(nodeName);
      // If we're deselecting the target, clear it
      if (targetField === nodeName) {
        onUpdate({ selectedNodes: newSelectedNodes, targetField: null });
        return;
      }
    } else {
      newSelectedNodes.add(nodeName);
    }

    onUpdate({ selectedNodes: newSelectedNodes });
  };

  // Handle checkbox change
  const handleCheckboxChange = (nodeName) => {
    const newSelectedNodes = new Set(selectedNodes);

    if (newSelectedNodes.has(nodeName)) {
      newSelectedNodes.delete(nodeName);
      // If we're deselecting the target, clear it
      if (targetField === nodeName) {
        onUpdate({ selectedNodes: newSelectedNodes, targetField: null });
        return;
      }
    } else {
      newSelectedNodes.add(nodeName);
    }

    onUpdate({ selectedNodes: newSelectedNodes });
  };

  // Handle target radio change
  const handleTargetChange = (nodeName) => {
    // Make sure the target is also in selected nodes
    const newSelectedNodes = new Set(selectedNodes);
    newSelectedNodes.add(nodeName);
    onUpdate({ selectedNodes: newSelectedNodes, targetField: nodeName });
  };

  // Select all / clear all
  const handleSelectAll = () => {
    const allNodeNames = new Set(allNodes.map(n => n.name));
    onUpdate({ selectedNodes: allNodeNames });
  };

  const handleClearAll = () => {
    onUpdate({ selectedNodes: new Set(), targetField: null });
  };

  // Filter nodes based on search
  const filteredNodes = allNodes.filter(node =>
    node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    node.alternativeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Validation
  const canProceed = selectedNodes.size >= 2 && targetField !== null && selectedNodes.has(targetField);
  const featureCount = targetField ? selectedNodes.size - 1 : selectedNodes.size;

  return (
    <div className="screen1-container">
      <div className="screen1-left">
        <div className="graph-section-header">
          <h3>Graph Visualization</h3>
          <p>Click nodes on the graph to select them</p>
        </div>
        <div className="graph-container">
          <GraphVisualization
            ref={graphRef}
            data={graphData}
            selectionMode={true}
            selectedNodes={selectedNodes}
            targetNode={targetField}
            onNodeClick={handleNodeClick}
          />
        </div>
      </div>

      <div className="screen1-right">
        <div className="selection-panel">
          <div className="panel-header">
            <h3>Node Selection</h3>
            <div className="selection-summary">
              <span className="count-badge">{selectedNodes.size} selected</span>
              {targetField && <span className="target-badge">Target: {targetField}</span>}
            </div>
          </div>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="action-buttons">
            <button onClick={handleSelectAll} className="btn-secondary">
              Select All ({allNodes.length})
            </button>
            <button onClick={handleClearAll} className="btn-secondary">
              Clear All
            </button>
          </div>

          <div className="nodes-list">
            {filteredNodes.length === 0 ? (
              <div className="empty-state">No nodes found</div>
            ) : (
              filteredNodes.map(node => (
                <div
                  key={node.name}
                  className={`node-item ${selectedNodes.has(node.name) ? 'selected' : ''} ${targetField === node.name ? 'target' : ''}`}
                >
                  <label className="node-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedNodes.has(node.name)}
                      onChange={() => handleCheckboxChange(node.name)}
                    />
                    <div className="node-info">
                      <span className="node-name">{node.name}</span>
                      <span className="node-alt">{node.alternativeName}</span>
                      <span className={`node-type-badge ${node.type}`}>{node.type}</span>
                    </div>
                  </label>
                  <input
                    type="radio"
                    name="targetField"
                    checked={targetField === node.name}
                    onChange={() => handleTargetChange(node.name)}
                    title="Set as target field"
                    className="target-radio"
                  />
                </div>
              ))
            )}
          </div>

          <div className="validation-info">
            {!canProceed && (
              <div className="validation-message">
                {selectedNodes.size === 0 && '⚠️ Select at least 2 nodes (1 target + 1 feature)'}
                {selectedNodes.size === 1 && '⚠️ Select at least one more node'}
                {selectedNodes.size >= 2 && !targetField && '⚠️ Select a target field (radio button)'}
              </div>
            )}
            {canProceed && (
              <div className="validation-message success">
                ✓ Ready to proceed with {featureCount} feature{featureCount !== 1 ? 's' : ''} and 1 target
              </div>
            )}
          </div>

          <div className="navigation-buttons">
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button onClick={onNext} disabled={!canProceed} className="btn-primary">
              Next: Choose Algorithms →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Screen1NodeSelection;
