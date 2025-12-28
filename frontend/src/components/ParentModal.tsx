'use client';

import { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
    X, 
    Save, 
    User, 
    Phone, 
    MapPin, 
    Key,
    Users,
    Trash2,
    Plus,
    Search
} from 'lucide-react';

interface Student {
    id: string;
    nationalCode: string;
    studentProfile?: {
        firstName: string;
        lastName: string;
    };
}

interface Parent {
    id: string;
    nationalCode: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    isActive: boolean;
    children?: Student[];
}

interface ParentModalProps {
    isOpen: boolean;
    onClose: () => void;
    parent: Parent | null;
    mode: 'view' | 'edit' | 'create';
    onSuccess: () => void;
}

interface FormData {
    nationalCode: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    password: string;
    isActive: boolean;
}

export default function ParentModal({ isOpen, onClose, parent, mode, onSuccess }: ParentModalProps) {
    const [formData, setFormData] = useState<FormData>({
        nationalCode: '',
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        password: '',
        isActive: true,
    });

    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    
    // For managing children
    const [children, setChildren] = useState<Student[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Student[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        if (parent) {
            setFormData({
                nationalCode: parent.nationalCode || '',
                firstName: parent.firstName || '',
                lastName: parent.lastName || '',
                phone: parent.phone || '',
                address: parent.address || '',
                password: '',
                isActive: parent.isActive,
            });
            setChildren(parent.children || []);
        } else {
            setFormData({
                nationalCode: '',
                firstName: '',
                lastName: '',
                phone: '',
                address: '',
                password: '',
                isActive: true,
            });
            setChildren([]);
        }
        setErrors({});
        setSearchResults([]);
        setSearchQuery('');
    }, [parent, mode]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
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
        if (formData.phone && !formData.phone.match(/^09\d{9}$/)) {
            newErrors.phone = 'شماره موبایل معتبر نیست';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const searchStudents = async () => {
        if (!searchQuery.trim()) return;
        
        setIsSearching(true);
        try {
            const res = await api.get('/users/students', {
                params: { search: searchQuery, limit: 5 }
            });
            // Filter out already added children
            const newResults = res.data.items.filter((s: Student) => 
                !children.some(c => c.id === s.id)
            );
            setSearchResults(newResults);
        } catch (error) {
            console.error('Failed to search students', error);
        } finally {
            setIsSearching(false);
        }
    };

    const addChild = (student: Student) => {
        setChildren(prev => [...prev, student]);
        setSearchResults(prev => prev.filter(s => s.id !== student.id));
    };

    const removeChild = (studentId: string) => {
        setChildren(prev => prev.filter(c => c.id !== studentId));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            let parentId = parent?.id;

            if (mode === 'create') {
                const res = await api.post('/users/parents', formData);
                parentId = res.data.id;
            } else if (mode === 'edit') {
                 const updateData = { ...formData };
                 delete (updateData as any).nationalCode; 
                 delete (updateData as any).password;
                 
                await api.patch(`/users/parents/${parent?.id}`, updateData);
            }

            // Update children links
            if (parentId) {
                // Determine added/removed children if needed, or just sync
                // Simplest is to just call assignStudents with all current child IDs
                // But our API endpoint is additive: POST /:id/students
                // And we have DELETE /:id/students/:studentId
                
                // For simplicity in create mode, we just add all.
                // For edit mode, we might need to diff.
                
                const currentChildIds = children.map(c => c.id);
                const originalChildIds = parent?.children?.map(c => c.id) || [];
                
                const toAdd = currentChildIds.filter(id => !originalChildIds.includes(id));
                const toRemove = originalChildIds.filter(id => !currentChildIds.includes(id));

                if (toAdd.length > 0) {
                    await api.post(`/users/parents/${parentId}/students`, { studentIds: toAdd });
                }
                
                for (const studentId of toRemove) {
                    await api.delete(`/users/parents/${parentId}/students/${studentId}`);
                }
            }

            alert('اطلاعات والدین با موفقیت ذخیره شد');
            onSuccess();
        } catch (error: any) {
            console.error('Failed to save parent', error);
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
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Users className="text-blue-600" size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                {isViewMode && 'مشاهده اطلاعات والدین'}
                                {mode === 'edit' && 'ویرایش اطلاعات والدین'}
                                {isCreateMode && 'افزودن والد جدید'}
                            </h2>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-lg transition-colors">
                        <X size={24} className="text-gray-500" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Parent Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <User size={20} className="text-blue-600" />
                                اطلاعات فردی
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
                                    <label className="block text-sm font-medium text-gray-700 mb-2">کد ملی (نام کاربری) <span className="text-red-500">*</span></label>
                                    <input type="text" name="nationalCode" value={formData.nationalCode} onChange={handleChange} disabled={!isCreateMode} className="w-full px-4 py-2.5 border rounded-lg" maxLength={10} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">شماره تماس</label>
                                    <input type="tel" name="phone" value={formData.phone} onChange={handleChange} disabled={isViewMode} className="w-full px-4 py-2.5 border rounded-lg text-right dir-ltr" maxLength={11} placeholder="09..." />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">آدرس</label>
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

                        {/* Children Assignment */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
                                <Users size={20} className="text-green-600" />
                                فرزندان
                            </h3>
                            
                            {!isViewMode && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <div className="flex gap-2 mb-3">
                                        <input 
                                            type="text" 
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="جستجوی دانش‌آموز (نام، کد ملی)..." 
                                            className="flex-1 px-4 py-2 border rounded-lg"
                                        />
                                        <button 
                                            type="button" 
                                            onClick={searchStudents}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                                            disabled={isSearching}
                                        >
                                            {isSearching ? '...' : <Search size={20} />}
                                            جستجو
                                        </button>
                                    </div>
                                    
                                    {searchResults.length > 0 && (
                                        <div className="space-y-2 mb-4 max-h-40 overflow-y-auto">
                                            {searchResults.map(student => (
                                                <div key={student.id} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200 shadow-sm">
                                                    <div>
                                                        <span className="font-medium">{student.studentProfile?.firstName} {student.studentProfile?.lastName}</span>
                                                        <span className="text-xs text-gray-500 mr-2">({student.nationalCode})</span>
                                                    </div>
                                                    <button 
                                                        type="button" 
                                                        onClick={() => addChild(student)}
                                                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                                                    >
                                                        <Plus size={20} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="space-y-2">
                                {children.length === 0 ? (
                                    <div className="text-center py-4 text-gray-500 border border-dashed border-gray-300 rounded-lg">
                                        هنوز فرزندی ثبت نشده است
                                    </div>
                                ) : (
                                    children.map(child => (
                                        <div key={child.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                                                    {child.studentProfile?.firstName?.[0]}
                                                </div>
                                                <div>
                                                    <div className="font-medium">{child.studentProfile?.firstName} {child.studentProfile?.lastName}</div>
                                                    <div className="text-xs text-gray-500">کد ملی: {child.nationalCode}</div>
                                                </div>
                                            </div>
                                            {!isViewMode && (
                                                <button 
                                                    type="button"
                                                    onClick={() => removeChild(child.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                    </form>
                </div>

                <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
                    <button onClick={onClose} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
                        {isViewMode ? 'بستن' : 'انصراف'}
                    </button>
                    {!isViewMode && (
                        <button onClick={handleSubmit} disabled={loading} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50">
                            {loading ? 'در حال ذخیره...' : (isCreateMode ? 'افزودن والد' : 'ذخیره تغییرات')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

