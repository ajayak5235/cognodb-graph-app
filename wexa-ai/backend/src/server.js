import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { PORT } from './config.js';
import { getSession, closeDriver } from './db.js';
import { searchEntities, getPersonNeighborhood, getEntityDetails, getRecommendations, getSkillPaths } from './queries.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDist = path.resolve(__dirname, '../../frontend/dist');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(frontendDist));

app.get('/health', async (req, res) => {
  const session = getSession({ defaultAccessMode: 'READ' });
  try {
    await session.run('RETURN 1');
    res.json({ status: 'ok' });
  } catch (error) {
    res.status(503).json({ status: 'unavailable', message: error.message });
  } finally {
    await session.close();
  }
});

app.get('/api/search', async (req, res) => {
  const term = req.query.term;
  if (!term) return res.status(400).json({ error: 'Search term is required' });

  const session = getSession({ defaultAccessMode: 'READ' });
  try {
    const entities = await searchEntities(session, term);
    res.json({ data: entities });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to search entities' });
  } finally {
    await session.close();
  }
});

app.get('/api/entity/:id', async (req, res) => {
  const entityId = req.params.id;
  const session = getSession({ defaultAccessMode: 'READ' });
  try {
    const entity = await getEntityDetails(session, entityId);
    if (!entity) return res.status(404).json({ error: 'Entity not found' });
    res.json({ data: entity });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch entity details' });
  } finally {
    await session.close();
  }
});

app.get('/api/person/:id/neighborhood', async (req, res) => {
  const personId = req.params.id;
  const session = getSession({ defaultAccessMode: 'READ' });
  try {
    const data = await getPersonNeighborhood(session, personId);
    res.json({ data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch person neighborhood' });
  } finally {
    await session.close();
  }
});

app.get('/api/person/:id/recommendations', async (req, res) => {
  const personId = req.params.id;
  const session = getSession({ defaultAccessMode: 'READ' });
  try {
    const data = await getRecommendations(session, personId);
    res.json({ data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  } finally {
    await session.close();
  }
});

app.get('/api/skill/:id/paths', async (req, res) => {
  const skillId = req.params.id;
  const session = getSession({ defaultAccessMode: 'READ' });
  try {
    const data = await getSkillPaths(session, skillId);
    res.json({ data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch skill paths' });
  } finally {
    await session.close();
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
