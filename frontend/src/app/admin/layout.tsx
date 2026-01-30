'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import api from '../../utils/api';
import { ToastProvider } from '../../components/ui/toast';
import ThemeToggle from '../../components/ThemeToggle';
import { 
    Calendar,
    School,
    LayoutDashboard, 
    Users, 
    BookOpen, 
    Bell, 
    Archive, 
    FileText, 
    Home,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    UserCircle,
    GraduationCap,
    UserCog,
    Files,
    Contact
} from 'lucide-react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [isLoading, setIsLoading] = useState(true);
    const [user, setUser] = useState<any>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await api.get('/auth/profile');
                const userData = response.data;
                const roles = userData.roles || [];
                const hasAccess = roles.some((r: string) => ['admin', 'manager', 'supervisor'].includes(r));
                
                if (!hasAccess) {
                    router.push('/');
                    return;
                }
                
                setUser(userData);
            } catch (error) {
                console.error('Auth check failed:', error);
                router.push('/login');
            } finally {
                setIsLoading(false);
            }
        };

        checkAuth();
    }, [router]);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    const navigation = [
        { name: 'داشبورد', href: '/admin', icon: LayoutDashboard },
        { name: 'مدیریت دانش‌آموزان', href: '/admin/students', icon: Users },
        { name: 'مدیریت والدین', href: '/admin/parents', icon: Contact },
        { name: 'معلم‌ها و اساتید', href: '/admin/teachers', icon: GraduationCap },
        { name: 'مدیریت کاربران (سیستم)', href: '/admin/users', icon: UserCog },
        { name: 'سال تحصیلی', href: '/admin/academic-years', icon: Calendar },
        { name: 'مدیریت کلاس‌ها', href: '/admin/classes', icon: School },
        { name: 'مدیریت درس‌ها', href: '/admin/lessons', icon: BookOpen },
        { name: 'مدیریت فایل‌ها', href: '/admin/files', icon: Files },
        { name: 'مدیریت اعلانات', href: '/admin/notices', icon: Bell },
        { name: 'آرشیو اسناد', href: '/admin/archives', icon: Archive },
        { name: 'کارتابل', href: '/admin/cartable', icon: FileText },
        { name: 'تنظیمات مدرسه', href: '/admin/settings', icon: School },
        { name: 'پروفایل کاربری', href: '/admin/profile', icon: UserCircle },
    ];

    return (
        <ToastProvider>
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex font-sans" dir="rtl">
            {/* Mobile sidebar backdrop */}
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside 
                className={`
                    fixed lg:static inset-y-0 right-0 z-30
                    w-64 bg-white dark:bg-gray-800 shadow-xl transition-transform duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
                `}
            >
                <div className="h-full flex flex-col">
                    {/* Sidebar Header */}
                    <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100 dark:border-gray-700">
                        <span className="text-xl font-bold text-gray-800 dark:text-gray-100">پنل مدیریت</span>
                        <button 
                            onClick={() => setIsSidebarOpen(false)}
                            className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                        {navigation.map((item) => {
                            const isActive = pathname === item.href;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`
                                        flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                                        ${isActive 
                                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-medium shadow-sm' 
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-gray-100'
                                        }
                                    `}
                                >
                                    <Icon size={20} className={isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400 dark:text-gray-500'} />
                                    <span>{item.name}</span>
                                    {isActive && <ChevronLeft size={16} className="mr-auto" />}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Sidebar Footer */}
                    <div className="p-4 border-t border-gray-100 dark:border-gray-700">
                        <Link 
                            href="/"
                            className="flex items-center gap-3 px-3 py-2.5 text-gray-600 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors"
                        >
                            <Home size={20} />
                            <span>بازگشت به سایت</span>
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-white dark:bg-gray-800 shadow-sm flex items-center justify-between px-4 lg:px-8">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setIsSidebarOpen(true)}
                            className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            <Menu size={24} />
                        </button>
                        <h1 className="text-lg font-medium text-gray-800 dark:text-gray-100 hidden sm:block">
                            {user.firstName ? `خوش آمدید، ${user.firstName} ${user.lastName}` : user.email}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <ThemeToggle />
                        <span className={`
                            px-3 py-1 rounded-full text-xs font-medium border
                            ${user.roles?.includes('admin') ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800' :
                              user.roles?.includes('manager') ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800' :
                              'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'}
                        `}>
                            {user.roles?.includes('admin') ? 'مدیر سیستم' :
                             user.roles?.includes('manager') ? 'مدیر' :
                             user.roles?.includes('supervisor') ? 'راهبر' : 'کاربر'}
                        </span>
                        {/* Avatar with link to profile */}
                        <Link href="/admin/profile" className="hover:opacity-80 transition-opacity">
                            <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm cursor-pointer">
                                {user.firstName ? user.firstName[0] : 'U'}
                            </div>
                        </Link>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto p-4 lg:p-8 bg-gray-50 dark:bg-gray-900">
                    {children}
                </main>
            </div>
        </div>
        </ToastProvider>
    );
}
