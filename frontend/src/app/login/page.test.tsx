import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import LoginPage from './page';
import api from '../../utils/api';
import Cookies from 'js-cookie';

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('../../utils/api');
jest.mock('js-cookie');

// Mock NoticeBoard component to avoid complex dependencies
jest.mock('../../components/NoticeBoard', () => {
  return function MockNoticeBoard() {
    return <div data-testid="notice-board">Notice Board</div>;
  };
});

describe('LoginPage', () => {
  const mockPush = jest.fn();
  const mockRouter = { push: mockPush };

  beforeEach(() => {
    // Setup router mock
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should render login form correctly', () => {
    render(<LoginPage />);

    // Check main elements are present
    expect(screen.getByText('خوش آمدید')).toBeInTheDocument();
    expect(screen.getByText('لطفاً وارد حساب کاربری خود شوید')).toBeInTheDocument();
    expect(screen.getByLabelText('آدرس ایمیل')).toBeInTheDocument();
    expect(screen.getByLabelText('رمز عبور')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ورود/i })).toBeInTheDocument();
  });

  it('should update email input value when typing', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const emailInput = screen.getByLabelText('آدرس ایمیل') as HTMLInputElement;
    await user.type(emailInput, 'test@example.com');

    expect(emailInput.value).toBe('test@example.com');
  });

  it('should update password input value when typing', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const passwordInput = screen.getByLabelText('رمز عبور') as HTMLInputElement;
    await user.type(passwordInput, 'password123');

    expect(passwordInput.value).toBe('password123');
  });

  it('should show loading state when submitting form', async () => {
    const user = userEvent.setup();
    
    // Mock API to delay response
    (api.post as jest.Mock).mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));
    
    render(<LoginPage />);

    const emailInput = screen.getByLabelText('آدرس ایمیل');
    const passwordInput = screen.getByLabelText('رمز عبور');
    const submitButton = screen.getByRole('button', { name: /ورود/i });

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');
    await user.click(submitButton);

    // Check loading state
    expect(screen.getByText('در حال ورود...')).toBeInTheDocument();
    expect(submitButton).toBeDisabled();
  });

  describe('Successful Login', () => {
    it('should redirect to admin dashboard for admin role', async () => {
      const user = userEvent.setup();
      
      // Mock successful login response
      (api.post as jest.Mock).mockResolvedValue({
        data: {
          access_token: 'fake-token-123',
          user: {
            id: '1',
            email: 'admin@test.com',
            roles: ['admin'],
          },
        },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'admin@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'admin123');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(Cookies.set).toHaveBeenCalledWith('access_token', 'fake-token-123');
        expect(mockPush).toHaveBeenCalledWith('/admin');
      });
    });

    it('should redirect to teacher dashboard for teacher role', async () => {
      const user = userEvent.setup();
      
      (api.post as jest.Mock).mockResolvedValue({
        data: {
          access_token: 'teacher-token',
          user: {
            id: '2',
            email: 'teacher@test.com',
            roles: ['teacher'],
          },
        },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'teacher@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'teacher123');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/teacher');
      });
    });

    it('should redirect to student dashboard for student role', async () => {
      const user = userEvent.setup();
      
      (api.post as jest.Mock).mockResolvedValue({
        data: {
          access_token: 'student-token',
          user: {
            id: '3',
            email: 'student@test.com',
            roles: ['student'],
          },
        },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'student@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'student123');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/student');
      });
    });

    it('should store access token in cookies', async () => {
      const user = userEvent.setup();
      const mockToken = 'jwt-token-abc123';
      
      (api.post as jest.Mock).mockResolvedValue({
        data: {
          access_token: mockToken,
          user: { roles: ['student'] },
        },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'user@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'password');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(Cookies.set).toHaveBeenCalledWith('access_token', mockToken);
      });
    });
  });

  describe('Failed Login', () => {
    it('should display error message when login fails', async () => {
      const user = userEvent.setup();
      
      (api.post as jest.Mock).mockRejectedValue({
        response: {
          data: {
            message: 'ایمیل یا رمز عبور اشتباه است',
          },
        },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'wrong@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'wrongpassword');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(screen.getByText('ایمیل یا رمز عبور اشتباه است')).toBeInTheDocument();
      });
    });

    it('should display generic error when no message provided', async () => {
      const user = userEvent.setup();
      
      (api.post as jest.Mock).mockRejectedValue({
        message: 'Network Error',
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'test@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'test123');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(screen.getByText(/Network Error/i)).toBeInTheDocument();
      });
    });

    it('should handle array of error messages', async () => {
      const user = userEvent.setup();
      
      (api.post as jest.Mock).mockRejectedValue({
        response: {
          data: {
            message: ['ایمیل نامعتبر است', 'رمز عبور خیلی کوتاه است'],
          },
        },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'invalid');
      await user.type(screen.getByLabelText('رمز عبور'), '123');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(screen.getByText('ایمیل نامعتبر است, رمز عبور خیلی کوتاه است')).toBeInTheDocument();
      });
    });

    it('should clear error message on new submission', async () => {
      const user = userEvent.setup();
      
      // First attempt fails
      (api.post as jest.Mock).mockRejectedValueOnce({
        response: { data: { message: 'خطای اول' } },
      });

      render(<LoginPage />);

      await user.type(screen.getByLabelText('آدرس ایمیل'), 'test@test.com');
      await user.type(screen.getByLabelText('رمز عبور'), 'wrong');
      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(screen.getByText('خطای اول')).toBeInTheDocument();
      });

      // Second attempt - error should be cleared before new request
      (api.post as jest.Mock).mockResolvedValueOnce({
        data: {
          access_token: 'token',
          user: { roles: ['student'] },
        },
      });

      await user.click(screen.getByRole('button', { name: /ورود/i }));

      await waitFor(() => {
        expect(screen.queryByText('خطای اول')).not.toBeInTheDocument();
      });
    });
  });

  describe('Form Validation', () => {
    it('should have email input with type email', () => {
      render(<LoginPage />);
      
      const emailInput = screen.getByLabelText('آدرس ایمیل');
      expect(emailInput).toHaveAttribute('type', 'email');
    });

    it('should have password input with type password', () => {
      render(<LoginPage />);
      
      const passwordInput = screen.getByLabelText('رمز عبور');
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    it('should have required attribute on email input', () => {
      render(<LoginPage />);
      
      const emailInput = screen.getByLabelText('آدرس ایمیل');
      expect(emailInput).toBeRequired();
    });

    it('should have required attribute on password input', () => {
      render(<LoginPage />);
      
      const passwordInput = screen.getByLabelText('رمز عبور');
      expect(passwordInput).toBeRequired();
    });
  });

  describe('UI Elements', () => {
    it('should render forgot password link', () => {
      render(<LoginPage />);
      
      expect(screen.getByText('رمز عبور را فراموش کرده‌اید؟')).toBeInTheDocument();
    });

    it('should render register link', () => {
      render(<LoginPage />);
      
      expect(screen.getByText('ثبت نام')).toBeInTheDocument();
    });

    it('should render notice board component', () => {
      render(<LoginPage />);
      
      expect(screen.getByTestId('notice-board')).toBeInTheDocument();
    });

    it('should not show error message initially', () => {
      render(<LoginPage />);
      
      const errorElements = screen.queryByText(/ورود ناموفق/i);
      expect(errorElements).not.toBeInTheDocument();
    });
  });
});
