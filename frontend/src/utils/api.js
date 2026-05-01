import axios from 'axios';

const api = axios.create({ baseURL: '' });

// attach token automatically
api.interceptors.request.use(cfg => {
  try {
    const t = localStorage.getItem('ft_token');
    if (t) cfg.headers.Authorization = `Bearer ${t}`;
  } catch (e) {}
  return cfg;
});

export default api;
