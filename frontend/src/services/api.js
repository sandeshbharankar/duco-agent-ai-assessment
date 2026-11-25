import axios from 'axios';
const client = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api' });
export const analyzeDocuments = async (files, userQuery = '') => { const form = new FormData(); files.forEach((file) => form.append('documents', file)); if (userQuery) form.append('userQuery', userQuery); const { data } = await client.post('/analyze', form); return data; };
export const getHealth = async () => (await client.get('/health')).data;
export const letterUrl = (id) => `${client.defaults.baseURL}/letters/${id}/download`;
