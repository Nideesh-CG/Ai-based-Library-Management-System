import axios from 'axios';

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: backendUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Books service
export const getBooks = async () => {
  const { data } = await apiClient.get('/books/');
  return data;
};

// Analytics service
export const getAnalyticsSumary = async () => {
  const { data } = await apiClient.get('/analytics/summary');
  return data;
};

// AI service
export const getRecommendations = async (history: string[], interests: string) => {
  const { data } = await apiClient.post('/ai/recommend-books', { user_history: history, current_interests: interests });
  return data.recommendations;
};
