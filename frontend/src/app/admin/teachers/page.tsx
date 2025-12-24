'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import TeacherModal from '../../../components/TeacherModal';
import { 
    GraduationCap, 
    Plus, 
    Edit2, 
    Eye, 
    Trash2, 
    Search,
    Filter,
    Mail,
    Phone,
    MapPin,
    Award,
    UserCheck,
    UserX,
    Calendar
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

interface Statistics {
    totalTeachers: number;
    activeTeachers: number;
    inactiveTeachers: number;
    degreeGroups: Record<string, number>;
}

export default function TeachersManagement() {
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
    const [statistics, setStatistics] = useState<Statistics | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
    const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'view' | 'edit' | 'create'>('view');

    const fetchTeachers = async () => {
        try {
            setLoading(true);
            const [teachersRes, statsRes] = await Promise.all([
                api.get('/teachers'),
                api.get('/teachers/statistics'),
            ]);
            setTeachers(teachersRes.data);
            setFilteredTeachers(teachersRes.data);
            setStatistics(statsRes.data);
        } catch (error) {
            console.error('Failed to fetch teachers', error);
            alert('خطا در دریافت لیست معلمان');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTeachers();
    }, []);

    // اعمال فیلترها
    useEffect(() => {
        let filtered = [...teachers];

        // فیلتر جستجو
        if (searchQuery) {
            filtered = filtered.filter(teacher => {
                const fullName = `${teacher.teacherProfile?.firstName} ${teacher.teacherProfile?.lastName}`;
                const personnelCode = teacher.teacherProfile?.personnelCode || '';
                const nationalCode = teacher.nationalCode || '';
                
                return (
                    fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    personnelCode.includes(searchQuery) ||
                    nationalCode.includes(searchQuery)
                );
            });
        }

        // فیلتر وضعیت
        if (filterStatus !== 'all') {
            filtered = filtered.filter(teacher => 
                filterStatus === 'active' ? teacher.isActive : !teacher.isActive
            );
        }

        setFilteredTeachers(filtered);
    }, [searchQuery, filterStatus, teachers]);

    const handleView = (teacher: Teacher) => {
        setSelectedTeacher(teacher);
        setModalMode('view');
        setIsModalOpen(true);
    };

    const handleEdit = (teacher: Teacher) => {
        setSelectedTeacher(teacher);
        setModalMode('edit');
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setSelectedTeacher(null);
        setModalMode('create');
        setIsModalOpen(true);
    };

    const handleDelete = async (teacher: Teacher) => {
        if (!confirm(`آیا از غیرفعال کردن "${teacher.teacherProfile.firstName} ${teacher.teacherProfile.lastName}" اطمینان دارید؟`)) {
            return;
        }

        try {
            await api.delete(`/teachers/${teacher.id}`);
            alert('معلم با موفقیت غیرفعال شد');
            fetchTeachers();
        } catch (error) {
            console.error('Failed to delete teacher', error);
            alert('خطا در غیرفعال کردن معلم');
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedTeacher(null);
    };

    const handleModalSuccess = () => {
        closeModal();
        fetchTeachers();
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-xl">
                        <GraduationCap className="text-blue-600" size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">مدیریت معلمان و اساتید</h1>
                        <p className="text-sm text-gray-500">مدیریت کامل اطلاعات کادر آموزشی</p>
                    </div>
                </div>
                <button 
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    افزودن معلم جدید
                </button>
            </div>

            {/* Statistics Cards */}
            {statistics && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">تعداد کل معلمان</p>
                                <p className="text-3xl font-bold text-gray-800">{statistics.totalTeachers}</p>
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg">
                                <GraduationCap className="text-blue-600" size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">معلمان فعال</p>
                                <p className="text-3xl font-bold text-green-600">{statistics.activeTeachers}</p>
                            </div>
                            <div className="p-3 bg-green-50 rounded-lg">
                                <UserCheck className="text-green-600" size={24} />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">معلمان غیرفعال</p>
                                <p className="text-3xl font-bold text-red-600">{statistics.inactiveTeachers}</p>
                            </div>
                            <div className="p-3 bg-red-50 rounded-lg">
                                <UserX className="text-red-600" size={24} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="flex flex-col md:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="جستجو بر اساس نام، کد ملی یا کد پرسنلی..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pr-10 pl-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Status Filter */}
                    <div className="flex items-center gap-2">
                        <Filter size={20} className="text-gray-500" />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as any)}
                            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">همه معلمان</option>
                            <option value="active">فعال</option>
                            <option value="inactive">غیرفعال</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Teachers List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">نام و نام خانوادگی</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">کد پرسنلی</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">مدرک تحصیلی</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">تخصص</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">تماس</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">وضعیت</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredTeachers.map(teacher => (
                                <tr key={teacher.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center font-semibold">
                                                {teacher.teacherProfile?.firstName?.charAt(0)}{teacher.teacherProfile?.lastName?.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">
                                                    {teacher.teacherProfile?.firstName} {teacher.teacherProfile?.lastName}
                                                </div>
                                                <div className="text-xs text-gray-500 dir-ltr text-right">
                                                    کد ملی: {teacher.nationalCode}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-mono text-sm text-gray-700">
                                            {teacher.teacherProfile?.personnelCode}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <Award size={16} className="text-purple-500" />
                                            <span className="text-sm text-gray-700">
                                                {teacher.teacherProfile?.degree}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-gray-600">
                                            {teacher.teacherProfile?.specialization || '-'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            {teacher.email && (
                                                <div className="flex items-center gap-2 text-xs text-gray-600 dir-ltr justify-end">
                                                    <span>{teacher.email}</span>
                                                    <Mail size={14} />
                                                </div>
                                            )}
                                            {teacher.phone && (
                                                <div className="flex items-center gap-2 text-xs text-gray-600 dir-ltr justify-end">
                                                    <span>{teacher.phone}</span>
                                                    <Phone size={14} />
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`
                                            px-3 py-1 rounded-full text-xs font-medium
                                            ${teacher.isActive 
                                                ? 'bg-green-100 text-green-700' 
                                                : 'bg-red-100 text-red-700'}
                                        `}>
                                            {teacher.isActive ? 'فعال' : 'غیرفعال'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => handleView(teacher)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="مشاهده جزئیات"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleEdit(teacher)}
                                                className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                                title="ویرایش"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(teacher)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="غیرفعال کردن"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredTeachers.length === 0 && (
                        <div className="text-center py-12">
                            <GraduationCap className="mx-auto text-gray-300 mb-4" size={48} />
                            <p className="text-gray-500">معلمی یافت نشد</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <TeacherModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    teacher={selectedTeacher}
                    mode={modalMode}
                    onSuccess={handleModalSuccess}
                />
            )}
        </div>
    );
}

