'use client';

import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { useToast } from '../../../components/ui/toast';
import { Save, Upload, Loader2, School } from 'lucide-react';

export default function SchoolSettingsPage() {
    const { showToast } = useToast();
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    const [settings, setSettings] = useState({
        schoolName: '',
        schoolDescription: '',
        logoUrl: '',
        faviconUrl: '',
        address: '',
        phone: '',
        email: '',
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/school/settings');
            // Convert array/object from backend to our state form
            const backendSettings = response.data || {};
            setSettings(prev => ({ ...prev, ...backendSettings }));
        } catch (error) {
            console.error('Failed to fetch settings:', error);
            showToast('خطا در دریافت تنظیمات', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await api.patch('/school/settings', settings);
            showToast('تنظیمات با موفقیت ذخیره شد', 'success');
        } catch (error) {
            console.error('Failed to save settings:', error);
            showToast('خطا در ذخیره تنظیمات', 'error');
        } finally {
            setIsSaving(false);
        }
    };

    const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        setIsUploading(true);
        try {
            const response = await api.post('/school/settings/logo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setSettings(prev => ({ ...prev, logoUrl: response.data.logoUrl }));
            showToast('لوگو با موفقیت آپلود شد', 'success');
        } catch (error) {
            console.error('Failed to upload logo:', error);
            showToast('خطا در آپلود لوگو', 'error');
        } finally {
            setIsUploading(false);
        }
    };

    const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        setIsUploading(true);
        try {
            const response = await api.post('/school/settings/favicon', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setSettings(prev => ({ ...prev, faviconUrl: response.data.faviconUrl }));
            showToast('فاوآیکون با موفقیت آپلود شد', 'success');
        } catch (error) {
            console.error('Failed to upload favicon:', error);
            showToast('خطا در آپلود فاوآیکون', 'error');
        } finally {
            setIsUploading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-8">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                    <School size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">تنظیمات مدرسه</h1>
                    <p className="text-gray-500">مدیریت اطلاعات عمومی و لوگوی مدرسه</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Logo & Favicon Section */}
                <div className="md:col-span-1 space-y-4">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                        <label className="block text-sm font-medium text-gray-700 mb-4">لوگوی مدرسه</label>
                        <div className="relative w-40 h-40 mx-auto mb-4 bg-gray-50 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden group">
                            {settings.logoUrl ? (
                                <img 
                                    src={api.defaults.baseURL?.replace('/api', '') + settings.logoUrl} 
                                    alt="School Logo" 
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <School className="text-gray-300" size={48} />
                            )}
                            
                            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <Upload size={24} className="mb-2" />
                                <span className="text-xs">تغییر لوگو</span>
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={handleLogoUpload}
                                    disabled={isUploading}
                                />
                            </label>
                        </div>
                        <p className="text-xs text-gray-500">فرمت‌های مجاز: JPG, PNG, GIF</p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center">
                        <label className="block text-sm font-medium text-gray-700 mb-4">فاوآیکون (Favicon)</label>
                        <div className="relative w-24 h-24 mx-auto mb-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden group">
                            {settings.faviconUrl ? (
                                <img 
                                    src={api.defaults.baseURL?.replace('/api', '') + settings.faviconUrl} 
                                    alt="School Favicon" 
                                    className="w-16 h-16 object-contain"
                                />
                            ) : (
                                <div className="text-gray-300 font-bold text-xs">Favicon</div>
                            )}
                            
                            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <Upload size={20} className="mb-1" />
                                <span className="text-[10px]">تغییر</span>
                                <input 
                                    type="file" 
                                    accept="image/*,.ico" 
                                    className="hidden" 
                                    onChange={handleFaviconUpload}
                                    disabled={isUploading}
                                />
                            </label>
                        </div>
                        <p className="text-xs text-gray-500">فرمت‌های مجاز: ICO, PNG</p>
                    </div>
                </div>

                {/* Form Section */}
                <div className="md:col-span-2">
                    <form onSubmit={handleSave} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">نام مدرسه</label>
                                <input
                                    type="text"
                                    value={settings.schoolName}
                                    onChange={(e) => setSettings({ ...settings, schoolName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                    placeholder="مثال: دبیرستان خاتم"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">تلفن تماس</label>
                                <input
                                    type="text"
                                    value={settings.phone}
                                    onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all dir-ltr text-right"
                                    placeholder="021-..."
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">توضیحات کوتاه (زیرعنوان)</label>
                            <input
                                type="text"
                                value={settings.schoolDescription}
                                onChange={(e) => setSettings({ ...settings, schoolDescription: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="مثال: دوره اول و دوم متوسطه پسرانه"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">آدرس ایمیل</label>
                            <input
                                type="email"
                                value={settings.email}
                                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all dir-ltr"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">آدرس</label>
                            <textarea
                                value={settings.address}
                                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
                            />
                        </div>

                        <div className="pt-4 flex justify-end">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
                            >
                                {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                                ذخیره تغییرات
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

