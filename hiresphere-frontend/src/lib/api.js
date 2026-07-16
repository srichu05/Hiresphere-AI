import axios from 'axios';
import { supabase } from './supabase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://hiresphere-ai-backend.onrender.com'
});

// Attach x-user-id header from Supabase session on every request
api.interceptors.request.use(async (config) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    config.headers['x-user-id'] = user.id;
  }
  return config;
});

export default api;
