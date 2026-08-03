import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
const api = axios.create({ baseURL });

export async function searchEntities(term) {
  const response = await api.get('/search', { params: { term } });
  return response.data.data;
}

export async function fetchEntityDetails(id) {
  const response = await api.get(`/entity/${id}`);
  return response.data.data;
}

export async function fetchNeighborhood(personId) {
  const response = await api.get(`/person/${personId}/neighborhood`);
  return response.data.data;
}

export async function fetchRecommendations(personId) {
  const response = await api.get(`/person/${personId}/recommendations`);
  return response.data.data;
}

export async function fetchSkillPaths(skillId) {
  const response = await api.get(`/skill/${skillId}/paths`);
  return response.data.data;
}
