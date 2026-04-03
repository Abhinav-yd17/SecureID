import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
});

export const analyzeDeepfakeVoice = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const res = await api.post('/api/deepfake-voice/analyze', form);
  return res.data;
};

export const analyzeDocument = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const res = await api.post('/api/document-auth/analyze', form);
  return res.data;
};

export const analyzeFingerprint = async (file, enrolledTemplate = null) => {
  const form = new FormData();
  form.append('file', file);
  if (enrolledTemplate) form.append('enrolled_template', enrolledTemplate);
  const res = await api.post('/api/finger-auth/analyze', form);
  return res.data;
};

export const analyzeFace = async (file) => {
  const form = new FormData();
  form.append('file', file);
  const res = await api.post('/api/face-identity/analyze', form);
  return res.data;
};

export const analyzeSignature = async (file, enrolledTemplate = null) => {
  const form = new FormData();
  form.append('file', file);
  if (enrolledTemplate) form.append('enrolled_template', enrolledTemplate);
  const res = await api.post('/api/signature/analyze', form);
  return res.data;
};

export const getModelInfo = async (model) => {
  const endpoints = {
    voice: '/api/deepfake-voice/info',
    document: '/api/document-auth/info',
    finger: '/api/finger-auth/info',
    face: '/api/face-identity/info',
    signature: '/api/signature/info',
  };
  const res = await api.get(endpoints[model]);
  return res.data;
};

export const checkHealth = async () => {
  const res = await api.get('/health');
  return res.data;
};

export default api;
