export interface ApiResponse<T> {
  code: number;
  status: 'success' | 'fail' | 'error';
  message: string;
  data: T | null;
}

export function requireData<T>(response: ApiResponse<T>): T {
  if (response.data === null) {
    throw new Error(response.message || 'La respuesta del servidor no incluyó datos.');
  }

  return response.data;
}
