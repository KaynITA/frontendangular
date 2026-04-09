export const API_CONFIG = {
  baseUrl: 'https://jsonplaceholder.typicode.com',
  authBaseUrl: '/api',
  endpoints: {
    users: '/users',
    products: '/products',
    login: '/auth/login',
    register: '/auth/register'
  },
  features: {
    // Keep true until backend products API is available.
    useMockProducts: true
  }
} as const;

