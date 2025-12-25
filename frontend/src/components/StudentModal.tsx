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
    Users,
    GraduationCap,
    Clock,
    AlertTriangle,
    FileText
} from 'lucide-react';

interface StudentProfile {
    id: string;
    firstName: string;
    lastName: string;
    fatherName: string;
    major: string;
    studentCode: string;
    parentPhone: string;
}

interface Student {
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
    studentProfile: StudentProfile;
}

interface StudentModalProps {
    isOpen: boolean;
    onClose: () => void;
    student: Student | null;
    mode: 'view' | 'edit' | 'create';
    onSuccess: () => void;
}

interface FormData {
    nationalCode: string;
    firstName: string;
    lastName: string;
    fatherName: string;
    major: string;
    studentCode: string;
    parentPhone: string;
    phone: string;
    address: string;
    password: string;
    isActive: boolean;
}

type Tab = 'profile' | 'grades' | 'schedule' | 'discipline';

export default function StudentModal({ isOpen, onClose, student, mode, onSuccess }: StudentModalProps) {
    const [activeTab, setActiveTab] = useState<Tab>('profile');
    const [formData, setFormData] = useState<FormData>({
        nationalCode: '',
        firstName: '',
        lastName: '',
        fatherName: '',
        major: '',
        studentCode: '',
        parentPhone: '',
        phone: '',
        address: '',
        password: '',
        isActive: true,
    });

    const [loading, setLoading] = useState(false);
    const [grades, setGrades] = useState<any[]>([]);
    const [schedule, setSchedule] = useState<any[]>([]);
    const [disciplineLogs, setDisciplineLogs] = useState<any[]>([]);
    const [loadingData, setLoadingData] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (student) {
            setFormData({
                nationalCode: student.nationalCode || '',
                firstName: student.studentProfile?.firstName || '',
                lastName: student.studentProfile?.lastName || '',
                fatherName: student.studentProfile?.fatherName || '',
                major: student.studentProfile?.major || '',
                studentCode: student.studentProfile?.studentCode || '',
                parentPhone: student.studentProfile?.parentPhone || '',
                phone: student.phone || '',
                address: student.address || '',
                password: '',
                isActive: student.isActive,
            });
        } else {
            setFormData({
                nationalCode: '',
                firstName: '',
                lastName: '',
                fatherName: '',
                major: '',
                studentCode: '',
                parentPhone: '',
                phone: '',
                address: '',
                password: '',
                isActive: true,
            });
        }
        setErrors({});
        setActiveTab('profile');
    }, [student, mode]);

    useEffect(() => {
        if (!student || activeTab === 'profile') return;

        const fetchData = async () => {
            setLoadingData(true);
            try {
                if (activeTab === 'grades') {
                    const res = await api.get(`/school/grades/student/${student.id}`);
                    setGrades(res.data);
                } else if (activeTab === 'schedule') {
                    const res = await api.get(`/school/schedules/student/${student.id}`);
                    setSchedule(res.data);
                } else if (activeTab === 'discipline') {
                    const res = await api.get(`/school/discipline/student/${student.id}`);
                    setDisciplineLogs(res.data);
                }
            } catch (error) {
                console.error(`Failed to fetch ${activeTab}`, error);
            } finally {
                setLoadingData(false);
            }
        };

        fetchData();
    }, [activeTab, student]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));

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
            if (formData.nationalCode && !formData.nationalCode.match(/^\d{10}$/)) {
                newErrors.nationalCode = 'کد ملی باید 10 رقم باشد';
            }
        }

        if (!formData.firstName.trim()) newErrors.firstName = 'نام الزامی است';
        if (!formData.lastName.trim()) newErrors.lastName = 'نام خانوادگی الزامی است';
        if (!formData.fatherName.trim()) newErrors.fatherName = 'نام پدر الزامی است';
        if (!formData.major.trim()) newErrors.major = 'رشته تحصیلی الزامی است';
        if (!formData.parentPhone.match(/^09\d{9}$/)) newErrors.parentPhone = 'شماره موبایل والدین معتبر نیست';

        if (formData.phone && !formData.phone.match(/^09\d{9}$/)) {
            newErrors.phone = 'شماره موبایل دانش‌آموز معتبر نیست';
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
                await api.post('/users/students', formData);
                alert('دانش‌آموز با موفقیت ایجاد شد');
            } else if (mode === 'edit') {
                 const updateData = { ...formData };
                 delete (updateData as any).nationalCode; 
                 delete (updateData as any).password;
                 
                await api.patch(`/users/${student?.id}`, updateData);
                alert('اطلاعات دانش‌آموز بروزرسانی شد');
            }

            onSuccess();
        } catch (error: any) {
            console.error('Failed to save student', error);
            const message = error.response?.data?.message || 'خطا در ذخیره اطلاعات';
            alert(Array.isArray(message) ? message.join('\n') : message);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const isViewMode = mode === 'view';
    const isCreateMode = mode === 'create';

    const renderGradesTab = () => (
        <div className="overflow-x-auto">
            {loadingData ? (
                <div className="text-center py-8">در حال بارگذاری نمرات...</div>
            ) : grades.length === 0 ? (
                <div className="text-center py-8 text-gray-500">هیچ نمره‌ای ثبت نشده است</div>
            ) : (
                <table className="w-full text-right text-sm">
                    <thead className="bg-gray-50 text-gray-600 font-medium border-b">
                        <tr>
                            <th className="px-4 py-3">درس</th>
                            <th className="px-4 py-3">عنوان</th>
                            <th className="px-4 py-3">نمره</th>
                            <th className="px-4 py-3">تاریخ</th>
                            <th className="px-4 py-3">توضیحات</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {grades.map((grade) => (
                            <tr key={grade.id}>
                                <td className="px-4 py-3">{grade.course?.title || grade.subject || '-'}</td>
                                <td className="px-4 py-3">{grade.title}</td>
                                <td className="px-4 py-3 font-bold text-gray-800">
                                    <span className={grade.score < 10 ? 'text-red-600' : 'text-green-600'}>
                                        {grade.score}
                                    </span>
                                    <span className="text-gray-400 text-xs mx-1">/ {grade.maxScore}</span>
                                </td>
                                <td className="px-4 py-3">{new Date(grade.date).toLocaleDateString('fa-IR')}</td>
                                <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{grade.description || '-'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );

    const renderScheduleTab = () => (
        <div className="space-y-4">
            {loadingData ? (
                <div className="text-center py-8">در حال بارگذاری برنامه هفتگی...</div>
            ) : schedule.length === 0 ? (
                <div className="text-center py-8 text-gray-500">برنامه هفتگی یافت نشد</div>
            ) : (
                <div className="grid grid-cols-1 gap-3">
                    {schedule.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                    <Clock size={18} />
                                </div>
                                <div>
                                    <div className="font-medium text-gray-800">{item.dayOfWeek}</div>
                                    <div className="text-sm text-gray-500">{item.startTime} تا {item.endTime}</div>
                                </div>
                            </div>
                            <div className="text-left">
                                <div className="font-bold text-gray-700">{item.course?.title || item.subject}</div>
                                <div className="text-xs text-gray-500">{item.teacher?.firstName} {item.teacher?.lastName}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const renderDisciplineTab = () => (
        <div className="space-y-4">
             {loadingData ? (
                <div className="text-center py-8">در حال بارگذاری سوابق انضباطی...</div>
            ) : disciplineLogs.length === 0 ? (
                <div className="text-center py-8 text-gray-500">هیچ مورد انضباطی ثبت نشده است</div>
            ) : (
                <div className="space-y-3">
                    {disciplineLogs.map((log) => (
                        <div key={log.id} className="p-4 bg-red-50 border border-red-100 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-bold text-red-700 flex items-center gap-2">
                                    <AlertTriangle size={16} />
                                    {log.type === 'absence' ? 'غیبت' : 
                                     log.type === 'delay' ? 'تاخیر' : 
                                     log.type === 'behavioral' ? 'نظم و رفتار' : 'سایر'}
                                </span>
                                <span className="text-sm text-gray-500">{new Date(log.createdAt).toLocaleDateString('fa-IR')}</span>
                            </div>
                            <p className="text-sm text-gray-700">{log.description}</p>
                            {log.scoreDeduction > 0 && (
                                <div className="mt-2 text-xs font-medium text-red-600">
                                    کسر نمره: {log.scoreDeduction}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="text-blue-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                {isViewMode && 'مشاهده پرونده دانش‌آموز'}
                                {mode === 'edit' && 'ویرایش پرونده دانش‌آموز'}
                                {isCreateMode && 'ثبت‌نام دانش‌آموز جدید'}
                            </h2>
                            {student && (
                                <p className="text-sm text-gray-500">
                                    {student.studentProfile?.firstName} {student.studentProfile?.lastName}
                                </p>
                            )}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors">
                        <X size={24} className="text-gray-500" />
                    </button>
                </div>

                {/* Tabs */}
                {!isCreateMode && (
                    <div className="flex border-b border-gray-200 px-6">
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                                activeTab === 'profile' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <User size={18} /> مشخصات فردی
                        </button>
                        <button
                            onClick={() => setActiveTab('grades')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                                activeTab === 'grades' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <GraduationCap size={18} /> کارنامه و نمرات
                        </button>
                        <button
                            onClick={() => setActiveTab('schedule')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                                activeTab === 'schedule' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <Calendar size={18} /> برنامه هفتگی
                        </button>
                        <button
                            onClick={() => setActiveTab('discipline')}
                            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                                activeTab === 'discipline' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <FileText size={18} /> موارد انضباطی
                        </button>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === 'profile' ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <User size={20} className="text-blue-600" />
                                اطلاعات هویتی
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">نام <span className="text-red-500">*</span></label>
                                    <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">نام خانوادگی <span className="text-red-500">*</span></label>
                                    <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">نام پدر <span className="text-red-500">*</span></label>
                                    <input type="text" name="fatherName" value={formData.fatherName} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">کد ملی (نام کاربری) <span className="text-red-500">*</span></label>
                                    <input type="text" name="nationalCode" value={formData.nationalCode} onChange={handleChange} disabled={!isCreateMode} className="w-full px-4 py-2.5 border rounded-lg" maxLength={10} />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <Award size={20} className="text-purple-600" />
                                اطلاعات تحصیلی
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">رشته تحصیلی <span className="text-red-500">*</span></label>
                                    <input type="text" name="major" value={formData.major} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg" placeholder="مثال: علوم تجربی" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">کد دانش‌آموزی (سناد)</label>
                                    <input type="text" name="studentCode" value={formData.studentCode} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg" />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <Phone size={20} className="text-green-600" />
                                اطلاعات تماس
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">شماره موبایل دانش‌آموز</label>
                                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg text-right dir-ltr" maxLength={11} placeholder="09..." />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">شماره موبایل والدین (جهت اطلاع‌رسانی) <span className="text-red-500">*</span></label>
                                    <input type="tel" name="parentPhone" value={formData.parentPhone} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg text-right dir-ltr" maxLength={11} placeholder="09..." />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">آدرس منزل</label>
                                    <textarea name="address" value={formData.address} onChange={handleChange} disabled={isViewMode} rows={2} className="w-full px-4 py-2.5 border rounded-lg" />
                                </div>
                            </div>
                        </div>

                        {isCreateMode && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                    <Key size={20} className="text-amber-600" />
                                    اطلاعات ورود
                                </h3>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">رمز عبور</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full px-4 py-2.5 border rounded-lg" placeholder="پیش‌فرض: کد ملی" />
                                </div>
                            </div>
                        )}
                        </form>
                    ) : activeTab === 'grades' ? renderGradesTab() 
                      : activeTab === 'schedule' ? renderScheduleTab()
                      : renderDisciplineTab()
                    }
                </div>

                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
                    <button onClick={onClose} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                        {isViewMode ? 'بستن' : 'انصراف'}
                    </button>
                    {!isViewMode && activeTab === 'profile' && (
                        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                            {loading ? 'در حال ذخیره...' : (isCreateMode ? 'ثبت‌نام دانش‌آموز' : 'ذخیره تغییرات')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
