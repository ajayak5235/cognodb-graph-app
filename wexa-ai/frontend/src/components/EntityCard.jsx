function EntityCard({ entity }) {
  if (!entity) return <div className="empty-state">Loading details…</div>;

  const isPerson = entity.labels?.includes('Person');
  const isSkill = entity.labels?.includes('Skill');
  const details = Object.entries(entity).filter(([key]) => !['id', 'labels', 'neighbors', 'relationships'].includes(key));

  return (
    <section className="entity-card">
      <div className="header">
        <div>
          <h2>{entity.name}</h2>
          <p className="meta">{entity.labels.join(' · ')}</p>
        </div>
      </div>

      <div className="property-grid">
        {details.map(([key, value]) => (
          <div key={key} className="property-row">
            <span>{key}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {isPerson && (
        <div className="section">
          <h3>Connections</h3>
          <p>{entity.neighbors.length} related nodes, including skills and projects.</p>
        </div>
      )}

      {isSkill && (
        <div className="section">
          <h3>Skill paths</h3>
          <p>Shows people and projects connected through this skill.</p>
        </div>
      )}
    </section>
  );
}

export default EntityCard;
