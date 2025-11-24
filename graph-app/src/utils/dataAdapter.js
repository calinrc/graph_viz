/**
 * Converts user's node data format to graph visualization format
 *
 * Input format:
 * {
 *   name: string,
 *   alternativeName: string,
 *   dependencies: string[] - list of parent node names
 *   isLeaf: boolean - metadata specifying the node is a leaf
 *   isStored: boolean - metadata to separate color of stored and leaf nodes
 *   type: string - data type (string, integer, floating_point, boolean, complex)
 * }
 *
 * Output format for react-force-graph:
 * {
 *   nodes: [{ id, name, alternativeName, isLeaf, isStored, type, ... }],
 *   links: [{ source, target }]
 * }
 */
export const convertToGraphData = (userNodes) => {
  if (!Array.isArray(userNodes) || userNodes.length === 0) {
    return { nodes: [], links: [] };
  }

  // Create nodes with unique IDs based on name
  const nodes = userNodes.map(node => ({
    id: node.name,
    name: node.name,
    alternativeName: node.alternativeName,
    dependencies: node.dependencies || [],
    isLeaf: node.isLeaf || false,
    isStored: node.isStored || false,
    type: node.type || 'string'
  }));

  // Create directed links from dependencies (parent -> child)
  const links = [];
  userNodes.forEach(node => {
    if (node.dependencies && Array.isArray(node.dependencies)) {
      node.dependencies.forEach(parentName => {
        // Check if parent node exists
        const parentExists = userNodes.some(n => n.name === parentName);
        if (parentExists) {
          links.push({
            source: parentName,  // parent
            target: node.name    // child
          });
        }
      });
    }
  });

  return { nodes, links };
};

/**
 * Generates sample data in user's format for testing
 */
export const generateSampleUserData = (numNodes = 20) => {
  const nodes = [];
  const nodeNames = [];
  const types = ['string', 'integer', 'floating_point', 'boolean', 'complex'];

  // Generate node names
  for (let i = 0; i < numNodes; i++) {
    nodeNames.push(`Node_${i}`);
  }

  // Create nodes with dependencies
  for (let i = 0; i < numNodes; i++) {
    const dependencies = [];

    // Each node can depend on 0-3 previous nodes
    if (i > 0) {
      const numDeps = Math.floor(Math.random() * Math.min(4, i));
      const availableParents = nodeNames.slice(0, i);

      for (let j = 0; j < numDeps; j++) {
        const randomParent = availableParents[Math.floor(Math.random() * availableParents.length)];
        if (!dependencies.includes(randomParent)) {
          dependencies.push(randomParent);
        }
      }
    }

    const isLeaf = dependencies.length === 0;
    const isStored = Math.random() > 0.5; // Randomly assign stored status
    const randomType = types[Math.floor(Math.random() * types.length)];

    nodes.push({
      name: nodeNames[i],
      alternativeName: `Alt_${i}`,
      dependencies: dependencies,
      isLeaf: isLeaf,
      isStored: isStored,
      type: randomType
    });
  }

  return nodes;
};
