'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../utils/api';
import { useToast } from '../../../components/ui/toast';
import { Modal } from '../../../components/ui/modal';
import { ClassCardSkeleton, TableRowSkeleton } from '../../../components/ui/skeleton';
import { 
    Plus, 
    Trash2, 
    Users, 
    School, 
    Edit2, 
    Search, 
    Grid3X3, 
    List, 
    Download,
    UserPlus,
    Filter,
    X,
    ChevronDown,
    TrendingUp,
    GraduationCap,
    BookOpen
} from 'lucide-react';

interface GradeLevel {
    id: number;
    title: string;
    description: string;
}

interface Classroom {
    id: string;
    title: string;
    gradeLevel: GradeLevel;
    students: any[];
}

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    nationalCode: string;
    classroom?: Classroom;
}

type ViewMode = 'grid' | 'table';
type SortField = 'title' | 'gradeLevel' | 'studentCount';
type SortOrder = 'asc' | 'desc';

export default function ClassesPage() {
    const router = useRouter();
    const { showToast } = useToast();
    
    // Data States
    const [classrooms, setClassrooms] = useState<Classroom[]>([]);
    const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    
    // UI States
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [isCreatingClass, setIsCreatingClass] = useState(false);
    const [showGradeLevels, setShowGradeLevels] = useState(false);
    const [editingClass, setEditingClass] = useState<Classroom | null>(null);
    const [editingGrade, setEditingGrade] = useState<GradeLevel | null>(null);
    const [assigningStudents, setAssigningStudents] = useState<string | null>(null);
    
    // Filter & Search States
    const [searchTerm, setSearchTerm] = useState('');
    const [filterGradeLevel, setFilterGradeLevel] = useState<string>('all');
    const [sortField, setSortField] = useState<SortField>('title');
    const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
    
    // Forms
    const [newClass, setNewClass] = useState({ title: '', gradeLevelId: '' });
    const [newGradeLevel, setNewGradeLevel] = useState({ title: '', description: '' });
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [classesRes, gradesRes, studentsRes] = await Promise.all([
                api.get('/school/classrooms'),
                api.get('/school/grade-levels'),
                api.get('/users')
            ]);
            setClassrooms(classesRes.data);
            setGradeLevels(gradesRes.data);
            setAllStudents(studentsRes.data.filter((u: any) => u.roles?.includes('student')));
        } catch (error) {
            console.error('Failed to fetch data', error);
            showToast('خطا در بارگذاری اطلاعات', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    // Computed Values & Statistics
    const stats = useMemo(() => {
        const totalClasses = classrooms.length;
        const totalStudents = classrooms.reduce((sum, c) => sum + (c.students?.length || 0), 0);
        const avgStudentsPerClass = totalClasses > 0 ? (totalStudents / totalClasses).toFixed(1) : '0';
        const emptyClasses = classrooms.filter(c => !c.students || c.students.length === 0).length;
        
        return { totalClasses, totalStudents, avgStudentsPerClass, emptyClasses };
    }, [classrooms]);

    // Filtered & Sorted Classrooms
    const filteredClassrooms = useMemo(() => {
        let filtered = classrooms.filter(classroom => {
            const matchesSearch = classroom.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                classroom.gradeLevel?.title.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesGrade = filterGradeLevel === 'all' || 
                               classroom.gradeLevel?.id.toString() === filterGradeLevel;
            return matchesSearch && matchesGrade;
        });

        // Sort
        filtered.sort((a, b) => {
            let compareResult = 0;
            if (sortField === 'title') {
                compareResult = a.title.localeCompare(b.title, 'fa');
            } else if (sortField === 'gradeLevel') {
                compareResult = (a.gradeLevel?.title || '').localeCompare(b.gradeLevel?.title || '', 'fa');
            } else if (sortField === 'studentCount') {
                compareResult = (a.students?.length || 0) - (b.students?.length || 0);
            }
            return sortOrder === 'asc' ? compareResult : -compareResult;
        });

        return filtered;
    }, [classrooms, searchTerm, filterGradeLevel, sortField, sortOrder]);

    // Available Students (not in any class)
    const availableStudents = useMemo(() => {
        return allStudents.filter(student => !student.classroom);
    }, [allStudents]);

    // CRUD Operations
    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/school/classrooms', {
                title: newClass.title,
                gradeLevelId: parseInt(newClass.gradeLevelId)
            });
            setNewClass({ title: '', gradeLevelId: '' });
            setIsCreatingClass(false);
            fetchData();
            showToast('کلاس با موفقیت ایجاد شد', 'success');
        } catch (error) {
            console.error('Failed to create classroom', error);
            showToast('خطا در ایجاد کلاس', 'error');
        }
    };

    const handleUpdateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingClass) return;
        
        try {
            await api.patch(`/school/classrooms/${editingClass.id}`, {
                title: editingClass.title,
                gradeLevelId: editingClass.gradeLevel.id
            });
            setEditingClass(null);
            fetchData();
            showToast('کلاس با موفقیت ویرایش شد', 'success');
        } catch (error) {
            console.error('Failed to update classroom', error);
            showToast('خطا در ویرایش کلاس', 'error');
        }
    };

    const handleDeleteClass = async (id: string, title: string) => {
        if (!confirm(`آیا از حذف کلاس "${title}" مطمئن هستید؟`)) return;
        
        try {
            await api.delete(`/school/classrooms/${id}`);
            fetchData();
            showToast('کلاس با موفقیت حذف شد', 'success');
        } catch (error) {
            console.error('Failed to delete classroom', error);
            showToast('خطا در حذف کلاس. ممکن است کلاس دارای دانش‌آموز باشد.', 'error');
        }
    };

    const handleCreateGradeLevel = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/school/grade-levels', newGradeLevel);
            setNewGradeLevel({ title: '', description: '' });
            const res = await api.get('/school/grade-levels');
            setGradeLevels(res.data);
            showToast('پایه تحصیلی با موفقیت ایجاد شد', 'success');
        } catch (error) {
            console.error('Failed to create grade level', error);
            showToast('خطا در ایجاد پایه تحصیلی', 'error');
        }
    };

    const handleUpdateGradeLevel = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingGrade) return;
        
        try {
            await api.patch(`/school/grade-levels/${editingGrade.id}`, {
                title: editingGrade.title,
                description: editingGrade.description
            });
            setEditingGrade(null);
            const res = await api.get('/school/grade-levels');
            setGradeLevels(res.data);
            showToast('پایه تحصیلی با موفقیت ویرایش شد', 'success');
        } catch (error) {
            console.error('Failed to update grade level', error);
            showToast('خطا در ویرایش پایه تحصیلی', 'error');
        }
    };

    const handleDeleteGradeLevel = async (id: number, title: string) => {
        if (!confirm(`آیا از حذف پایه "${title}" مطمئن هستید؟`)) return;
        
        try {
            await api.delete(`/school/grade-levels/${id}`);
            const res = await api.get('/school/grade-levels');
            setGradeLevels(res.data);
            showToast('پایه تحصیلی با موفقیت حذف شد', 'success');
        } catch (error) {
            console.error('Failed to delete grade level', error);
            showToast('خطا در حذف پایه تحصیلی. ممکن است کلاس‌هایی به این پایه متصل باشند.', 'error');
        }
    };

    const handleAssignStudents = async () => {
        if (!assigningStudents || selectedStudents.length === 0) return;
        
        try {
            await Promise.all(
                selectedStudents.map(studentId =>
                    api.post(`/school/classrooms/${assigningStudents}/students`, { studentId })
                )
            );
            setAssigningStudents(null);
            setSelectedStudents([]);
            fetchData();
            showToast(`${selectedStudents.length} دانش‌آموز با موفقیت اضافه شدند`, 'success');
        } catch (error) {
            console.error('Failed to assign students', error);
            showToast('خطا در اضافه کردن دانش‌آموزان', 'error');
        }
    };

    const handleRemoveStudent = async (classroomId: string, studentId: string) => {
        if (!confirm('آیا از حذف این دانش‌آموز از کلاس مطمئن هستید؟')) return;
        
        try {
            await api.delete(`/school/classrooms/${classroomId}/students/${studentId}`);
            fetchData();
            showToast('دانش‌آموز از کلاس حذف شد', 'success');
        } catch (error) {
            console.error('Failed to remove student', error);
            showToast('خطا در حذف دانش‌آموز', 'error');
        }
    };

    // Export to CSV
    const handleExport = () => {
        const csvContent = [
            ['نام کلاس', 'پایه تحصیلی', 'تعداد دانش‌آموزان'].join(','),
            ...filteredClassrooms.map(c => 
                [c.title, c.gradeLevel?.title || '', c.students?.length || 0].join(',')
            )
        ].join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `classes_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        showToast('فایل با موفقیت دانلود شد', 'success');
    };

    // Render Loading State
    if (isLoading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <div className="h-8 w-48 bg-gray-200 animate-pulse rounded" />
                    <div className="h-10 w-32 bg-gray-200 animate-pulse rounded" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-24 bg-gray-200 animate-pulse rounded-xl" />
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => <ClassCardSkeleton key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">مدیریت کلاس‌ها</h1>
                    <p className="text-sm text-gray-500 mt-1">مشاهده و مدیریت کلاس‌های مدرسه</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                    <button 
                        onClick={handleExport}
                        className="bg-green-50 text-green-700 px-4 py-2 rounded-lg hover:bg-green-100 transition border border-green-200 flex items-center gap-2"
                    >
                        <Download size={18} />
                        <span className="hidden sm:inline">خروجی Excel</span>
                    </button>
                    <button 
                        onClick={() => setShowGradeLevels(!showGradeLevels)}
                        className="bg-purple-50 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-100 transition border border-purple-200"
                    >
                        مدیریت پایه‌ها
                    </button>
                    <button 
                        onClick={() => setIsCreatingClass(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
                    >
                        <Plus size={20} />
                        کلاس جدید
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-5 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-blue-100 text-sm">تعداد کلاس‌ها</p>
                            <p className="text-3xl font-bold mt-1">{stats.totalClasses}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <School size={28} />
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-5 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-green-100 text-sm">کل دانش‌آموزان</p>
                            <p className="text-3xl font-bold mt-1">{stats.totalStudents}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <GraduationCap size={28} />
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-5 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-orange-100 text-sm">میانگین در کلاس</p>
                            <p className="text-3xl font-bold mt-1">{stats.avgStudentsPerClass}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <TrendingUp size={28} />
                        </div>
                    </div>
                </div>
                <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-5 rounded-xl shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-purple-100 text-sm">کلاس‌های خالی</p>
                            <p className="text-3xl font-bold mt-1">{stats.emptyClasses}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-lg">
                            <BookOpen size={28} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex flex-col lg:flex-row gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="جستجو در نام کلاس یا پایه تحصیلی..."
                            className="w-full pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    
                    {/* Grade Filter */}
                    <div className="relative">
                        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <select 
                            value={filterGradeLevel}
                            onChange={(e) => setFilterGradeLevel(e.target.value)}
                            className="pr-10 pl-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none min-w-[200px]"
                        >
                            <option value="all">همه پایه‌ها</option>
                            {gradeLevels.map(grade => (
                                <option key={grade.id} value={grade.id}>{grade.title}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                    </div>

                    {/* Sort */}
                    <div className="flex gap-2">
                        <select 
                            value={sortField}
                            onChange={(e) => setSortField(e.target.value as SortField)}
                            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="title">نام</option>
                            <option value="gradeLevel">پایه</option>
                            <option value="studentCount">تعداد دانش‌آموز</option>
                        </select>
                        <button 
                            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                            {sortOrder === 'asc' ? '↑' : '↓'}
                        </button>
                    </div>

                    {/* View Toggle */}
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        <button 
                            onClick={() => setViewMode('grid')}
                            className={`px-4 py-2 rounded-md transition ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
                        >
                            <Grid3X3 size={20} />
                        </button>
                        <button 
                            onClick={() => setViewMode('table')}
                            className={`px-4 py-2 rounded-md transition ${viewMode === 'table' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
                        >
                            <List size={20} />
                        </button>
                    </div>
                </div>

                {/* Active Filters Display */}
                {(searchTerm || filterGradeLevel !== 'all') && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                        {searchTerm && (
                            <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                                جستجو: {searchTerm}
                                <X size={14} className="cursor-pointer" onClick={() => setSearchTerm('')} />
                            </span>
                        )}
                        {filterGradeLevel !== 'all' && (
                            <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">
                                پایه: {gradeLevels.find(g => g.id.toString() === filterGradeLevel)?.title}
                                <X size={14} className="cursor-pointer" onClick={() => setFilterGradeLevel('all')} />
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Grade Levels Section */}
            {showGradeLevels && (
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h2 className="text-lg font-semibold mb-4 text-purple-800">پایه‌های تحصیلی</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                            <form onSubmit={editingGrade ? handleUpdateGradeLevel : handleCreateGradeLevel} className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان پایه</label>
                                    <input 
                                        type="text"
                                        value={editingGrade ? editingGrade.title : newGradeLevel.title}
                                        onChange={(e) => editingGrade 
                                            ? setEditingGrade({...editingGrade, title: e.target.value})
                                            : setNewGradeLevel({...newGradeLevel, title: e.target.value})
                                        }
                                        className="w-full px-3 py-2 border rounded-lg"
                                        placeholder="مثال: پایه دهم"
                                        required
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
                                        {editingGrade ? 'ویرایش' : 'افزودن'}
                                    </button>
                                    {editingGrade && (
                                        <button type="button" onClick={() => setEditingGrade(null)} className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">
                                            انصراف
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-4 max-h-80 overflow-y-auto">
                            <ul className="space-y-2">
                                {gradeLevels.map(grade => (
                                    <li key={grade.id} className="flex justify-between items-center bg-white p-3 rounded shadow-sm">
                                        <span className="font-medium">{grade.title}</span>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => setEditingGrade(grade)}
                                                className="text-blue-600 hover:text-blue-800"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteGradeLevel(grade.id, grade.title)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                                {gradeLevels.length === 0 && <p className="text-gray-500 text-sm text-center py-4">هیچ پایه‌ای تعریف نشده است.</p>}
                            </ul>
                        </div>
                    </div>
                </div>
            )}

            {/* Grid View */}
            {viewMode === 'grid' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredClassrooms.map((classroom) => (
                        <div 
                            key={classroom.id} 
                            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-lg transition cursor-pointer group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition">
                                    <School size={24} />
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setEditingClass(classroom);
                                        }}
                                        className="text-gray-400 hover:text-blue-500 transition"
                                    >
                                        <Edit2 size={18} />
                                    </button>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteClass(classroom.id, classroom.title);
                                        }}
                                        className="text-gray-400 hover:text-red-500 transition"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            
                            <div onClick={() => router.push(`/admin/classes/${classroom.id}`)}>
                                <h3 className="text-xl font-bold text-gray-800 mb-1">{classroom.title}</h3>
                                <p className="text-sm text-gray-500 mb-4">{classroom.gradeLevel?.title || 'بدون پایه'}</p>
                                
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <Users size={16} />
                                        <span>{classroom.students?.length || 0} دانش‌آموز</span>
                                    </div>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setAssigningStudents(classroom.id);
                                        }}
                                        className="text-green-600 hover:text-green-700 transition"
                                    >
                                        <UserPlus size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Table View */}
            {viewMode === 'table' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">نام کلاس</th>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">پایه تحصیلی</th>
                                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">تعداد دانش‌آموزان</th>
                                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">عملیات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredClassrooms.map((classroom) => (
                                <tr 
                                    key={classroom.id} 
                                    className="border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer"
                                    onClick={() => router.push(`/admin/classes/${classroom.id}`)}
                                >
                                    <td className="px-6 py-4 font-medium text-gray-800">{classroom.title}</td>
                                    <td className="px-6 py-4 text-gray-600">{classroom.gradeLevel?.title || 'بدون پایه'}</td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded text-sm">
                                            <Users size={14} />
                                            {classroom.students?.length || 0}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setAssigningStudents(classroom.id);
                                                }}
                                                className="text-green-600 hover:text-green-800 transition"
                                                title="افزودن دانش‌آموز"
                                            >
                                                <UserPlus size={18} />
                                            </button>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingClass(classroom);
                                                }}
                                                className="text-blue-600 hover:text-blue-800 transition"
                                                title="ویرایش"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteClass(classroom.id, classroom.title);
                                                }}
                                                className="text-red-600 hover:text-red-800 transition"
                                                title="حذف"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Empty State */}
            {filteredClassrooms.length === 0 && !isLoading && (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                    <School className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">
                        {searchTerm || filterGradeLevel !== 'all' ? 'نتیجه‌ای یافت نشد' : 'هیچ کلاسی تعریف نشده است'}
                    </h3>
                    <p className="text-gray-500 mt-1">
                        {searchTerm || filterGradeLevel !== 'all' 
                            ? 'فیلترها را تغییر دهید یا جستجوی جدیدی انجام دهید'
                            : 'با استفاده از دکمه بالا یک کلاس جدید ایجاد کنید'
                        }
                    </p>
                </div>
            )}

            {/* Create Class Modal */}
            <Modal isOpen={isCreatingClass} onClose={() => setIsCreatingClass(false)} title="تعریف کلاس جدید">
                <form onSubmit={handleCreateClass} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">نام کلاس</label>
                        <input 
                            type="text"
                            value={newClass.title}
                            onChange={(e) => setNewClass({...newClass, title: e.target.value})}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            placeholder="مثال: ۱۰۱ - ریاضی"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">پایه تحصیلی</label>
                        <select 
                            value={newClass.gradeLevelId}
                            onChange={(e) => setNewClass({...newClass, gradeLevelId: e.target.value})}
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                            required
                        >
                            <option value="">انتخاب کنید</option>
                            {gradeLevels.map(grade => (
                                <option key={grade.id} value={grade.id}>{grade.title}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2 justify-end pt-4">
                        <button type="button" onClick={() => setIsCreatingClass(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                            انصراف
                        </button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            ثبت کلاس
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Edit Class Modal */}
            <Modal isOpen={!!editingClass} onClose={() => setEditingClass(null)} title="ویرایش کلاس">
                {editingClass && (
                    <form onSubmit={handleUpdateClass} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">نام کلاس</label>
                            <input 
                                type="text"
                                value={editingClass.title}
                                onChange={(e) => setEditingClass({...editingClass, title: e.target.value})}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">پایه تحصیلی</label>
                            <select 
                                value={editingClass.gradeLevel.id}
                                onChange={(e) => {
                                    const selectedGrade = gradeLevels.find(g => g.id === parseInt(e.target.value));
                                    if (selectedGrade) {
                                        setEditingClass({...editingClass, gradeLevel: selectedGrade});
                                    }
                                }}
                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                                required
                            >
                                {gradeLevels.map(grade => (
                                    <option key={grade.id} value={grade.id}>{grade.title}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex gap-2 justify-end pt-4">
                            <button type="button" onClick={() => setEditingClass(null)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                                انصراف
                            </button>
                            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                ذخیره تغییرات
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* Assign Students Modal */}
            <Modal 
                isOpen={!!assigningStudents} 
                onClose={() => {
                    setAssigningStudents(null);
                    setSelectedStudents([]);
                }} 
                title="افزودن دانش‌آموز به کلاس"
                size="lg"
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        دانش‌آموزانی که به هیچ کلاسی اختصاص نیافته‌اند: {availableStudents.length} نفر
                    </p>
                    
                    {availableStudents.length === 0 ? (
                        <div className="text-center py-8 bg-gray-50 rounded-lg">
                            <Users className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                            <p className="text-gray-600">همه دانش‌آموزان به کلاس اختصاص یافته‌اند</p>
                        </div>
                    ) : (
                        <>
                            <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                                {availableStudents.map(student => (
                                    <label 
                                        key={student.id}
                                        className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                                    >
                                        <input 
                                            type="checkbox"
                                            checked={selectedStudents.includes(student.id)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedStudents([...selectedStudents, student.id]);
                                                } else {
                                                    setSelectedStudents(selectedStudents.filter(id => id !== student.id));
                                                }
                                            }}
                                            className="w-4 h-4 text-blue-600 rounded"
                                        />
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-800">
                                                {student.firstName} {student.lastName}
                                            </p>
                                            <p className="text-sm text-gray-500">کد ملی: {student.nationalCode}</p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                            
                            <div className="flex justify-between items-center pt-4 border-t">
                                <p className="text-sm text-gray-600">
                                    {selectedStudents.length} نفر انتخاب شده
                                </p>
                                <div className="flex gap-2">
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            setAssigningStudents(null);
                                            setSelectedStudents([]);
                                        }}
                                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                                    >
                                        انصراف
                                    </button>
                                    <button 
                                        onClick={handleAssignStudents}
                                        disabled={selectedStudents.length === 0}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                    >
                                        افزودن به کلاس
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </Modal>
        </div>
    );
}
