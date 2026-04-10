const getBaseURL = () => {
  return 'https://bath-consultation-happen-raymond.trycloudflare.com';
};

export const API_CONFIG = {
  BASE_URL: getBaseURL(),
  ENDPOINTS: {
    PREDICT: '/api/predict',
    HEALTH: '/api/health',
  },
  TIMEOUT: 30000,
  MAX_FILE_SIZE: {
    IMAGE: 5 * 1024 * 1024,
    VIDEO: 50 * 1024 * 1024,
  },
};