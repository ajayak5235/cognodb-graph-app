import { useEffect, useMemo, useState } from 'react';
import { searchEntities, fetchEntityDetails, fetchNeighborhood, fetchRecommendations, fetchSkillPaths } from './api.js';
import GraphView from './components/GraphView.jsx';
import EntityCard from './components/EntityCard.jsx';

const ENTITY_TYPES = ['Person', 'Skill', 'Company', 'Project'];

function App() {
  const [term, setTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [entityDetails, setEntityDetails] = useState(null);
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selected) return;
    async function loadDetails() {
      setLoading(true);
      setError('');
      try {
        const detail = await fetchEntityDetails(selected.id);
        setEntityDetails(detail);
        if (selected.labels.includes('Person')) {
          const [neighborhood] = await Promise.all([fetchNeighborhood(selected.id)]);
          setGraphData({ nodes: neighborhood.nodes, links: neighborhood.relationships.map((rel) => ({ source: rel.source, target: rel.target, label: rel.type })) });
        } else if (selected.labels.includes('Skill')) {
          const skillPaths = await fetchSkillPaths(selected.id);
          setGraphData({ nodes: skillPaths.nodes, links: skillPaths.relationships.map((rel) => ({ source: rel.source, target: rel.target, label: rel.type })) });
        } else {
          setGraphData({ nodes: [], links: [] });
        }
      } catch (err) {
        setError(err.message || 'Could not load entity details');
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [selected]);

  const groupedResults = useMemo(() => {
    return ENTITY_TYPES.map((type) => ({
      type,
      items: searchResults.filter((item) => item.labels.includes(type))
    })).filter((group) => group.items.length);
  }, [searchResults]);

  const handleSearch = async () => {
    if (!term.trim()) return;
    setLoading(true);
    setError('');
    try {
      const response = await searchEntities(term.trim());
      setSearchResults(response);
      setSelected(null);
      setEntityDetails(null);
      setGraphData({ nodes: [], links: [] });
    } catch (err) {
      setError(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <aside className="panel search-panel">
        <h1>Talent Network Explorer</h1>
        <p>Search people, skills, projects and companies in a connected talent graph.</p>

        <div className="search-box">
          <input value={term} onChange={(event) => setTerm(event.target.value)} placeholder="Search for Mina, Graph, Pulse..." />
          <button onClick={handleSearch} disabled={loading}>Search</button>
        </div>

        {error && <div className="banner error">{error}</div>}
        {loading && <div className="banner info">Loading...</div>}

        <div className="result-groups">
          {groupedResults.length ? groupedResults.map((group) => (
            <section key={group.type}>
              <h2>{group.type}</h2>
              <ul>
                {group.items.map((item) => (
                  <li key={item.id} onClick={() => setSelected(item)} className={selected?.id === item.id ? 'selected' : ''}>
                    <strong>{item.name}</strong>
                    <span>{item.labels.join(', ')}</span>
                  </li>
                ))}
              </ul>
            </section>
          )) : !loading && <div className="empty-state">Search for a skill, person, or project to begin.</div>}
        </div>
      </aside>

      <main className="panel details-panel">
        {selected ? (
          <>
            <EntityCard entity={entityDetails} />
            <section className="graph-section">
              <h2>Connected Graph</h2>
              <p>Graph visualization shows the selected entity's relationships and traversal paths.</p>
              <GraphView data={graphData} />
            </section>
          </>
        ) : (
          <div className="empty-state">Select an entity from the left to inspect its network.</div>
        )}
      </main>
    </div>
  );
}

export default App;
