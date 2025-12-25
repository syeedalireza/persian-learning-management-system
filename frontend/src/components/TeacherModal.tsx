'use client';

import { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
    X, 
    Save, 
    User, 
    Mail, 
    Phone, 
    MapPin, 
    Award,
    Briefcase,
    Key,
    Calendar,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';

interface TeacherProfile {
    id: string;
    firstName: string;
    lastName: string;
    personnelCode: string;
    degree: string;
    specialization?: string;
    createdAt: string;
    updatedAt: string;
}

interface Teacher {
    id: string;
    nationalCode: string;
    email?: string;
    phone?: string;
    address?: string;
    profileImage?: string;
    isActive: boolean;
    roles: string[];
    createdAt: string;
    updatedAt: string;
    teacherProfile: TeacherProfile;
}

interface TeacherModalProps {
    isOpen: boolean;
    onClose: () => void;
    teacher: Teacher | null;
    mode: 'view' | 'edit' | 'create';
    onSuccess: () => void;
}

interface FormData {
    nationalCode: string;
    firstName: string;
    lastName: string;
    personnelCode: string;
    degree: string;
    specialization: string;
    email: string;
    phone: string;
    address: string;
    password: string;
    isActive: boolean;
}

export default function TeacherModal({ isOpen, onClose, teacher, mode, onSuccess }: TeacherModalProps) {
    const [formData, setFormData] = useState<FormData>({
        nationalCode: '',
        firstName: '',
        lastName: '',
        personnelCode: '',
        degree: '',
        specialization: '',
        email: '',
        phone: '',
        address: '',
        password: '',
        isActive: true,
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (teacher) {
            setFormData({
                nationalCode: teacher.nationalCode || '',
                firstName: teacher.teacherProfile?.firstName || '',
                lastName: teacher.teacherProfile?.lastName || '',
                personnelCode: teacher.teacherProfile?.personnelCode || '',
                degree: teacher.teacherProfile?.degree || '',
                specialization: teacher.teacherProfile?.specialization || '',
                email: teacher.email || '',
                phone: teacher.phone || '',
                address: teacher.address || '',
                password: '',
                isActive: teacher.isActive,
            });
        } else {
            // Reset for create mode
            setFormData({
                nationalCode: '',
                firstName: '',
                lastName: '',
                personnelCode: '',
                degree: '',
                specialization: '',
                email: '',
                phone: '',
                address: '',
                password: '',
                isActive: true,
            });
        }
        setErrors({});
    }, [teacher, mode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (mode === 'create') {
            // اگر کد ملی وارد شده، باید معتبر باشد
            if (formData.nationalCode && !formData.nationalCode.match(/^\d{10}$/)) {
                newErrors.nationalCode = 'کد ملی باید 10 رقم باشد';
            }
            if (!formData.password || formData.password.length < 6) {
                newErrors.password = 'رمز عبور باید حداقل 6 کاراکتر باشد';
            }
        }

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'نام الزامی است';
        }
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'نام خانوادگی الزامی است';
        }
        if (!formData.degree.trim()) {
            newErrors.degree = 'مدرک تحصیلی الزامی است';
        }

        if (formData.email && !formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            newErrors.email = 'ایمیل معتبر نیست';
        }

        if (formData.phone && !formData.phone.match(/^09\d{9}$/)) {
            newErrors.phone = 'شماره تلفن باید با 09 شروع شود و 11 رقم باشد';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            if (mode === 'create') {
                await api.post('/teachers', formData);
                alert('معلم با موفقیت ایجاد شد');
            } else if (mode === 'edit') {
                const updateData = { ...formData };
                delete (updateData as any).nationalCode; // Cannot update national code
                delete (updateData as any).password; // Don't send empty password
                
                await api.patch(`/teachers/${teacher?.id}`, updateData);
                alert('اطلاعات معلم با موفقیت به‌روزرسانی شد');
            }

            onSuccess();
        } catch (error: any) {
            console.error('Failed to save teacher', error);
            const message = error.response?.data?.message || 'خطا در ذخیره اطلاعات';
            alert(Array.isArray(message) ? message.join('\n') : message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const isViewMode = mode === 'view';
    const isCreateMode = mode === 'create';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <User className="text-blue-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                {isViewMode && 'مشاهده اطلاعات معلم'}
                                {mode === 'edit' && 'ویرایش اطلاعات معلم'}
                                {isCreateMode && 'افزودن معلم جدید'}
                            </h2>
                            {teacher && (
                                <p className="text-sm text-gray-500">
                                    {teacher.teacherProfile?.firstName} {teacher.teacherProfile?.lastName}
                                </p>
                            )}
                        </div>
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 hover:bg-white rounded-lg transition-colors"
                    >
                        <X size={24} className="text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Personal Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <User size={20} className="text-blue-600" />
                                اطلاعات شخصی
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* First Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        نام <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="علی"
                                    />
                                    {errors.firstName && (
                                        <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                                    )}
                                </div>

                                {/* Last Name */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        نام خانوادگی <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.lastName ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="محمدی"
                                    />
                                    {errors.lastName && (
                                        <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Academic Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <Award size={20} className="text-purple-600" />
                                اطلاعات تحصیلی
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Degree */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        مدرک تحصیلی <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="degree"
                                        value={formData.degree}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.degree ? 'border-red-500' : 'border-gray-300'}`}
                                    >
                                        <option value="">انتخاب کنید</option>
                                        <option value="کارشناسی">کارشناسی</option>
                                        <option value="کارشناسی ارشد">کارشناسی ارشد</option>
                                        <option value="دکتری">دکتری</option>
                                        <option value="فوق دکتری">فوق دکتری</option>
                                    </select>
                                    {errors.degree && (
                                        <p className="mt-1 text-sm text-red-600">{errors.degree}</p>
                                    )}
                                </div>

                                {/* Specialization */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        رشته تخصصی
                                    </label>
                                    <input
                                        type="text"
                                        name="specialization"
                                        value={formData.specialization}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        }`}
                                        placeholder="ریاضیات، فیزیک، ادبیات و..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <Phone size={20} className="text-green-600" />
                                اطلاعات تماس
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Email */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Mail className="inline ml-1" size={16} />
                                        ایمیل
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dir-ltr text-right ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="teacher@example.com"
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                                    )}
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Phone className="inline ml-1" size={16} />
                                        شماره تماس
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dir-ltr text-right ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="09123456789"
                                        maxLength={11}
                                    />
                                    {errors.phone && (
                                        <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                                    )}
                                </div>

                                {/* Address */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <MapPin className="inline ml-1" size={16} />
                                        آدرس
                                    </label>
                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        rows={2}
                                        className={`w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        }`}
                                        placeholder="آدرس محل سکونت"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Optional Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <Briefcase size={20} className="text-gray-600" />
                                اطلاعات اضافی (اختیاری)
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* National Code */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        کد ملی
                                    </label>
                                    <input
                                        type="text"
                                        name="nationalCode"
                                        value={formData.nationalCode}
                                        onChange={handleChange}
                                        disabled={isViewMode || !isCreateMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode || !isCreateMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.nationalCode ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="1234567890"
                                        maxLength={10}
                                    />
                                    {errors.nationalCode && (
                                        <p className="mt-1 text-sm text-red-600">{errors.nationalCode}</p>
                                    )}
                                </div>

                                {/* Personnel Code */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        کد پرسنلی
                                    </label>
                                    <input
                                        type="text"
                                        name="personnelCode"
                                        value={formData.personnelCode}
                                        onChange={handleChange}
                                        disabled={isViewMode}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            isViewMode ? 'bg-gray-50 cursor-not-allowed' : ''
                                        } ${errors.personnelCode ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="T-10001"
                                    />
                                    {errors.personnelCode && (
                                        <p className="mt-1 text-sm text-red-600">{errors.personnelCode}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Password (Create mode only) */}
                        {isCreateMode && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                    <Key size={20} className="text-amber-600" />
                                    اطلاعات ورود
                                </h3>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        رمز عبور <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                            errors.password ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                        placeholder="حداقل 6 کاراکتر"
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-sm text-red-600">{errors.password}</p>
                                    )}
                                    <p className="mt-1 text-xs text-gray-500">
                                        رمز عبور پیش‌فرض در صورت خالی بودن: 123456
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Status (Edit mode only) */}
                        {mode === 'edit' && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                    <CheckCircle2 size={20} className="text-green-600" />
                                    وضعیت
                                </h3>
                                
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        name="isActive"
                                        checked={formData.isActive}
                                        onChange={handleChange}
                                        className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                                    />
                                    <span className="text-sm font-medium text-gray-700">
                                        حساب کاربری فعال است
                                    </span>
                                </label>
                            </div>
                        )}

                        {/* Metadata (View mode only) */}
                        {isViewMode && teacher && (
                            <div className="space-y-4 pt-4 border-t border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                    <Calendar size={20} className="text-gray-600" />
                                    اطلاعات سیستمی
                                </h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500">تاریخ ایجاد:</span>
                                        <span className="mr-2 font-medium">
                                            {new Date(teacher.createdAt).toLocaleDateString('fa-IR')}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">آخرین بروزرسانی:</span>
                                        <span className="mr-2 font-medium">
                                            {new Date(teacher.updatedAt).toLocaleDateString('fa-IR')}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </form>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                    >
                        {isViewMode ? 'بستن' : 'انصراف'}
                    </button>
                    
                    {!isViewMode && (
                        <button
                            type="submit"
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                                    در حال ذخیره...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    {isCreateMode ? 'ایجاد معلم' : 'ذخیره تغییرات'}
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

