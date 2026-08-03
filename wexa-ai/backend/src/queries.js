export async function searchEntities(session, term) {
  const query = `
    MATCH (n)
    WHERE toLower(n.name) CONTAINS toLower($term)
    RETURN n, labels(n) AS labels
    LIMIT 25
  `;

  const result = await session.run(query, { term });
  return result.records.map((record) => {
    const node = record.get('n').properties;
    const labels = record.get('labels');
    return { id: record.get('n').identity.toString(), labels, ...node };
  });
}

export async function getPersonNeighborhood(session, personId) {
  const query = `
    MATCH (p:Person) WHERE id(p) = toInteger($personId)
    OPTIONAL MATCH (p)-[r]-(x)
    OPTIONAL MATCH (x)-[r2]-(y)
    RETURN p, collect(DISTINCT x) AS neighbors, collect(DISTINCT y) AS secondary, collect(DISTINCT r) AS relationships, collect(DISTINCT r2) AS relationships2
  `;

  const result = await session.run(query, { personId });
  if (result.records.length === 0) return { nodes: [], relationships: [] };

  const record = result.records[0];
  const nodes = [];
  const relationships = [];

  const addNode = (node) => {
    if (!node) return;
    const id = node.identity.toString();
    if (nodes.some((item) => item.id === id)) return;
    nodes.push({ id, labels: node.labels, ...node.properties });
  };

  const addRel = (rel) => {
    if (!rel) return;
    relationships.push({
      id: rel.identity.toString(),
      type: rel.type,
      source: rel.start.toString(),
      target: rel.end.toString(),
      ...rel.properties,
    });
  };

  addNode(record.get('p'));
  record.get('neighbors').forEach(addNode);
  record.get('secondary').forEach(addNode);
  record.get('relationships').forEach(addRel);
  record.get('relationships2').forEach(addRel);

  return { nodes, relationships };
}

export async function getEntityDetails(session, entityId) {
  const query = `
    MATCH (n) WHERE id(n) = toInteger($entityId)
    OPTIONAL MATCH (n)-[r]-(m)
    RETURN n, collect(DISTINCT r) AS relationships, collect(DISTINCT m) AS neighbors
    LIMIT 1
  `;

  const result = await session.run(query, { entityId });
  if (result.records.length === 0) return null;

  const record = result.records[0];
  const node = record.get('n');
  const neighbors = record.get('neighbors').map((neighbor) => ({
    id: neighbor.identity.toString(),
    labels: neighbor.labels,
    ...neighbor.properties,
  }));
  const relationships = record.get('relationships').map((rel) => ({
    id: rel.identity.toString(),
    type: rel.type,
    source: rel.start.toString(),
    target: rel.end.toString(),
    ...rel.properties,
  }));

  return {
    id: node.identity.toString(),
    labels: node.labels,
    ...node.properties,
    neighbors,
    relationships,
  };
}

export async function getRecommendations(session, personId) {
  const query = `
    MATCH (p:Person) WHERE id(p) = toInteger($personId)
    OPTIONAL MATCH (p)-[:HAS_SKILL|:WORKED_ON]->(:Skill|:Project)<-[:HAS_SKILL|:WORKED_ON]-(other:Person)
    WHERE other <> p
    RETURN other, collect(DISTINCT labels(other)) AS labels, count(DISTINCT other) AS score
    ORDER BY score DESC
    LIMIT 12
  `;

  const result = await session.run(query, { personId });
  return result.records.map((record) => {
    const node = record.get('other').properties;
    const labels = record.get('labels');
    return { id: record.get('other').identity.toString(), labels, ...node };
  });
}

export async function getSkillPaths(session, skillId) {
  const query = `
    MATCH (s:Skill) WHERE id(s) = toInteger($skillId)
    MATCH path = (s)<-[:HAS_SKILL]-(p:Person)-[:WORKED_ON]->(proj:Project)
    RETURN nodes(path) AS pathNodes, relationships(path) AS pathRels
    LIMIT 25
  `;

  const result = await session.run(query, { skillId });
  const nodes = [];
  const relationships = [];
  const addNode = (node) => {
    const id = node.identity.toString();
    if (nodes.some((item) => item.id === id)) return;
    nodes.push({ id, labels: node.labels, ...node.properties });
  };
  const addRel = (rel) => {
    const id = rel.identity.toString();
    if (relationships.some((item) => item.id === id)) return;
    relationships.push({
      id,
      type: rel.type,
      source: rel.start.toString(),
      target: rel.end.toString(),
      ...rel.properties,
    });
  };

  result.records.forEach((record) => {
    record.get('pathNodes').forEach(addNode);
    record.get('pathRels').forEach(addRel);
  });

  return { nodes, relationships };
}
