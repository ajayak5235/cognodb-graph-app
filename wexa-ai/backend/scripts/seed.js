import { getSession, closeDriver } from '../src/db.js';

const seedQuery = `
  UNWIND $people AS person
  MERGE (p:Person {name: person.name})
  SET p.title = person.title, p.location = person.location, p.experience = person.experience
  WITH p, person
  UNWIND person.skills AS skillName
    MERGE (s:Skill {name: skillName})
    MERGE (p)-[:HAS_SKILL]->(s)
  WITH p, person
  UNWIND person.history AS historyEntry
    MERGE (c:Company {name: historyEntry.company})
    MERGE (p)-[:WORKED_AT {role: historyEntry.role, from: historyEntry.from, to: historyEntry.to}]->(c)
  WITH p, person
  UNWIND person.projects AS project
    MERGE (proj:Project {name: project.name})
    SET proj.description = project.description, proj.domain = project.domain
    MERGE (p)-[:WORKED_ON {role: project.role}]->(proj)
    WITH p, proj, project
    UNWIND project.skills AS projectSkill
      MERGE (ps:Skill {name: projectSkill})
      MERGE (proj)-[:USES_SKILL]->(ps)
  RETURN count(DISTINCT p) AS peopleCount
`;

const people = [
  {
    name: 'Mina Patel',
    title: 'Product Designer',
    location: 'Berlin',
    experience: 7,
    skills: ['Design Systems', 'UX Research', 'Figma', 'Graph Thinking'],
    history: [
      { company: 'SparkFlow', role: 'Lead Designer', from: '2021', to: 'Present' },
      { company: 'Nimble Labs', role: 'Product Designer', from: '2018', to: '2021' }
    ],
    projects: [
      {
        name: 'SignalMap',
        description: 'A relationship-mapping tool for customer insights.',
        domain: 'enterprise analytics',
        role: 'Design Lead',
        skills: ['Graph Thinking', 'Product Strategy']
      },
      {
        name: 'Pulse',
        description: 'A mobile collaboration app for distributed teams.',
        domain: 'collaboration',
        role: 'UX Designer',
        skills: ['Design Systems', 'Figma']
      }
    ]
  },
  {
    name: 'Noah Chen',
    title: 'Data Engineer',
    location: 'Toronto',
    experience: 9,
    skills: ['Neo4j', 'Python', 'ETL', 'Graph Data Modeling'],
    history: [
      { company: 'Vertex Cloud', role: 'Senior Data Engineer', from: '2020', to: 'Present' },
      { company: 'FlowMetrics', role: 'Data Engineer', from: '2016', to: '2020' }
    ],
    projects: [
      {
        name: 'NetworkSense',
        description: 'A knowledge graph for telecom partner relationships.',
        domain: 'network analytics',
        role: 'Data Modeler',
        skills: ['Graph Data Modeling', 'Neo4j']
      },
      {
        name: 'InsightBridge',
        description: 'A talent recommendation engine for internal mobility.',
        domain: 'hr analytics',
        role: 'Architecture Lead',
        skills: ['ETL', 'Graph Data Modeling']
      }
    ]
  },
  {
    name: 'Aisha Williams',
    title: 'Machine Learning Engineer',
    location: 'San Francisco',
    experience: 6,
    skills: ['Recommendation Systems', 'Python', 'Graph Embeddings', 'ML Ops'],
    history: [
      { company: 'NovaScale', role: 'ML Engineer', from: '2022', to: 'Present' },
      { company: 'BrightLens', role: 'ML Engineer', from: '2019', to: '2022' }
    ],
    projects: [
      {
        name: 'TalentGraph',
        description: 'A skill-based recommendation engine for mentoring programs.',
        domain: 'talent intelligence',
        role: 'ML Engineer',
        skills: ['Recommendation Systems', 'Graph Embeddings']
      },
      {
        name: 'CrewMatch',
        description: 'A project-team matching tool based on skills and past collaboration.',
        domain: 'team formation',
        role: 'Lead Engineer',
        skills: ['Graph Embeddings', 'ML Ops']
      }
    ]
  },
  {
    name: 'Liam Torres',
    title: 'Platform Engineer',
    location: 'London',
    experience: 8,
    skills: ['Cloud Architecture', 'Node.js', 'DevOps', 'GraphQL'],
    history: [
      { company: 'Helix Labs', role: 'Platform Engineer', from: '2021', to: 'Present' },
      { company: 'Arcbyte', role: 'Infrastructure Engineer', from: '2017', to: '2021' }
    ],
    projects: [
      {
        name: 'LaunchPad',
        description: 'A devops collaboration platform that surfaces service dependencies.',
        domain: 'cloud operations',
        role: 'Platform Lead',
        skills: ['Cloud Architecture', 'GraphQL']
      },
      {
        name: 'Pulse',
        description: 'A mobile collaboration app for distributed teams.',
        domain: 'collaboration',
        role: 'Backend Engineer',
        skills: ['Node.js', 'DevOps']
      }
    ]
  }
];

async function seed() {
  const session = getSession();
  try {
    const result = await session.run(seedQuery, { people });
    const peopleCount = result.records[0].get('peopleCount');
    console.log(`Seed complete: ${typeof peopleCount === 'number' ? peopleCount : peopleCount.toNumber()} people loaded.`);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await session.close();
    await closeDriver();
  }
}

seed();
