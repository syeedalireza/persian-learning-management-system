'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../utils/api';
import { useToast } from '../../../../components/ui/toast';
import { 
    ArrowRight, 
    Users, 
    School, 
    Trash2, 
    UserPlus,
    Mail,
    Phone,
    Calendar,
    BookOpen,
    Clock,
    GraduationCap,
    Edit2
} from 'lucide-react';

interface GradeLevel {
    id: number;
    title: string;
}

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    nationalCode: string;
    email?: string;
    studentProfile?: {
        phoneNumber?: string;
        dateOfBirth?: string;
        parentPhone?: string;
    };
}

interface Classroom {
    id: string;
    title: string;
    gradeLevel: GradeLevel;
    students: Student[];
}

export default function ClassDetailPage() {
    const router = useRouter();
    const params = useParams();
    const { showToast } = useToast();
    const classroomId = params.id as string;

    const [classroom, setClassroom] = useState<Classroom | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchClassroom();
    }, [classroomId]);

    const fetchClassroom = async () => {
        setIsLoading(true);
        try {
            const response = await api.get(`/school/classrooms/${classroomId}`);
            setClassroom(response.data);
        } catch (error) {
            console.error('Failed to fetch classroom', error);
            showToast('خطا در بارگذاری اطلاعات کلاس', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveStudent = async (studentId: string, studentName: string) => {
        if (!confirm(`آیا از حذف ${studentName} از این کلاس مطمئن هستید؟`)) return;
        
        try {
            await api.delete(`/school/classrooms/${classroomId}/students/${studentId}`);
            fetchClassroom();
            showToast('دانش‌آموز از کلاس حذف شد', 'success');
        } catch (error) {
            console.error('Failed to remove student', error);
            showToast('خطا در حذف دانش‌آموز', 'error');
        }
    };

    const filteredStudents = classroom?.students.filter(student => 
        `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.nationalCode.includes(searchTerm)
    ) || [];

    if (isLoading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-8 w-64 bg-gray-200 rounded" />
                <div className="h-32 bg-gray-200 rounded-xl" />
                <div className="h-96 bg-gray-200 rounded-xl" />
            </div>
        );
    }

    if (!classroom) {
        return (
            <div className="text-center py-12">
                <School className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                <h3 className="text-xl font-medium text-gray-900">کلاس یافت نشد</h3>
                <button 
                    onClick={() => router.push('/admin/classes')}
                    className="mt-4 text-blue-600 hover:text-blue-700"
                >
                    بازگشت به لیست کلاس‌ها
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => router.push('/admin/classes')}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <ArrowRight size={24} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">{classroom.title}</h1>
                        <p className="text-sm text-gray-500 mt-1">{classroom.gradeLevel.title}</p>
                    </div>
                </div>
                <button 
                    onClick={() => router.push('/admin/classes')}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                >
                    ویرایش کلاس
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">تعداد دانش‌آموزان</p>
                            <p className="text-3xl font-bold mt-1">{classroom.students?.length || 0}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <Users size={28} />
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">دروس تعریف شده</p>
                            <p className="text-3xl font-bold mt-1">0</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <BookOpen size={28} />
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">ساعات هفتگی</p>
                            <p className="text-3xl font-bold mt-1">0</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <Clock size={28} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Students Section */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <h2 className="text-lg font-semibold text-gray-800">لیست دانش‌آموزان</h2>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <input 
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="جستجو..."
                                className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button 
                                onClick={() => router.push('/admin/classes')}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                            >
                                <UserPlus size={18} />
                                <span className="hidden sm:inline">افزودن</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">ردیف</th>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">نام و نام خانوادگی</th>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">کد ملی</th>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">اطلاعات تماس</th>
                                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">عملیات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <GraduationCap className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                                        <p className="text-gray-600">
                                            {searchTerm ? 'دانش‌آموزی یافت نشد' : 'هنوز دانش‌آموزی به این کلاس اضافه نشده است'}
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredStudents.map((student, index) => (
                                    <tr 
                                        key={student.id}
                                        className="border-b border-gray-100 hover:bg-gray-50 transition"
                                    >
                                        <td className="px-6 py-4 text-gray-600">{index + 1}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                    {student.firstName?.[0]}{student.lastName?.[0]}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800">
                                                        {student.firstName} {student.lastName}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono">
                                            {student.nationalCode}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1 text-sm text-gray-600">
                                                {student.email && (
                                                    <div className="flex items-center gap-2">
                                                        <Mail size={14} />
                                                        <span>{student.email}</span>
                                                    </div>
                                                )}
                                                {student.studentProfile?.phoneNumber && (
                                                    <div className="flex items-center gap-2">
                                                        <Phone size={14} />
                                                        <span>{student.studentProfile.phoneNumber}</span>
                                                    </div>
                                                )}
                                                {!student.email && !student.studentProfile?.phoneNumber && (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button 
                                                    onClick={() => router.push(`/admin/users/${student.id}`)}
                                                    className="text-blue-600 hover:text-blue-800 transition"
                                                    title="مشاهده پروفایل"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button 
                                                    onClick={() => handleRemoveStudent(student.id, `${student.firstName} ${student.lastName}`)}
                                                    className="text-red-600 hover:text-red-800 transition"
                                                    title="حذف از کلاس"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Additional Info Placeholder */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <BookOpen size={20} className="text-blue-600" />
                        دروس کلاس
                    </h3>
                    <p className="text-gray-500 text-sm text-center py-8">
                        درسی تعریف نشده است
                    </p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <Calendar size={20} className="text-green-600" />
                        برنامه هفتگی
                    </h3>
                    <p className="text-gray-500 text-sm text-center py-8">
                        برنامه‌ای تعریف نشده است
                    </p>
                </div>
            </div>
        </div>
    );
}

