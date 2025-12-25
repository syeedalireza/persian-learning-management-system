'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../utils/api';
import Cookies from 'js-cookie';
import NoticeBoard from '../components/NoticeBoard';
import { Eye, EyeOff, LogIn, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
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
            console.error('Login error:', err);
            const message = err.response?.data?.message || err.message || 'ورود ناموفق بود. لطفاً اطلاعات خود را بررسی کنید.';
            setError(Array.isArray(message) ? message.join(', ') : message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="min-h-screen w-full bg-slate-50 flex items-center justify-center p-4 md:p-6 lg:p-8 relative overflow-hidden font-sans">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-400/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-400/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

            <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full lg:h-[80vh] relative z-10 max-w-7xl">
                
                {/* Login Section */}
                <div className="lg:col-span-4 flex flex-col justify-center order-2 lg:order-1">
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 p-8 md:p-10 w-full animate-fade-in">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-500/20">
                                <LogIn className="w-8 h-8 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">خوش آمدید</h1>
                            <p className="text-gray-500 text-sm">لطفاً برای ورود به پنل کاربری اطلاعات خود را وارد کنید</p>
                        </div>

                        {error && (
                            <div className="mb-6 bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm flex items-center gap-2 border border-red-100 animate-shake">
                                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-gray-700 mr-1 block">پست الکترونیک</label>
                                <div className="relative group">
                                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                        <Mail className="w-5 h-5" />
                                    </div>
                                    <input
                                        type="email"
                                        dir="ltr"
                                        placeholder="name@example.com"
                                        className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 pr-11 transition-all outline-none"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center mb-0.5">
                                    <label className="text-sm font-medium text-gray-700 mr-1 block">رمز عبور</label>
                                    <a href="#" className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors">رمز عبور را فراموش کرده‌اید؟</a>
                                </div>
                                <div className="relative group">
                                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                                        <Lock className="w-5 h-5" />
                                    </div>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        dir="ltr"
                                        placeholder="••••••••"
                                        className="w-full bg-gray-50/50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 block p-3.5 pr-11 pl-11 transition-all outline-none"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className={`w-full text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:ring-4 focus:ring-blue-300 font-medium rounded-xl text-sm px-5 py-3.5 text-center transition-all duration-200 shadow-lg shadow-blue-500/25 ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-blue-500/40 hover:-translate-y-0.5'}`}
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        <span>در حال ورود...</span>
                                    </div>
                                ) : 'ورود به سامانه'}
                            </button>
                            
                            <p className="text-center text-sm text-gray-500 mt-6">
                                حساب کاربری ندارید؟ <a href="/register" className="text-blue-600 hover:text-blue-700 font-bold transition-colors">ثبت نام کنید</a>
                            </p>
                        </form>
                    </div>
                    
                    {/* Simple Footer/Copyright */}
                    <div className="mt-8 text-center text-xs text-gray-400">
                        &copy; {new Date().getFullYear()} سامانه مدیریت آموزشی. تمامی حقوق محفوظ است.
                    </div>
                </div>

                {/* Notice Board Section */}
                <div className="lg:col-span-8 flex flex-col h-[500px] lg:h-full order-1 lg:order-2 animate-scale-in">
                    <NoticeBoard />
                </div>

            </div>
        </main>
    );
}
