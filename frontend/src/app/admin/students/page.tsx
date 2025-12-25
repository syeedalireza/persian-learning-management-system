'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import StudentModal from '../../../components/StudentModal';
import * as XLSX from 'xlsx';
import { 
    Users, 
    Plus, 
    Edit2, 
    Eye, 
    Trash2, 
    Search,
    Filter,
    Phone,
    UserCheck,
    UserX,
    School,
    Upload,
    Download,
    CheckSquare
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface StudentProfile {
    id: string;
    firstName: string;
    lastName: string;
    fatherName: string;
    major: string;
    studentCode: string;
    parentPhone: string;
}

interface Classroom {
    id: string;
    name: string;
    gradeLevel: {
        id: string;
        name: string;
    };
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
    classroom?: Classroom;
}

interface PaginationData {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export default function StudentsManagement() {
    const [students, setStudents] = useState<Student[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [loading, setLoading] = useState(true);
    const [importLoading, setImportLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'view' | 'edit' | 'create'>('view');
    const [currentPage, setCurrentPage] = useState(1);

    const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
    const [isClassModalOpen, setIsClassModalOpen] = useState(false);
    const [availableClasses, setAvailableClasses] = useState<Classroom[]>([]);
    const [selectedClassId, setSelectedClassId] = useState('');

    const fetchStudents = async (page = 1, search = '') => {
        try {
            setLoading(true);
            const response = await api.get('/users/students', {
                params: {
                    page,
                    limit: 10,
                    search: search || undefined
                }
            });
            setStudents(response.data.items);
            // Reset selection when data changes
            setSelectedStudentIds([]);
            setPagination({
                total: response.data.total,
                page: response.data.page,
                limit: response.data.limit,
                totalPages: response.data.totalPages
            });
        } catch (error) {
            console.error('Failed to fetch students', error);
            alert('خطا در دریافت لیست دانش‌آموزان');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents(currentPage, searchQuery);
    }, [currentPage, searchQuery]);

    const handleView = (student: Student) => {
        setSelectedStudent(student);
        setModalMode('view');
        setIsModalOpen(true);
    };

    const handleEdit = (student: Student) => {
        setSelectedStudent(student);
        setModalMode('edit');
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setSelectedStudent(null);
        setModalMode('create');
        setIsModalOpen(true);
    };

    const handleModalSuccess = () => {
        setIsModalOpen(false);
        fetchStudents(currentPage, searchQuery);
    };

    const handleDownloadTemplate = () => {
        const headers = [
            'NationalCode',
            'FirstName',
            'LastName',
            'FatherName',
            'Major',
            'StudentCode',
            'Phone',
            'ParentPhone',
            'Address'
        ];
        const data = [
            {
                NationalCode: '1234567890',
                FirstName: 'علی',
                LastName: 'محمدی',
                FatherName: 'حسن',
                Major: 'علوم تجربی',
                StudentCode: '987654321',
                Phone: '09123456789',
                ParentPhone: '09123456780',
                Address: 'تهران، خیابان ولیعصر'
            }
        ];

        const ws = XLSX.utils.json_to_sheet(data, { header: headers });
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Students");
        XLSX.writeFile(wb, "Students_Template.xlsx");
    };

    const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        try {
            setImportLoading(true);
            const response = await api.post('/users/students/import', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const { success, failed, errors } = response.data;
            let message = `عملیات پایان یافت.\nموفق: ${success}\nناموفق: ${failed}`;
            if (errors && errors.length > 0) {
                message += `\n\nخطاها:\n${errors.join('\n')}`;
            }
            alert(message);
            fetchStudents(currentPage, searchQuery);
        } catch (error: any) {
            console.error('Failed to import students', error);
            const message = error.response?.data?.message || 'خطا در بارگذاری فایل';
            alert(Array.isArray(message) ? message.join('\n') : message);
        } finally {
            setImportLoading(false);
            e.target.value = ''; // Reset input
        }
    };

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            setSelectedStudentIds(students.map(s => s.id));
        } else {
            setSelectedStudentIds([]);
        }
    };

    const handleSelectStudent = (id: string) => {
        setSelectedStudentIds(prev => 
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const handleAssignClass = async () => {
        if (selectedStudentIds.length === 0) return;
        
        // Fetch classes if not loaded
        try {
             // Assuming we have an endpoint for simple class list or fetch from existing one
             // For now, let's fetch from /school/classrooms if it exists, or similar
             // Based on previous files, backend/src/school/school.controller.ts likely has /school/classrooms
             const response = await api.get('/school/classrooms');
             setAvailableClasses(response.data); // Assuming data is array of classrooms
             setIsClassModalOpen(true);
        } catch (error) {
            console.error('Failed to fetch classrooms', error);
            alert('خطا در دریافت لیست کلاس‌ها');
        }
    };

    const submitClassAssignment = async () => {
        if (!selectedClassId) return;

        try {
            await api.post('/users/students/bulk-assign', {
                studentIds: selectedStudentIds,
                classroomId: selectedClassId
            });
            alert('دانش‌آموزان با موفقیت به کلاس تخصیص داده شدند');
            setIsClassModalOpen(false);
            setSelectedStudentIds([]);
            fetchStudents(currentPage, searchQuery);
        } catch (error) {
             console.error('Failed to assign class', error);
             alert('خطا در تخصیص کلاس');
        }
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedStudent(null);
    };

    return (
        <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-100 rounded-xl">
                        <Users className="text-blue-600" size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">مدیریت دانش‌آموزان</h1>
                        <p className="text-sm text-gray-500">لیست کامل دانش‌آموزان و پرونده‌های تحصیلی</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={handleDownloadTemplate}
                        className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 bg-white rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                        title="دانلود نمونه فایل اکسل"
                    >
                        <Download size={20} />
                        <span className="hidden sm:inline">دانلود نمونه</span>
                    </button>
                    <div className="relative">
                        <input
                            type="file"
                            accept=".xlsx, .xls"
                            onChange={handleImportExcel}
                            disabled={importLoading}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                        />
                        <button 
                            className={`
                                flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 bg-white rounded-lg transition-colors shadow-sm
                                ${importLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}
                            `}
                        >
                            {importLoading ? (
                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-500 border-t-transparent" />
                            ) : (
                                <Upload size={20} />
                            )}
                            <span className="hidden sm:inline">بارگذاری اکسل</span>
                        </button>
                    </div>
                    <button 
                        onClick={handleCreate}
                        className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        <span className="hidden sm:inline">دانش‌آموز جدید</span>
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="جستجو بر اساس نام، کد ملی یا شماره تماس..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pr-10 pl-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    {selectedStudentIds.length > 0 && (
                        <div className="flex items-center gap-2">
                             <div className="text-sm text-gray-600 bg-blue-50 px-3 py-2.5 rounded-lg border border-blue-100">
                                {selectedStudentIds.length} دانش‌آموز انتخاب شده
                             </div>
                             <button
                                onClick={handleAssignClass}
                                className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                             >
                                <School size={20} />
                                تخصیص به کلاس
                             </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 w-10">
                                    <input 
                                        type="checkbox" 
                                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        checked={students.length > 0 && selectedStudentIds.length === students.length}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">نام و نام خانوادگی</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">کد ملی / کد دانش‌آموزی</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">کلاس / پایه</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">نام پدر</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">شماره تماس (والدین)</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {students.length > 0 ? (
                                students.map(student => (
                                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <input 
                                                type="checkbox" 
                                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                checked={selectedStudentIds.includes(student.id)}
                                                onChange={() => handleSelectStudent(student.id)}
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                                    {student.studentProfile?.firstName?.[0]}
                                                </div>
                                                <div>
                                                    <div className="font-medium text-gray-900">
                                                        {student.studentProfile?.firstName} {student.studentProfile?.lastName}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {student.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-sm font-mono text-gray-700">{student.nationalCode}</span>
                                                <span className="text-xs text-gray-500 font-mono">سناد: {student.studentProfile?.studentCode || '-'}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            {student.classroom ? (
                                                <div className="flex items-center gap-2">
                                                    <School size={16} className="text-gray-400" />
                                                    <span className="text-sm text-gray-700">
                                                        {student.classroom.gradeLevel.name} - {student.classroom.name}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400 italic">بدون کلاس</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-700">
                                            {student.studentProfile?.fatherName}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 dir-ltr justify-end">
                                                <span className="text-sm font-mono text-gray-700">{student.studentProfile?.parentPhone}</span>
                                                <Phone size={14} className="text-gray-400" />
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleView(student)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="مشاهده">
                                                    <Eye size={18} />
                                                </button>
                                                <button onClick={() => handleEdit(student)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg" title="ویرایش">
                                                    <Edit2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        <Users className="mx-auto text-gray-300 mb-3" size={48} />
                                        <p>هیچ دانش‌آموزی یافت نشد</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
                        <div className="text-sm text-gray-500">
                            نمایش {((pagination.page - 1) * pagination.limit) + 1} تا {Math.min(pagination.page * pagination.limit, pagination.total)} از {pagination.total} دانش‌آموز
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={pagination.page === 1}
                                className="px-3 py-1 border rounded hover:bg-white disabled:opacity-50"
                            >
                                قبلی
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(pagination.totalPages, p + 1))}
                                disabled={pagination.page === pagination.totalPages}
                                className="px-3 py-1 border rounded hover:bg-white disabled:opacity-50"
                            >
                                بعدی
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <StudentModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    student={selectedStudent}
                    mode={modalMode}
                    onSuccess={handleModalSuccess}
                />
            )}

            {isClassModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">تخصیص کلاس</h3>
                            <p className="text-sm text-gray-500 mt-1">
                                {selectedStudentIds.length} دانش‌آموز انتخاب شده است. کلاس مقصد را انتخاب کنید.
                            </p>
                        </div>
                        <div className="p-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                کلاس
                            </label>
                            <select
                                value={selectedClassId}
                                onChange={(e) => setSelectedClassId(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">انتخاب کنید...</option>
                                {availableClasses.map(cls => (
                                    <option key={cls.id} value={cls.id}>
                                        {cls.gradeLevel?.name} - {cls.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                            <button
                                onClick={() => setIsClassModalOpen(false)}
                                className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                انصراف
                            </button>
                            <button
                                onClick={submitClassAssignment}
                                disabled={!selectedClassId}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                            >
                                ثبت تغییرات
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

