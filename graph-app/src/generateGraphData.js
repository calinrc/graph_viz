const generateGraphData = (numNodes = 100, connectivityFactor = 0.15) => {
  const nodes = [];
  const links = [];

  const colors = ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#ff6d00', '#46bdc6'];
  const groups = ['Core', 'Feature', 'Service', 'Utility', 'External', 'Data'];

  // Generate nodes
  for (let i = 0; i < numNodes; i++) {
    const groupIndex = Math.floor(i / (numNodes / groups.length));
    nodes.push({
      id: `node-${i}`,
      label: `Node ${i}`,
      group: groups[groupIndex] || groups[0],
      color: colors[groupIndex] || colors[0],
      value: Math.random() * 10 + 5
    });
  }

  // Generate links with clusters
  const maxLinks = Math.floor(numNodes * connectivityFactor);

  // Create some cluster connections (nodes tend to connect to nearby nodes)
  for (let i = 0; i < numNodes; i++) {
    const numConnections = Math.floor(Math.random() * 5) + 1;

    for (let j = 0; j < numConnections; j++) {
      // Prefer connecting to nearby nodes (creates clusters)
      const range = Math.floor(numNodes / groups.length);
      const minTarget = Math.max(0, i - range);
      const maxTarget = Math.min(numNodes - 1, i + range);
      const target = Math.floor(Math.random() * (maxTarget - minTarget + 1)) + minTarget;

      if (target !== i && !links.some(link =>
        (link.source === `node-${i}` && link.target === `node-${target}`) ||
        (link.source === `node-${target}` && link.target === `node-${i}`)
      )) {
        links.push({
          source: `node-${i}`,
          target: `node-${target}`,
          value: Math.random() * 5 + 1
        });
      }
    }
  }

  // Add some random long-distance connections
  const longDistanceLinks = Math.floor(numNodes * 0.1);
  for (let i = 0; i < longDistanceLinks; i++) {
    const source = Math.floor(Math.random() * numNodes);
    const target = Math.floor(Math.random() * numNodes);

    if (source !== target && !links.some(link =>
      (link.source === `node-${source}` && link.target === `node-${target}`) ||
      (link.source === `node-${target}` && link.target === `node-${source}`)
    )) {
      links.push({
        source: `node-${source}`,
        target: `node-${target}`,
        value: Math.random() * 3 + 1
      });
    }
  }

  return { nodes, links };
};

export default generateGraphData;
