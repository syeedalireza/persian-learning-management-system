'use client';

import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Trash2, Plus, Image as ImageIcon, Bell, CheckSquare, Square, ExternalLink } from 'lucide-react';

interface Notice {
    id: number;
    title: string;
    content: string;
    type: 'banner' | 'announcement';
    imageUrl?: string;
    isVisible: boolean;
    createdAt: string;
}

export default function NoticeManagement() {
    const [notices, setNotices] = useState<Notice[]>([]);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        type: 'announcement',
        imageUrl: '',
        isVisible: true
    });
    const [loading, setLoading] = useState(false);
    const [isLoadingList, setIsLoadingList] = useState(true);

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {
        try {
            setIsLoadingList(true);
            const response = await api.get('/notices/admin');
            setNotices(response.data);
        } catch (error) {
            console.error('Error fetching notices:', error);
        } finally {
            setIsLoadingList(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/notices', formData);
            setFormData({
                title: '',
                content: '',
                type: 'announcement',
                imageUrl: '',
                isVisible: true
            });
            fetchNotices();
        } catch (error) {
            console.error('Error creating notice:', error);
            alert('خطا در ایجاد اعلان');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('آیا از حذف این اعلان اطمینان دارید؟')) return;
        try {
            await api.delete(`/notices/${id}`);
            fetchNotices();
        } catch (error) {
            console.error('Error deleting notice:', error);
            alert('خطا در حذف اعلان');
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">مدیریت تابلو اعلانات</h2>
                    <p className="text-gray-500 text-sm mt-1">ایجاد و مدیریت اطلاعیه‌ها و بنرهای سامانه</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit lg:col-span-1">
                    <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-blue-600" />
                        افزودن اعلان جدید
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">عنوان</label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                placeholder="عنوان اطلاعیه"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">نوع</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            >
                                <option value="announcement">اطلاعیه متنی</option>
                                <option value="banner">بنر تصویری</option>
                            </select>
                        </div>

                        {formData.type === 'banner' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">لینک تصویر</label>
                                <input
                                    type="url"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                    required={formData.type === 'banner'}
                                    placeholder="https://example.com/image.jpg"
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-left dir-ltr"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">محتوا</label>
                            <textarea
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                rows={4}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                placeholder="متن اطلاعیه..."
                            />
                        </div>

                        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setFormData({ ...formData, isVisible: !formData.isVisible })}>
                            <div className={`
                                w-5 h-5 rounded border flex items-center justify-center transition-colors
                                ${formData.isVisible ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}
                            `}>
                                {formData.isVisible && <CheckSquare className="w-4 h-4 text-white" />}
                            </div>
                            <span className="text-sm text-gray-700 select-none">نمایش داده شود</span>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Plus size={20} />
                                    افزودن اعلان
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* List */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-6">
                        <Bell className="w-5 h-5 text-gray-600" />
                        لیست اعلان‌ها
                    </h3>
                    
                    {isLoadingList ? (
                        <div className="flex justify-center py-10">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : notices.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-200 text-gray-400">
                            اعلان فعالی وجود ندارد
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {notices.map((notice) => (
                                <div 
                                    key={notice.id} 
                                    className={`
                                        bg-white rounded-xl shadow-sm border border-gray-100 p-4 transition-all hover:shadow-md
                                        flex flex-col sm:flex-row sm:items-center justify-between gap-4
                                        ${!notice.isVisible ? 'opacity-60 bg-gray-50' : ''}
                                    `}
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`
                                                px-2 py-0.5 rounded text-xs font-medium
                                                ${notice.type === 'banner' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}
                                            `}>
                                                {notice.type === 'banner' ? 'بنر' : 'اطلاعیه'}
                                            </span>
                                            {!notice.isVisible && (
                                                <span className="bg-gray-200 text-gray-600 px-2 py-0.5 rounded text-xs">مخفی</span>
                                            )}
                                        </div>
                                        <h4 className="font-bold text-gray-800 mb-1">{notice.title}</h4>
                                        <p className="text-sm text-gray-600 line-clamp-2">{notice.content}</p>
                                        
                                        {notice.imageUrl && (
                                            <a 
                                                href={notice.imageUrl} 
                                                target="_blank" 
                                                rel="noreferrer" 
                                                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline mt-2"
                                            >
                                                <ImageIcon size={12} />
                                                مشاهده تصویر
                                            </a>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2 sm:border-r sm:pr-4 sm:border-gray-100">
                                        <button
                                            onClick={() => handleDelete(notice.id)}
                                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
