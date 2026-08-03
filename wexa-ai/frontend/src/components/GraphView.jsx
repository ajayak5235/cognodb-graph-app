import ForceGraph2D from 'react-force-graph-2d';

const nodeColors = {
  Person: '#1f77b4',
  Skill: '#2ca02c',
  Project: '#ff7f0e',
  Company: '#d62728'
};

function GraphView({ data }) {
  if (!data || !data.nodes.length) {
    return <div className="empty-state">No graph data available for this selection.</div>;
  }

  const prepared = {
    nodes: data.nodes.map((node) => ({
      id: node.id,
      name: node.name,
      label: node.labels?.[0] || 'Node',
      color: node.colors || nodeColors[node.labels?.[0]] || '#888'
    })),
    links: data.links.map((link) => ({
      ...link,
      label: link.label
    }))
  };

  return (
    <div className="graph-canvas">
      <ForceGraph2D
        graphData={prepared}
        nodeAutoColorBy="label"
        nodeCanvasObject={(node, ctx, globalScale) => {
          const label = node.name || node.label;
          const fontSize = 12 / globalScale;
          ctx.fillStyle = node.color;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 8, 0, 2 * Math.PI, false);
          ctx.fill();
          ctx.font = `${fontSize}px sans-serif`;
          ctx.fillStyle = '#222';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(label, node.x, node.y + 10);
        }}
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
        linkWidth={1}
        width={800}
        height={540}
      />
    </div>
  );
}

export default GraphView;
