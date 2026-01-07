import { useState } from 'react';
import { ML_ALGORITHMS } from '../../utils/algorithmConfig.js';
import { submitMLConfiguration } from '../../utils/mlApiClient.js';
import './Screen3Summary.css';

function Screen3Summary({ selectedNodes, targetField, selectedAlgorithms, allNodes, onBack, onSuccess }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [expandedAlgorithms, setExpandedAlgorithms] = useState(new Set());

  // Get feature nodes (all selected except target)
  const featureNodes = Array.from(selectedNodes).filter(name => name !== targetField);
  const targetNode = allNodes.find(n => n.name === targetField);

  // Get selected algorithms
  const selectedAlgos = Object.entries(selectedAlgorithms)
    .filter(([_, config]) => config.selected)
    .map(([key, config]) => ({
      key,
      ...ML_ALGORITHMS[key],
      params: config.params
    }));

  const toggleAlgorithm = (algoKey) => {
    const newExpanded = new Set(expandedAlgorithms);
    if (newExpanded.has(algoKey)) {
      newExpanded.delete(algoKey);
    } else {
      newExpanded.add(algoKey);
    }
    setExpandedAlgorithms(newExpanded);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await submitMLConfiguration(
        { selectedNodes, targetField, selectedAlgorithms },
        allNodes
      );
      onSuccess(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="screen3-container">
      <div className="screen3-header">
        <h3>Review Your Configuration</h3>
        <p>Please review your ML model configuration before submitting</p>
      </div>

      <div className="summary-content">
        {/* Features Section */}
        <div className="summary-section">
          <h4>
            <span className="section-icon">📊</span>
            Input Features ({featureNodes.length})
          </h4>
          <div className="features-list">
            {featureNodes.map(nodeName => {
              const node = allNodes.find(n => n.name === nodeName);
              return (
                <div key={nodeName} className="feature-item">
                  <span className="feature-name">{node.name}</span>
                  <span className="feature-alt">{node.alternativeName}</span>
                  <span className={`feature-type ${node.type}`}>{node.type}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Target Section */}
        <div className="summary-section target-section">
          <h4>
            <span className="section-icon">🎯</span>
            Target Field (Label)
          </h4>
          <div className="target-item">
            <span className="target-name">{targetNode.name}</span>
            <span className="target-alt">{targetNode.alternativeName}</span>
            <span className={`target-type ${targetNode.type}`}>{targetNode.type}</span>
          </div>
        </div>

        {/* Algorithms Section */}
        <div className="summary-section">
          <h4>
            <span className="section-icon">🤖</span>
            ML Algorithms ({selectedAlgos.length})
          </h4>
          <div className="algorithms-summary">
            {selectedAlgos.map(algo => (
              <div key={algo.key} className="algo-summary-item">
                <div className="algo-summary-header" onClick={() => toggleAlgorithm(algo.key)}>
                  <div>
                    <span className="algo-name">{algo.displayName}</span>
                    <span className="algo-library">{algo.library}</span>
                  </div>
                  <button className="toggle-btn">
                    {expandedAlgorithms.has(algo.key) ? '▼' : '▶'}
                  </button>
                </div>
                {expandedAlgorithms.has(algo.key) && (
                  <div className="algo-params">
                    {Object.entries(algo.params).map(([paramKey, paramValue]) => (
                      <div key={paramKey} className="param-row">
                        <span className="param-name">{paramKey}:</span>
                        <span className="param-value">
                          {paramValue === null ? 'null' : paramValue}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <strong>Submission Error:</strong> {error}
        </div>
      )}

      <div className="navigation-buttons">
        <button onClick={onBack} className="btn-secondary" disabled={isSubmitting}>
          ← Back
        </button>
        <button
          onClick={handleSubmit}
          className="btn-submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : '✓ Submit Configuration'}
        </button>
      </div>
    </div>
  );
}

export default Screen3Summary;
