# Design Notes

## Architecture
- `backend/` is responsible for data access and Cypher query execution.
- `frontend/` is a thin UI layer that calls backend REST endpoints.
- The graph model is separate from the UI, and queries are parameterized with the official Neo4j driver.

## Separation of concerns
- `backend/src/config.js` reads environment variables and exposes runtime configuration.
- `backend/src/db.js` encapsulates driver creation and session management.
- `backend/src/queries.js` holds the Cypher statements and query result mapping.
- `frontend/src/api.js` centralizes network requests to the backend.
- UI components live under `frontend/src/components/` for clarity.

## UI/UX decisions
- A consistent layout uses a left panel for search and details, and a right panel for graph visualization.
- Loading and error states are surfaced clearly when the backend or database is unreachable.
- The graph view highlights node types with distinct colors.
- Search suggestions let a non-technical user explore relationships without writing Cypher.

## Production-level practices
- Environment variables are isolated in `backend/.env.example`.
- The backend uses CORS so the frontend can run independently during development.
- The seed script is idempotent, using `MERGE` to avoid duplicate data.
- All Cypher is parameterized.
