import { api } from '../../lib/api';
import { ApiResponse, DashboardAnalytics } from '../../types/api';

export async function getDashboard() {
  const { data } = await api.get<ApiResponse<DashboardAnalytics>>('/dashboard');
  return data.data;
}
