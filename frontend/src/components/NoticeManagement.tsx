'use client';

import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Trash2, Plus, Image as ImageIcon, Bell, CheckSquare, Square, ExternalLink, Edit2, Upload, Calendar, Search, Filter, Save, X } from 'lucide-react';
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

interface Notice {
    id: number;
    title: string;
    content: string;
    type: 'banner' | 'announcement';
    imageUrl?: string;
    isVisible: boolean;
    priority: number;
    startDate?: string;
    endDate?: string;
    targetRoles?: string[];
    createdAt: string;
}

const ROLES = [
    { value: 'student', label: 'دانشجویان' },
    { value: 'teacher', label: 'اساتید' },
    { value: 'manager', label: 'مدیران' },
    { value: 'admin', label: 'مدیر کل' },
];

export default function NoticeManagement() {
    const [notices, setNotices] = useState<Notice[]>([]);
    const [filteredNotices, setFilteredNotices] = useState<Notice[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Form State
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        type: 'announcement' as 'banner' | 'announcement',
        imageUrl: '',
        isVisible: true,
        priority: 0,
        startDate: null as any,
        endDate: null as any,
        targetRoles: [] as string[]
    });

    const [loading, setLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isLoadingList, setIsLoadingList] = useState(true);

    useEffect(() => {
        fetchNotices();
    }, []);

    useEffect(() => {
        if (!searchQuery) {
            setFilteredNotices(notices);
        } else {
            const lower = searchQuery.toLowerCase();
            setFilteredNotices(notices.filter(n => 
                n.title.toLowerCase().includes(lower) || 
                n.content?.toLowerCase().includes(lower)
            ));
        }
    }, [searchQuery, notices]);

    const fetchNotices = async () => {
        try {
            setIsLoadingList(true);
            const response = await api.get('/notices/admin');
            setNotices(response.data);
            setFilteredNotices(response.data);
        } catch (error) {
            console.error('Error fetching notices:', error);
        } finally {
            setIsLoadingList(false);
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            content: '',
            type: 'announcement',
            imageUrl: '',
            isVisible: true,
            priority: 0,
            startDate: null,
            endDate: null,
            targetRoles: []
        });
        setIsEditing(false);
        setEditId(null);
    };

    const handleEdit = (notice: Notice) => {
        setFormData({
            title: notice.title,
            content: notice.content || '',
            type: notice.type,
            imageUrl: notice.imageUrl || '',
            isVisible: notice.isVisible,
            priority: notice.priority || 0,
            startDate: notice.startDate ? new Date(notice.startDate) : null,
            endDate: notice.endDate ? new Date(notice.endDate) : null,
            targetRoles: notice.targetRoles || []
        });
        setIsEditing(true);
        setEditId(notice.id);
        
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append('file', file);

        try {
            setIsUploading(true);
            const response = await api.post('/files/upload', uploadData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFormData(prev => ({ ...prev, imageUrl: response.data.url }));
        } catch (error) {
            console.error('Upload failed:', error);
            alert('آپلود تصویر با خطا مواجه شد');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const payload = {
            ...formData,
            startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
            endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
        };

        try {
            if (isEditing && editId) {
                await api.patch(`/notices/${editId}`, payload);
            } else {
                await api.post('/notices', payload);
            }
            resetForm();
            fetchNotices();
        } catch (error) {
            console.error('Error saving notice:', error);
            alert('خطا در ذخیره اعلان');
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

    const toggleVisibility = async (notice: Notice) => {
        try {
            await api.patch(`/notices/${notice.id}`, { isVisible: !notice.isVisible });
            fetchNotices(); // Refresh to update list
        } catch (error) {
            console.error('Error toggling visibility:', error);
        }
    };

    const toggleRole = (role: string) => {
        setFormData(prev => {
            const roles = prev.targetRoles || [];
            if (roles.includes(role)) {
                return { ...prev, targetRoles: roles.filter(r => r !== role) };
            } else {
                return { ...prev, targetRoles: [...roles, role] };
            }
        });
    };

    return (
        <div className="space-y-8 pb-10">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">مدیریت تابلو اعلانات</h2>
                    <p className="text-gray-500 text-sm mt-1">ایجاد و مدیریت اطلاعیه‌ها، بنرها و زمان‌بندی نمایش</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form Section */}
                <div className="lg:col-span-4 h-fit">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-4">
                        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                            {isEditing ? <Edit2 className="w-5 h-5 text-orange-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
                            {isEditing ? 'ویرایش اعلان' : 'افزودن اعلان جدید'}
                        </h3>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Title */}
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

                            {/* Type & Priority */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نوع</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                    >
                                        <option value="announcement">اطلاعیه</option>
                                        <option value="banner">بنر تصویری</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">اولویت</label>
                                    <input
                                        type="number"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Image Upload for Banner */}
                            {formData.type === 'banner' && (
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700">تصویر بنر</label>
                                    
                                    <div className="flex items-center gap-2">
                                        <label className="flex-1 cursor-pointer bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 text-gray-600 text-sm">
                                            <Upload size={16} />
                                            {isUploading ? 'در حال آپلود...' : 'آپلود تصویر'}
                                            <input 
                                                type="file" 
                                                accept="image/*" 
                                                className="hidden" 
                                                onChange={handleFileUpload}
                                                disabled={isUploading}
                                            />
                                        </label>
                                    </div>
                                    
                                    <input
                                        type="url"
                                        value={formData.imageUrl}
                                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                        placeholder="یا لینک تصویر را وارد کنید"
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm text-left dir-ltr"
                                    />

                                    {formData.imageUrl && (
                                        <div className="relative aspect-video rounded-lg overflow-hidden border border-gray-200 mt-2">
                                            <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Content */}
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

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ شروع</label>
                                    <DatePicker
                                        calendar={persian}
                                        locale={persian_fa}
                                        value={formData.startDate}
                                        onChange={(date) => setFormData({...formData, startDate: date})}
                                        inputClass="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                                        placeholder="انتخاب کنید"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ پایان</label>
                                    <DatePicker
                                        calendar={persian}
                                        locale={persian_fa}
                                        value={formData.endDate}
                                        onChange={(date) => setFormData({...formData, endDate: date})}
                                        inputClass="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                                        placeholder="انتخاب کنید"
                                    />
                                </div>
                            </div>

                            {/* Target Audience */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">مخاطبان</label>
                                <div className="flex flex-wrap gap-2">
                                    {ROLES.map(role => (
                                        <div 
                                            key={role.value}
                                            onClick={() => toggleRole(role.value)}
                                            className={`
                                                px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all border select-none
                                                ${(formData.targetRoles || []).includes(role.value)
                                                    ? 'bg-blue-100 text-blue-700 border-blue-200'
                                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                                }
                                            `}
                                        >
                                            {role.label}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Visibility */}
                            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setFormData({ ...formData, isVisible: !formData.isVisible })}>
                                <div className={`
                                    w-5 h-5 rounded border flex items-center justify-center transition-colors
                                    ${formData.isVisible ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}
                                `}>
                                    {formData.isVisible && <CheckSquare className="w-4 h-4 text-white" />}
                                </div>
                                <span className="text-sm text-gray-700 select-none">نمایش عمومی</span>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2 pt-2">
                                {isEditing && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2"
                                    >
                                        <X size={20} />
                                        انصراف
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={loading || isUploading}
                                    className={`
                                        flex-1 text-white font-medium py-2.5 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2
                                        ${isEditing ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'}
                                        disabled:opacity-70 disabled:cursor-not-allowed
                                    `}
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            {isEditing ? <Save size={20} /> : <Plus size={20} />}
                                            {isEditing ? 'ذخیره تغییرات' : 'افزودن اعلان'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* List Section */}
                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-col sm:flex-row gap-4 items-center justify-between sticky top-4 z-10">
                        <div className="flex items-center gap-2 text-gray-800 font-bold">
                            <Bell className="w-5 h-5 text-gray-600" />
                            لیست اعلان‌ها
                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full text-xs">{filteredNotices.length}</span>
                        </div>
                        
                        <div className="relative w-full sm:w-64">
                            <input
                                type="text"
                                placeholder="جستجو..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                            <Search className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>
                    
                    {isLoadingList ? (
                        <div className="flex justify-center py-10">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : filteredNotices.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-200 text-gray-400">
                            اعلان فعالی یافت نشد
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredNotices.map((notice) => (
                                <div 
                                    key={notice.id} 
                                    className={`
                                        bg-white rounded-xl shadow-sm border border-gray-100 p-4 transition-all hover:shadow-md
                                        flex flex-col gap-4 relative overflow-hidden
                                        ${!notice.isVisible ? 'opacity-75 bg-gray-50' : ''}
                                        ${editId === notice.id ? 'ring-2 ring-orange-500' : ''}
                                    `}
                                >
                                    {/* Quick Actions Row */}
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                <span className={`
                                                    px-2 py-0.5 rounded text-xs font-medium
                                                    ${notice.type === 'banner' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}
                                                `}>
                                                    {notice.type === 'banner' ? 'بنر' : 'اطلاعیه'}
                                                </span>
                                                {notice.priority > 0 && (
                                                    <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded text-xs">
                                                        اولویت: {notice.priority}
                                                    </span>
                                                )}
                                                
                                                {/* Audience Tags */}
                                                {notice.targetRoles?.map(role => (
                                                    <span key={role} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs border border-gray-200">
                                                        {ROLES.find(r => r.value === role)?.label || role}
                                                    </span>
                                                ))}
                                            </div>

                                            <h4 className="font-bold text-gray-800 text-lg mb-1">{notice.title}</h4>
                                            
                                            {notice.content && (
                                                <p className="text-sm text-gray-600 line-clamp-2 mb-2">{notice.content}</p>
                                            )}

                                            <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                                                {notice.startDate && (
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        از {new Date(notice.startDate).toLocaleDateString('fa-IR')}
                                                    </span>
                                                )}
                                                {notice.endDate && (
                                                    <span className="flex items-center gap-1">
                                                        تا {new Date(notice.endDate).toLocaleDateString('fa-IR')}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {notice.imageUrl && (
                                            <div className="w-24 h-16 rounded-lg border border-gray-200 overflow-hidden flex-shrink-0 bg-gray-100">
                                                <img src={notice.imageUrl} alt={notice.title} className="w-full h-full object-cover" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Toolbar */}
                                    <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-1">
                                        <div 
                                            className="flex items-center gap-2 cursor-pointer"
                                            onClick={() => toggleVisibility(notice)}
                                        >
                                            <div className={`
                                                w-8 h-4 rounded-full relative transition-colors
                                                ${notice.isVisible ? 'bg-green-500' : 'bg-gray-300'}
                                            `}>
                                                <div className={`
                                                    absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all
                                                    ${notice.isVisible ? 'left-0.5' : 'right-0.5'}
                                                `} />
                                            </div>
                                            <span className="text-xs text-gray-500">
                                                {notice.isVisible ? 'فعال' : 'غیرفعال'}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => handleEdit(notice)}
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1 text-xs"
                                                title="ویرایش"
                                            >
                                                <Edit2 size={14} />
                                                ویرایش
                                            </button>
                                            <div className="w-px h-4 bg-gray-200 mx-1" />
                                            <button
                                                onClick={() => handleDelete(notice.id)}
                                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1 text-xs"
                                                title="حذف"
                                            >
                                                <Trash2 size={14} />
                                                حذف
                                            </button>
                                        </div>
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
