'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { Edit2, Save, X, User as UserIcon } from 'lucide-react';

interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    roles: string[];
    createdAt: string;
}

export default function UsersManagement() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [newRole, setNewRole] = useState('');

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error('Failed to fetch users', error);
            alert('خطا در دریافت لیست کاربران');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleEditRole = (user: User) => {
        setEditingUser(user);
        setNewRole(user.roles?.[0] || 'student');
    };

    const handleSaveRole = async () => {
        if (!editingUser) return;

        try {
            await api.patch(`/users/${editingUser.id}`, {
                roles: [newRole]
            });
            setEditingUser(null);
            fetchUsers();
            alert('نقش کاربر با موفقیت تغییر کرد');
        } catch (error) {
            console.error('Failed to update user', error);
            alert('خطا در ویرایش کاربر');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">مدیریت کاربران</h2>
                <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-3 py-1 rounded-full">
                    تعداد: {users.length}
                </span>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">نام و نام خانوادگی</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">ایمیل</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">نقش</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">تاریخ عضویت</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                                                <UserIcon size={16} />
                                            </div>
                                            <span className="font-medium text-gray-900">
                                                {user.firstName ? `${user.firstName} ${user.lastName}` : '-'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 text-sm dir-ltr text-right">{user.email}</td>
                                    <td className="px-6 py-4">
                                        {editingUser?.id === user.id ? (
                                            <select 
                                                value={newRole} 
                                                onChange={(e) => setNewRole(e.target.value)}
                                                className="block w-full px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option value="student">دانشجو</option>
                                                <option value="instructor">مدرس</option>
                                                <option value="admin">مدیر</option>
                                                <option value="manager">مدیر آموزشی</option>
                                                <option value="supervisor">راهبر</option>
                                            </select>
                                        ) : (
                                            <div className="flex flex-wrap gap-2">
                                                {user.roles?.map((role) => (
                                                    <span key={role} className={`
                                                        px-2.5 py-0.5 rounded-full text-xs font-medium
                                                        ${role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                                          role === 'instructor' ? 'bg-orange-100 text-orange-700' :
                                                          role === 'manager' ? 'bg-blue-100 text-blue-700' :
                                                          'bg-gray-100 text-gray-700'}
                                                    `}>
                                                        {role === 'admin' ? 'مدیر سیستم' :
                                                         role === 'instructor' ? 'مدرس' :
                                                         role === 'manager' ? 'مدیر' :
                                                         role === 'student' ? 'دانشجو' : role}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-sm">
                                        {new Date(user.createdAt).toLocaleDateString('fa-IR')}
                                    </td>
                                    <td className="px-6 py-4">
                                        {editingUser?.id === user.id ? (
                                            <div className="flex items-center gap-2">
                                                <button 
                                                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                    onClick={handleSaveRole}
                                                    title="ذخیره"
                                                >
                                                    <Save size={18} />
                                                </button>
                                                <button 
                                                    className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                                                    onClick={() => setEditingUser(null)}
                                                    title="انصراف"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ) : (
                                            <button 
                                                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                                                onClick={() => handleEditRole(user)}
                                            >
                                                <Edit2 size={16} />
                                                تغییر نقش
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
