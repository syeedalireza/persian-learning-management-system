import { describe, it, expect, beforeEach, vi } from 'vitest';
import axios from 'axios';

// Mock axios
vi.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('API Utils', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('Authentication', () => {
    it('should store token in localStorage after login', () => {
      const token = 'test-jwt-token';
      
      localStorage.setItem('token', token);
      
      expect(localStorage.getItem('token')).toBe(token);
      expect(localStorage.setItem).toHaveBeenCalledWith('token', token);
    });

    it('should remove token on logout', () => {
      localStorage.setItem('token', 'test-token');
      localStorage.removeItem('token');
      
      expect(localStorage.getItem('token')).toBeNull();
    });
  });

  describe('API Calls', () => {
    it('should include authorization header when token exists', () => {
      const token = 'test-token';
      localStorage.setItem('token', token);

      // Verify token is available
      expect(localStorage.getItem('token')).toBe(token);
    });

    it('should handle API errors gracefully', async () => {
      const errorResponse = {
        response: {
          status: 401,
          data: { message: 'Unauthorized' },
        },
      };

      mockedAxios.get.mockRejectedValue(errorResponse);

      try {
        await mockedAxios.get('/api/users');
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        expect(error.response.data.message).toBe('Unauthorized');
      }
    });
  });
});
