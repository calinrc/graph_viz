export const submitMLConfiguration = async (wizardState, allNodes) => {
  // Build features array (all selected nodes except target)
  const features = Array.from(wizardState.selectedNodes)
    .filter(nodeName => nodeName !== wizardState.targetField)
    .map(nodeName => {
      const node = allNodes.find(n => n.name === nodeName);
      return {
        name: node.name,
        alternativeName: node.alternativeName,
        type: node.type
      };
    });

  // Build target object
  const target = (() => {
    const node = allNodes.find(n => n.name === wizardState.targetField);
    return {
      name: node.name,
      alternativeName: node.alternativeName,
      type: node.type
    };
  })();

  // Build algorithms array (only selected ones)
  const algorithms = Object.entries(wizardState.selectedAlgorithms)
    .filter(([_, config]) => config.selected)
    .map(([name, config]) => ({
      name,
      parameters: config.params
    }));

  const payload = { features, target, algorithms };

  const response = await fetch('http://localhost:3001/ml/configure', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let errorMessage = 'Failed to submit configuration';
    try {
      const error = await response.json();
      errorMessage = error.message || errorMessage;
    } catch {
      errorMessage = `HTTP ${response.status}: ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }

  return await response.json();
};
