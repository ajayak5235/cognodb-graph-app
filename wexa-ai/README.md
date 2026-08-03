# Cognodb Talent Network Explorer

A full-stack demo application built for CognoDB Cloud. It models people, skills, projects, and companies as a graph and makes connected-data exploration easy with a clear UI and graph visualization.

## Why a graph database?
A talent network is all about connections: people are linked by skills, shared projects, and past companies. A graph database makes multi-hop discovery simple, such as "find people who worked on projects that use a skill I want to learn" or "recommend collaborators connected through two degrees of project and skill overlap." Those traversals are awkward in a relational database because they require many join tables and recursive queries.

## What this app does
- Search people, skills, companies, and projects.
- Explore a network neighborhood around a selected person or skill.
- View recommendations and connection paths that depend on graph traversal.
- Visualize the result as an interactive force-directed graph.

## Repository structure
- `backend/` — Express API, Neo4j driver, query layer, and seed script.
- `frontend/` — React + Vite user interface with graph visualization.
- `DESIGN.md` — architecture and UI design notes.

## Getting started
1. Create a CognoDB Cloud free instance
2. Copy the generated URI and password for user `cognodb`.
3. Create a `.env` file in `backend/` from `.env.example`.
4. Run `npm install` from the repository root.
5. Seed the database with `npm run seed`.
6. Start the app with `npm run start`.

## Environment variables
Set in `backend/.env`:
- `COGNODB_URI`
- `COGNODB_USER`
- `COGNODB_PASSWORD`
- `PORT`

## Seed data
The backend seed script creates a realistic talent network:
- People with titles and career roles.
- Skills spanning graph modeling, machine learning, product design, and cloud.
- Companies and projects that connect people through shared collaboration and technology.

## Key graph queries
- `searchEntities(term)` — finds nodes by name across Person, Skill, Company, and Project.
- `getPersonNeighborhood(id)` — returns a person's connected network for visualization.
- `getRecommendations(personId)` — finds nearby people via shared skills or projects.
- `getSkillPaths(skillId)` — shows people and projects connected to a skill through multi-hop traversal.

## Hosting and demo
This project is ready for deployment on free hosting tiers like Vercel for the frontend and Render for the backend. The backend can also be deployed to any Node-friendly host with environment variables.

## Notes
- Connection details are read from env vars only.
- No credentials are committed in the repository.
- The app includes graceful error handling and empty states.
