import { useState } from 'react';
import { initializeAlgorithmState } from '../../utils/algorithmConfig.js';
import Screen1NodeSelection from './Screen1NodeSelection.jsx';
import Screen2AlgorithmSelection from './Screen2AlgorithmSelection.jsx';
import Screen3Summary from './Screen3Summary.jsx';
import SuccessScreen from './SuccessScreen.jsx';
import './MLWizard.css';

function MLWizard({ isOpen, onClose, allNodes }) {
  const [wizardState, setWizardState] = useState({
    currentStep: 1,
    selectedNodes: new Set(),
    targetField: null,
    selectedAlgorithms: initializeAlgorithmState(),
    isSubmitting: false,
    apiResponse: null,
    submitError: null
  });

  // Navigation handlers
  const handleNext = () => {
    setWizardState(prev => ({
      ...prev,
      currentStep: prev.currentStep + 1
    }));
  };

  const handleBack = () => {
    setWizardState(prev => ({
      ...prev,
      currentStep: prev.currentStep - 1
    }));
  };

  const handleReset = () => {
    setWizardState({
      currentStep: 1,
      selectedNodes: new Set(),
      targetField: null,
      selectedAlgorithms: initializeAlgorithmState(),
      isSubmitting: false,
      apiResponse: null,
      submitError: null
    });
  };

  // Update functions for child components
  const updateWizardState = (updates) => {
    setWizardState(prev => ({
      ...prev,
      ...updates
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="wizard-overlay" onClick={onClose}>
      <div className="wizard-container" onClick={(e) => e.stopPropagation()}>
        <div className="wizard-header">
          <h2>ML Model Configuration Wizard</h2>
          <button className="wizard-close" onClick={onClose}>&times;</button>
        </div>

        <div className="wizard-progress">
          <div className={`progress-step ${wizardState.currentStep >= 1 ? 'active' : ''}`}>
            1. Select Nodes
          </div>
          <div className={`progress-step ${wizardState.currentStep >= 2 ? 'active' : ''}`}>
            2. Choose Algorithms
          </div>
          <div className={`progress-step ${wizardState.currentStep >= 3 ? 'active' : ''}`}>
            3. Review & Submit
          </div>
        </div>

        <div className="wizard-content">
          {wizardState.currentStep === 1 && (
            <Screen1NodeSelection
              allNodes={allNodes}
              selectedNodes={wizardState.selectedNodes}
              targetField={wizardState.targetField}
              onUpdate={updateWizardState}
              onNext={handleNext}
              onClose={onClose}
            />
          )}

          {wizardState.currentStep === 2 && (
            <Screen2AlgorithmSelection
              selectedAlgorithms={wizardState.selectedAlgorithms}
              onUpdate={updateWizardState}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {wizardState.currentStep === 3 && (
            <Screen3Summary
              selectedNodes={wizardState.selectedNodes}
              targetField={wizardState.targetField}
              selectedAlgorithms={wizardState.selectedAlgorithms}
              allNodes={allNodes}
              onBack={handleBack}
              onSuccess={(apiResponse) => {
                updateWizardState({ currentStep: 'success', apiResponse });
              }}
            />
          )}

          {wizardState.currentStep === 'success' && (
            <SuccessScreen
              apiResponse={wizardState.apiResponse}
              onStartOver={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default MLWizard;
