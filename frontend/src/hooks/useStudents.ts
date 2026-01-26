import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export function useStudents(params?: any) {
  return useQuery({
    queryKey: ['students', params],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/users/students`, { params });
      return data;
    },
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (student: any) => {
      const { data } = await axios.post(`${API_URL}/users/students`, student);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
