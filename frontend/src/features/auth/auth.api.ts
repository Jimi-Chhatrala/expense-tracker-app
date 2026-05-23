import { api } from '../../lib/api';
import { ApiResponse, User } from '../../types/api';

interface AuthPayload {
  user: User;
  accessToken: string;
}

export async function login(payload: { email: string; password: string }) {
  const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/login', payload);
  return data.data;
}

export async function signup(payload: { name: string; email: string; password: string }) {
  const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/signup', payload);
  return data.data;
}
