import axios from 'axios';
import { API, BEARER } from './constant';
import { getToken } from './helpers';

const strapi = axios.create({
  baseURL: API,
  headers: { 'Content-Type': 'application/json' },
});

strapi.interceptors.request.use((config) => {
  const token = getToken();
  if (token && config.headers) {
    config.headers.Authorization = `${BEARER} ${token}`;
  }
  return config;
});

export default strapi;
