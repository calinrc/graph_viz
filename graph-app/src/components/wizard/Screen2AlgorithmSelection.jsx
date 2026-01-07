import { useState } from 'react';
import { ML_ALGORITHMS } from '../../utils/algorithmConfig.js';
import './Screen2AlgorithmSelection.css';

function Screen2AlgorithmSelection({ selectedAlgorithms, onUpdate, onNext, onBack }) {
  const [expandedAlgorithms, setExpandedAlgorithms] = useState(new Set());

  // Toggle algorithm selection
  const handleAlgorithmToggle = (algoKey) => {
    const updated = {
      ...selectedAlgorithms,
      [algoKey]: {
        ...selectedAlgorithms[algoKey],
        selected: !selectedAlgorithms[algoKey].selected
      }
    };

    // Auto-expand when selected, collapse when deselected
    const newExpanded = new Set(expandedAlgorithms);
    if (updated[algoKey].selected) {
      newExpanded.add(algoKey);
    } else {
      newExpanded.delete(algoKey);
    }
    setExpandedAlgorithms(newExpanded);

    onUpdate({ selectedAlgorithms: updated });
  };

  // Update parameter value
  const handleParameterChange = (algoKey, paramKey, value) => {
    const updated = {
      ...selectedAlgorithms,
      [algoKey]: {
        ...selectedAlgorithms[algoKey],
        params: {
          ...selectedAlgorithms[algoKey].params,
          [paramKey]: value
        }
      }
    };
    onUpdate({ selectedAlgorithms: updated });
  };

  // Toggle parameter panel
  const toggleExpanded = (algoKey) => {
    const newExpanded = new Set(expandedAlgorithms);
    if (newExpanded.has(algoKey)) {
      newExpanded.delete(algoKey);
    } else {
      newExpanded.add(algoKey);
    }
    setExpandedAlgorithms(newExpanded);
  };

  // Validation
  const selectedCount = Object.values(selectedAlgorithms).filter(a => a.selected).length;
  const canProceed = selectedCount > 0;

  return (
    <div className="screen2-container">
      <div className="screen2-header">
        <h3>Select ML Algorithms</h3>
        <p>Choose one or more classification algorithms to configure</p>
        <div className="selection-count">
          {selectedCount} algorithm{selectedCount !== 1 ? 's' : ''} selected
        </div>
      </div>

      <div className="algorithms-list">
        {Object.entries(ML_ALGORITHMS).map(([algoKey, algo]) => {
          const isSelected = selectedAlgorithms[algoKey].selected;
          const isExpanded = expandedAlgorithms.has(algoKey);

          return (
            <div
              key={algoKey}
              className={`algorithm-card ${isSelected ? 'selected' : ''}`}
            >
              <div className="algorithm-header">
                <label className="algorithm-checkbox">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleAlgorithmToggle(algoKey)}
                  />
                  <div className="algorithm-info">
                    <h4>{algo.displayName}</h4>
                    <p className="algorithm-library">{algo.library}</p>
                    <p className="algorithm-description">{algo.description}</p>
                  </div>
                </label>
                {isSelected && (
                  <button
                    className="expand-button"
                    onClick={() => toggleExpanded(algoKey)}
                  >
                    {isExpanded ? '▼' : '▶'} Parameters
                  </button>
                )}
              </div>

              {isSelected && isExpanded && (
                <div className="parameters-panel">
                  <h5>Algorithm Parameters</h5>
                  <div className="parameters-grid">
                    {Object.entries(algo.parameters).map(([paramKey, paramConfig]) => (
                      <div key={paramKey} className="parameter-field">
                        <label className="parameter-label">
                          {paramConfig.label}
                        </label>
                        {paramConfig.type === 'number' ? (
                          <input
                            type="number"
                            min={paramConfig.min}
                            max={paramConfig.max}
                            step={paramConfig.step || 1}
                            value={selectedAlgorithms[algoKey].params[paramKey] ?? paramConfig.default}
                            onChange={(e) => {
                              const value = e.target.value === '' ? null : parseFloat(e.target.value);
                              handleParameterChange(algoKey, paramKey, value);
                            }}
                            className="parameter-input"
                          />
                        ) : paramConfig.type === 'select' ? (
                          <select
                            value={selectedAlgorithms[algoKey].params[paramKey] ?? paramConfig.default}
                            onChange={(e) => handleParameterChange(algoKey, paramKey, e.target.value)}
                            className="parameter-select"
                          >
                            {paramConfig.options.map(option => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : null}
                        <span className="parameter-default">
                          Default: {paramConfig.default === null ? 'null' : paramConfig.default}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="validation-info">
        {!canProceed && (
          <div className="validation-message">
            ⚠️ Select at least one algorithm to proceed
          </div>
        )}
        {canProceed && (
          <div className="validation-message success">
            ✓ Ready to proceed with {selectedCount} algorithm{selectedCount !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      <div className="navigation-buttons">
        <button onClick={onBack} className="btn-secondary">
          ← Back
        </button>
        <button onClick={onNext} disabled={!canProceed} className="btn-primary">
          Next: Review & Submit →
        </button>
      </div>
    </div>
  );
}

export default Screen2AlgorithmSelection;
