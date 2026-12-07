import axios from 'axios';

/** Axios instance for the Nyay Mitra API. Sends the auth cookie and bypasses HTTP caches. */
const apiClient = axios.create({
  baseURL: '/api/v1',
  withCredentials: true,
  headers: {
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    Expires: '0',
  },
});

export default apiClient;
