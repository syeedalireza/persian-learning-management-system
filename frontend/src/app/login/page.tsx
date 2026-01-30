'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../utils/api';
import Cookies from 'js-cookie';
import NoticeBoard from '../../components/NoticeBoard';
import ThemeToggle from '../../components/ThemeToggle';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const response = await api.post('/auth/login', { email, password });
            const { access_token, user } = response.data;
            Cookies.set('access_token', access_token);
            
            // Redirect based on role
            const roles = user.roles || [];
            if (roles.includes('admin') || roles.includes('manager') || roles.includes('supervisor')) {
                router.push('/admin');
            } else if (roles.includes('instructor') || roles.includes('teacher')) {
                router.push('/teacher');
            } else {
                router.push('/student');
            }
        } catch (err: any) {
            console.error('Login error full object:', err);
            console.error('Login error config:', err.config);
            console.error('Login error request:', err.request);
            console.error('Login error response:', err.response);
            
            const message = err.response?.data?.message || err.message || 'ورود ناموفق بود. لطفاً اطلاعات خود را بررسی کنید.';
            setError(Array.isArray(message) ? message.join(', ') : message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            backgroundColor: 'var(--background)',
            padding: '2rem',
            gap: '2rem',
            flexWrap: 'wrap',
            position: 'relative'
        }}>
            {/* Theme Toggle در گوشه بالا سمت راست */}
            <div style={{
                position: 'absolute',
                top: '1.5rem',
                right: '1.5rem',
                zIndex: 10
            }}>
                <ThemeToggle />
            </div>

            <div className="card" style={{ 
                width: '100%', 
                maxWidth: '400px', 
                padding: '2.5rem',
                boxShadow: 'var(--shadow-lg)',
                backgroundColor: 'var(--surface)'
            }}>
                <div className="text-center mb-8">
                    <h1 style={{ 
                        margin: 0, 
                        fontSize: '1.875rem', 
                        fontWeight: '700', 
                        color: 'var(--text-main)' 
                    }}>خوش آمدید</h1>
                    <p style={{ 
                        margin: '0.5rem 0 0', 
                        color: 'var(--text-secondary)' 
                    }}>لطفاً وارد حساب کاربری خود شوید</p>
                </div>

                {error && (
                    <div style={{ 
                        backgroundColor: '#fef2f2', 
                        color: 'var(--danger)', 
                        padding: '0.75rem', 
                        borderRadius: 'var(--radius)', 
                        marginBottom: '1.5rem',
                        fontSize: '0.875rem',
                        border: '1px solid #fee2e2'
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                        <label htmlFor="email" style={{ 
                            display: 'block', 
                            marginBottom: '0.5rem', 
                            fontSize: '0.875rem', 
                            fontWeight: '500', 
                            color: 'var(--text-main)' 
                        }}>آدرس ایمیل</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ 
                                width: '100%', 
                                padding: '0.75rem', 
                                borderRadius: 'var(--radius)', 
                                border: '1px solid var(--border)',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                        />
                    </div>

                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <label htmlFor="password" style={{ 
                                fontSize: '0.875rem', 
                                fontWeight: '500', 
                                color: 'var(--text-main)' 
                            }}>رمز عبور</label>
                            <a href="#" style={{ fontSize: '0.875rem', color: 'var(--primary)', textDecoration: 'none' }}>رمز عبور را فراموش کرده‌اید؟</a>
                        </div>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ 
                                width: '100%', 
                                padding: '0.75rem', 
                                borderRadius: 'var(--radius)', 
                                border: '1px solid var(--border)',
                                fontSize: '1rem',
                                outline: 'none',
                                transition: 'border-color 0.2s',
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={isLoading}
                        style={{ 
                            width: '100%', 
                            marginTop: '0.5rem',
                            opacity: isLoading ? 0.7 : 1,
                            cursor: isLoading ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {isLoading ? 'در حال ورود...' : 'ورود'}
                    </button>
                    
                    <p style={{ 
                        textAlign: 'center', 
                        marginTop: '1rem', 
                        fontSize: '0.875rem', 
                        color: 'var(--text-secondary)' 
                    }}>
                        حساب کاربری ندارید؟ <a href="/register" style={{ color: 'var(--primary)', fontWeight: '500' }}>ثبت نام</a>
                    </p>
                </form>
            </div>
            
            <NoticeBoard />
        </div>
    );
}
