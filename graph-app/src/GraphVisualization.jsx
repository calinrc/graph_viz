import { useRef, useCallback, useState, forwardRef, useImperativeHandle } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

// Color scheme for different node types
const NODE_COLORS = {
  leaf: '#ea4335',          // Red for leaf nodes
  stored: '#34a853',        // Green for stored nodes
  computed: '#4285f4'       // Blue for computed nodes (neither leaf nor stored)
};

const GraphVisualization = forwardRef(({
  data,
  selectionMode = false,
  selectedNodes = new Set(),
  targetNode = null,
  onNodeClick: onNodeClickProp = null
}, ref) => {
  const fgRef = useRef();
  const [highlightNodes, setHighlightNodes] = useState(new Set());
  const [highlightLinks, setHighlightLinks] = useState(new Set());
  const [hoverNode, setHoverNode] = useState(null);

  // Helper function to get node color
  const getNodeColor = (node) => {
    if (node.isLeaf) return NODE_COLORS.leaf;
    if (node.isStored) return NODE_COLORS.stored;
    return NODE_COLORS.computed;
  };

  // Calculate how many nodes depend on each node (dependent count)
  const getDependentCount = useCallback((nodeId) => {
    let count = 0;
    data.links.forEach(link => {
      const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
      if (sourceId === nodeId) {
        count++;
      }
    });
    return count;
  }, [data.links]);

  // Calculate node radius based on dependent count
  const getNodeRadius = useCallback((node) => {
    const dependentCount = getDependentCount(node.id);
    const baseRadius = 5;
    const maxRadius = 15;
    // Scale radius: base size + extra size based on dependents
    const radius = Math.min(baseRadius + (dependentCount * 1.5), maxRadius);
    return radius;
  }, [getDependentCount]);

  const handleNodeHover = useCallback((node) => {
    setHighlightNodes(new Set());
    setHighlightLinks(new Set());

    if (node) {
      const neighbors = new Set();
      const links = new Set();

      data.links.forEach(link => {
        if (link.source.id === node.id || link.source === node.id) {
          neighbors.add(link.target.id || link.target);
          links.add(link);
        }
        if (link.target.id === node.id || link.target === node.id) {
          neighbors.add(link.source.id || link.source);
          links.add(link);
        }
      });

      neighbors.add(node.id);
      setHighlightNodes(neighbors);
      setHighlightLinks(links);
      setHoverNode(node);
    } else {
      setHoverNode(null);
    }
  }, [data]);

  const handleNodeClick = useCallback((node) => {
    // In selection mode, call the custom callback
    if (selectionMode && onNodeClickProp) {
      onNodeClickProp(node);
    } else {
      // Default behavior: center and zoom
      if (fgRef.current) {
        fgRef.current.centerAt(node.x, node.y, 1000);
        fgRef.current.zoom(3, 1000);
      }
    }
  }, [selectionMode, onNodeClickProp]);

  const paintNode = useCallback((node, ctx, globalScale) => {
    const fontSize = 12 / globalScale;
    ctx.font = `${fontSize}px Sans-Serif`;

    const isHighlighted = highlightNodes.size === 0 || highlightNodes.has(node.id);
    const baseColor = getNodeColor(node);
    const nodeColor = isHighlighted ? baseColor : '#cccccc';

    // Get dynamic node radius based on dependent count
    const nodeRadius = getNodeRadius(node);

    // Check selection state
    const isSelected = selectionMode && selectedNodes.has(node.name);
    const isTarget = selectionMode && targetNode === node.name;

    // Draw node circle
    ctx.fillStyle = nodeColor;
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius, 0, 2 * Math.PI, false);
    ctx.fill();

    // Add border for highlighted nodes or selection state
    if (isTarget) {
      // Gold border for target node
      ctx.strokeStyle = '#fbbc04';
      ctx.lineWidth = 3 / globalScale;
      ctx.stroke();

      // Draw "T" badge
      ctx.fillStyle = '#fbbc04';
      ctx.font = `bold ${fontSize * 1.2}px Sans-Serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('T', node.x, node.y);
    } else if (isSelected) {
      // Blue border for selected nodes
      ctx.strokeStyle = '#4285f4';
      ctx.lineWidth = 2.5 / globalScale;
      ctx.stroke();

      // Draw checkmark
      ctx.strokeStyle = '#4285f4';
      ctx.lineWidth = 1.5 / globalScale;
      ctx.beginPath();
      ctx.moveTo(node.x - nodeRadius/3, node.y);
      ctx.lineTo(node.x - nodeRadius/6, node.y + nodeRadius/3);
      ctx.lineTo(node.x + nodeRadius/3, node.y - nodeRadius/3);
      ctx.stroke();
    } else if (isHighlighted) {
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.5 / globalScale;
      ctx.stroke();
    }

    // Display name when zoomed in
    if (isHighlighted && globalScale >= 1) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#333';
      const textOffsetY = nodeRadius + 5;
      ctx.fillText(node.name, node.x, node.y + textOffsetY);

      // Display alternativeName if available and different from name
      if (node.alternativeName && node.alternativeName !== node.name && globalScale >= 1.5) {
        ctx.fillStyle = '#666';
        ctx.font = `${fontSize * 0.8}px Sans-Serif`;
        ctx.fillText(`(${node.alternativeName})`, node.x, node.y + textOffsetY + 10);
      }
    }
  }, [highlightNodes, getNodeRadius, selectionMode, selectedNodes, targetNode]);

  const paintLink = useCallback((link, ctx, globalScale) => {
    const isHighlighted = highlightLinks.size === 0 || highlightLinks.has(link);
    const color = isHighlighted ? '#666' : '#ccc';
    const lineWidth = isHighlighted ? 2.5 : 1.5;
    const alpha = isHighlighted ? 0.9 : 0.5;

    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.globalAlpha = alpha;

    ctx.beginPath();
    ctx.moveTo(link.source.x, link.source.y);
    ctx.lineTo(link.target.x, link.target.y);
    ctx.stroke();

    // Draw arrowhead pointing to target (child) - always visible
    const arrowSize = 10 / globalScale;
    const dx = link.target.x - link.source.x;
    const dy = link.target.y - link.source.y;
    const angle = Math.atan2(dy, dx);

    // Position arrow near the target node using its dynamic radius
    const targetNode = typeof link.target === 'object' ? link.target : data.nodes.find(n => n.id === link.target);
    const nodeRadius = targetNode ? getNodeRadius(targetNode) : 5;
    const arrowDistance = nodeRadius + 3;
    const arrowX = link.target.x - Math.cos(angle) * arrowDistance;
    const arrowY = link.target.y - Math.sin(angle) * arrowDistance;

    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(arrowX, arrowY);
    ctx.lineTo(
      arrowX - arrowSize * Math.cos(angle - Math.PI / 6),
      arrowY - arrowSize * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      arrowX - arrowSize * Math.cos(angle + Math.PI / 6),
      arrowY - arrowSize * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 1;
  }, [highlightLinks, data.nodes, getNodeRadius]);

  // Expose method to parent to select and center on a node
  useImperativeHandle(ref, () => ({
    selectNode: (nodeId) => {
      const node = data.nodes.find(n => n.id === nodeId);
      if (node && fgRef.current) {
        // Center on the node
        fgRef.current.centerAt(node.x, node.y, 1000);
        fgRef.current.zoom(3, 1000);

        // Highlight the node
        handleNodeHover(node);
      }
    }
  }), [data.nodes, handleNodeHover]);

  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <div style={{
        position: 'absolute',
        top: 10,
        left: 10,
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '15px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        zIndex: 1000,
        maxWidth: '300px'
      }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px' }}>Graph Navigator</h3>
        <p style={{ margin: '5px 0', fontSize: '12px' }}>
          <strong>Nodes:</strong> {data.nodes.length}
        </p>
        <p style={{ margin: '5px 0', fontSize: '12px' }}>
          <strong>Links:</strong> {data.links.length}
        </p>
        {hoverNode && (
          <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #ddd' }}>
            <p style={{ margin: '5px 0', fontSize: '12px' }}>
              <strong>Name:</strong> {hoverNode.name}
            </p>
            {hoverNode.alternativeName && (
              <p style={{ margin: '5px 0', fontSize: '12px' }}>
                <strong>Alt Name:</strong> {hoverNode.alternativeName}
              </p>
            )}
            <p style={{ margin: '5px 0', fontSize: '12px' }}>
              <strong>Data Type:</strong>{' '}
              <span style={{
                background: '#f0f0f0',
                padding: '2px 6px',
                borderRadius: '3px',
                fontFamily: 'monospace',
                fontSize: '11px'
              }}>
                {hoverNode.type || 'string'}
              </span>
            </p>
            <p style={{ margin: '5px 0', fontSize: '12px' }}>
              <strong>Node Type:</strong>{' '}
              <span style={{ color: getNodeColor(hoverNode) }}>
                {hoverNode.isLeaf ? 'Leaf' : hoverNode.isStored ? 'Stored' : 'Computed'}
              </span>
            </p>
            {hoverNode.dependencies && hoverNode.dependencies.length > 0 && (
              <p style={{ margin: '5px 0', fontSize: '12px' }}>
                <strong>Dependencies:</strong> {hoverNode.dependencies.length}
              </p>
            )}
            <p style={{ margin: '5px 0', fontSize: '12px' }}>
              <strong>Dependents:</strong> {getDependentCount(hoverNode.id)}
              <span style={{ fontSize: '10px', color: '#999', marginLeft: '4px' }}>
                (nodes that depend on this)
              </span>
            </p>
          </div>
        )}
        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #ddd' }}>
          <p style={{ margin: '0 0 5px 0', fontSize: '12px', fontWeight: 'bold' }}>Legend:</p>
          <div style={{ display: 'flex', alignItems: 'center', margin: '3px 0', fontSize: '11px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: NODE_COLORS.leaf, marginRight: '6px' }}></div>
            <span>Leaf (no dependencies)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', margin: '3px 0', fontSize: '11px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: NODE_COLORS.stored, marginRight: '6px' }}></div>
            <span>Stored</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', margin: '3px 0', fontSize: '11px' }}>
            <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: NODE_COLORS.computed, marginRight: '6px' }}></div>
            <span>Computed</span>
          </div>
        </div>
        <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #ddd', fontSize: '11px', color: '#666' }}>
          <p style={{ margin: '3px 0' }}>• Drag to pan</p>
          <p style={{ margin: '3px 0' }}>• Scroll to zoom</p>
          <p style={{ margin: '3px 0' }}>• Click node to center</p>
          <p style={{ margin: '3px 0' }}>• Hover to highlight</p>
          <p style={{ margin: '3px 0' }}>• Arrows show dependencies</p>
          <p style={{ margin: '3px 0' }}>• Node size = # of dependents</p>
        </div>
      </div>

      <ForceGraph2D
        ref={fgRef}
        graphData={data}
        nodeLabel={(node) => `${node.name}${node.alternativeName ? ` (${node.alternativeName})` : ''}`}
        nodeCanvasObject={paintNode}
        linkCanvasObject={paintLink}
        linkDirectionalArrowLength={0}
        onNodeHover={handleNodeHover}
        onNodeClick={handleNodeClick}
        enableNodeDrag={true}
        enableZoomInteraction={true}
        enablePanInteraction={true}
        cooldownTicks={100}
        d3VelocityDecay={0.3}
        width={window.innerWidth}
        height={window.innerHeight}
      />
    </div>
  );
});

export default GraphVisualization;
