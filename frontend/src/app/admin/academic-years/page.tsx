'use client';

import { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { Plus, Edit2, Check, X, Calendar as CalendarIcon, Trash2 } from 'lucide-react';
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

interface AcademicYear {
    id: string;
    title: string;
    isCurrent: boolean;
    startDate: string;
    endDate: string;
}

export default function AcademicYearsPage() {
    const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newYear, setNewYear] = useState({ title: '', startDate: '', endDate: '', isCurrent: false });
    const [editYear, setEditYear] = useState({ title: '', startDate: '', endDate: '', isCurrent: false });

    useEffect(() => {
        fetchAcademicYears();
    }, []);

    const fetchAcademicYears = async () => {
        try {
            const response = await api.get('/school/academic-years');
            setAcademicYears(response.data);
        } catch (error) {
            console.error('Failed to fetch academic years', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                ...newYear,
                startDate: newYear.startDate || undefined,
                endDate: newYear.endDate || undefined
            };
            await api.post('/school/academic-years', payload);
            setNewYear({ title: '', startDate: '', endDate: '', isCurrent: false });
            setIsCreating(false);
            fetchAcademicYears();
        } catch (error: any) {
            console.error('Failed to create academic year', error);
            const message = error.response?.data?.message || 'Failed to create academic year';
            alert(Array.isArray(message) ? message.join('\n') : message);
        }
    };

    const handleEdit = (year: AcademicYear) => {
        setEditingId(year.id);
        setEditYear({
            title: year.title,
            startDate: year.startDate,
            endDate: year.endDate,
            isCurrent: year.isCurrent
        });
    };

    const handleUpdate = async (id: string) => {
        try {
            const payload = {
                ...editYear,
                startDate: editYear.startDate || undefined,
                endDate: editYear.endDate || undefined
            };
            await api.patch(`/school/academic-years/${id}`, payload);
            setEditingId(null);
            fetchAcademicYears();
        } catch (error: any) {
            console.error('Failed to update academic year', error);
            const message = error.response?.data?.message || 'Failed to update academic year';
            alert(Array.isArray(message) ? message.join('\n') : message);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('آیا مطمئن هستید که می‌خواهید این سال تحصیلی را حذف کنید؟')) return;
        
        try {
            await api.delete(`/school/academic-years/${id}`);
            fetchAcademicYears();
        } catch (error: any) {
            console.error('Failed to delete academic year', error);
            const message = error.response?.data?.message || 'Failed to delete academic year';
            alert(Array.isArray(message) ? message.join('\n') : message);
        }
    };

    const handleToggleActive = async (id: string, currentStatus: boolean) => {
        if (currentStatus) return; // Already active
        if (!confirm('آیا مطمئن هستید که می‌خواهید این سال تحصیلی را فعال کنید؟ این کار باعث غیرفعال شدن سال جاری می‌شود.')) return;
        
        try {
            await api.patch(`/school/academic-years/${id}`, { isCurrent: true });
            fetchAcademicYears();
        } catch (error) {
             console.error('Failed to update academic year', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">مدیریت سال تحصیلی</h1>
                <button 
                    onClick={() => setIsCreating(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
                >
                    <Plus size={20} />
                    سال تحصیلی جدید
                </button>
            </div>

            {isCreating && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
                    <h2 className="text-lg font-semibold mb-4">ایجاد سال تحصیلی جدید</h2>
                    <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">عنوان سال</label>
                            <input 
                                type="text"
                                value={newYear.title}
                                onChange={(e) => setNewYear({...newYear, title: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg"
                                placeholder="مثال: ۱۴۰۳-۱۴۰۴"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ شروع</label>
                            <div className="w-full">
                                <DatePicker
                                    calendar={persian}
                                    locale={persian_fa}
                                    value={newYear.startDate ? new Date(newYear.startDate) : ""}
                                    onChange={(date: any) => setNewYear({...newYear, startDate: date ? date.toDate().toISOString() : ''})}
                                    inputClass="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="انتخاب تاریخ"
                                    containerStyle={{
                                        width: "100%"
                                    }}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ پایان</label>
                            <div className="w-full">
                                <DatePicker
                                    calendar={persian}
                                    locale={persian_fa}
                                    value={newYear.endDate ? new Date(newYear.endDate) : ""}
                                    onChange={(date: any) => setNewYear({...newYear, endDate: date ? date.toDate().toISOString() : ''})}
                                    inputClass="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="انتخاب تاریخ"
                                    containerStyle={{
                                        width: "100%"
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex items-center">
                            <label className="inline-flex items-center cursor-pointer mt-6">
                                <input 
                                    type="checkbox" 
                                    className="sr-only peer"
                                    checked={newYear.isCurrent}
                                    onChange={(e) => setNewYear({...newYear, isCurrent: e.target.checked})}
                                />
                                <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                                <span className="ms-3 text-sm font-medium text-gray-700">سال تحصیلی فعال</span>
                            </label>
                        </div>
                        <div className="flex items-end gap-2">
                             <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">ثبت</button>
                             <button type="button" onClick={() => setIsCreating(false)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">انصراف</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-right">
                    <thead className="bg-gray-50 text-gray-700">
                        <tr>
                            <th className="px-6 py-4 font-medium">عنوان</th>
                            <th className="px-6 py-4 font-medium">تاریخ شروع</th>
                            <th className="px-6 py-4 font-medium">تاریخ پایان</th>
                            <th className="px-6 py-4 font-medium">وضعیت</th>
                            <th className="px-6 py-4 font-medium">عملیات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {academicYears.map((year) => (
                            <tr key={year.id} className="hover:bg-gray-50">
                                {editingId === year.id ? (
                                    <>
                                        <td className="px-6 py-4">
                                            <input 
                                                type="text"
                                                value={editYear.title}
                                                onChange={(e) => setEditYear({...editYear, title: e.target.value})}
                                                className="w-full px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <DatePicker
                                                calendar={persian}
                                                locale={persian_fa}
                                                value={editYear.startDate ? new Date(editYear.startDate) : ""}
                                                onChange={(date: any) => setEditYear({...editYear, startDate: date ? date.toDate().toISOString() : ''})}
                                                inputClass="w-full px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="انتخاب تاریخ"
                                                containerStyle={{ width: "100%" }}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <DatePicker
                                                calendar={persian}
                                                locale={persian_fa}
                                                value={editYear.endDate ? new Date(editYear.endDate) : ""}
                                                onChange={(date: any) => setEditYear({...editYear, endDate: date ? date.toDate().toISOString() : ''})}
                                                inputClass="w-full px-2 py-1 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="انتخاب تاریخ"
                                                containerStyle={{ width: "100%" }}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <label className="inline-flex items-center cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    className="sr-only peer"
                                                    checked={editYear.isCurrent}
                                                    onChange={(e) => setEditYear({...editYear, isCurrent: e.target.checked})}
                                                />
                                                <div className="relative w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleUpdate(year.id)}
                                                    className="text-green-600 hover:text-green-800 p-1"
                                                    title="ذخیره"
                                                >
                                                    <Check size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => setEditingId(null)}
                                                    className="text-red-600 hover:text-red-800 p-1"
                                                    title="لغو"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-6 py-4 font-medium text-gray-800">{year.title}</td>
                                        <td className="px-6 py-4 text-gray-600">{year.startDate ? new Date(year.startDate).toLocaleDateString('fa-IR') : '-'}</td>
                                        <td className="px-6 py-4 text-gray-600">{year.endDate ? new Date(year.endDate).toLocaleDateString('fa-IR') : '-'}</td>
                                        <td className="px-6 py-4">
                                            {year.isCurrent ? (
                                                <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-full text-xs font-medium border border-green-200">
                                                    <Check size={12} />
                                                    فعال
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 bg-gray-50 text-gray-600 px-2 py-1 rounded-full text-xs font-medium border border-gray-200">
                                                    غیرفعال
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex gap-3 items-center">
                                                {!year.isCurrent && (
                                                    <button 
                                                        onClick={() => handleToggleActive(year.id, year.isCurrent)}
                                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                                    >
                                                        تنظیم به عنوان فعال
                                                    </button>
                                                )}
                                                <button 
                                                    onClick={() => handleEdit(year)}
                                                    className="text-amber-600 hover:text-amber-800 p-1"
                                                    title="ویرایش"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(year.id)}
                                                    className="text-red-600 hover:text-red-800 p-1"
                                                    title="حذف"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                        {academicYears.length === 0 && !isLoading && (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                    هیچ سال تحصیلی یافت نشد.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

