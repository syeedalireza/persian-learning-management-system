'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
    Trash2, Plus, Edit2, Copy, BookOpen, Search, School, Calendar, Clock, X
} from 'lucide-react';

interface GradeLevel {
    id: number;
    title: string;
}

interface Teacher {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    teacherProfile?: {
        firstName: string;
        lastName: string;
        degree: string;
        specialization?: string;
    };
}

interface Classroom {
    id: string;
    title: string;
    gradeLevel: GradeLevel;
}

interface Schedule {
    id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
}

interface Lesson {
    id: string;
    title: string;
    description?: string;
    gradeLevel?: GradeLevel;
    teacher?: Teacher;
    classroom?: Classroom;
    createdAt: string;
}

interface Stats {
    totalLessons: number;
    videoCount: number;
    quizCount: number;
    articleCount: number;
    freeLessons: number;
    totalDurationHours: number;
    teachersCount: number;
    gradeLevelsCount: number;
}

const DAYS_OF_WEEK = [
    { key: 'SATURDAY', label: 'شنبه' },
    { key: 'SUNDAY', label: 'یکشنبه' },
    { key: 'MONDAY', label: 'دوشنبه' },
    { key: 'TUESDAY', label: 'سه‌شنبه' },
    { key: 'WEDNESDAY', label: 'چهارشنبه' },
    { key: 'THURSDAY', label: 'پنجشنبه' },
    { key: 'FRIDAY', label: 'جمعه' },
];

export default function LessonsManagement() {
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [classrooms, setClassrooms] = useState<Classroom[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
    const [schedulingLesson, setSchedulingLesson] = useState<Lesson | null>(null);
    const [lessonSchedules, setLessonSchedules] = useState<Schedule[]>([]);
    const [selectedLessons, setSelectedLessons] = useState<string[]>([]);

    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [filterGradeLevel, setFilterGradeLevel] = useState<number | 'all'>('all');
    const [filterTeacher, setFilterTeacher] = useState<string | 'all'>('all');
    const [sortBy, setSortBy] = useState<string>('createdAt');
    const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

    // Form states
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        gradeLevelId: '',
        teacherId: '',
        classroomId: '',
    });

    // Schedule form
    const [scheduleForm, setScheduleForm] = useState({
        dayOfWeek: '',
        startTime: '',
        endTime: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        fetchLessons();
    }, [searchTerm, filterGradeLevel, filterTeacher, sortBy, sortOrder]);

    const fetchData = async () => {
        try {
            await Promise.all([
                fetchLessons(),
                fetchStats(),
                fetchGradeLevels(),
                fetchTeachers(),
                fetchClassrooms(),
            ]);
        } catch (error) {
            console.error('Failed to fetch data', error);
        }
    };

    const fetchLessons = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (filterGradeLevel !== 'all') params.append('gradeLevelId', filterGradeLevel.toString());
            if (filterTeacher !== 'all') params.append('teacherId', filterTeacher);
            params.append('sortBy', sortBy);
            params.append('sortOrder', sortOrder);

            const response = await api.get(`/lessons?${params.toString()}`);
            setLessons(response.data);
        } catch (error) {
            console.error('Failed to fetch lessons', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await api.get('/lessons/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch stats', error);
        }
    };

    const fetchGradeLevels = async () => {
        try {
            const response = await api.get('/school/grade-levels');
            setGradeLevels(response.data || []);
        } catch (error: any) {
            console.error('Failed to fetch grade levels', error);
            setGradeLevels([]);
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await api.get('/users?role=teacher');
            setTeachers(response.data || []);
        } catch (error: any) {
            console.error('Failed to fetch teachers', error);
            setTeachers([]);
        }
    };

    const fetchClassrooms = async () => {
        try {
            const response = await api.get('/school/classrooms');
            setClassrooms(response.data || []);
        } catch (error: any) {
            console.error('Failed to fetch classrooms', error);
            setClassrooms([]);
        }
    };

    const fetchLessonSchedules = async (lessonId: string) => {
        try {
            const response = await api.get(`/lessons/${lessonId}/schedules`);
            setLessonSchedules(response.data || []);
        } catch (error) {
            console.error('Failed to fetch schedules', error);
            setLessonSchedules([]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!formData.title || formData.title.length < 3) {
            alert('عنوان درس باید حداقل ۳ کاراکتر باشد');
            return;
        }

        try {
            const payload = {
                title: formData.title,
                description: formData.description || undefined,
                gradeLevelId: formData.gradeLevelId ? parseInt(formData.gradeLevelId) : undefined,
                teacherId: formData.teacherId || undefined,
                classroomId: formData.classroomId || undefined,
            };

            if (editingLesson) {
                await api.patch(`/lessons/${editingLesson.id}`, payload);
                alert('درس با موفقیت ویرایش شد');
            } else {
                await api.post('/lessons', payload);
                alert('درس با موفقیت ایجاد شد');
            }

            setShowModal(false);
            resetForm();
            fetchData();
        } catch (error: any) {
            console.error('Failed to save lesson', error);
            alert(error.response?.data?.message || 'خطا در ذخیره درس');
        }
    };

    const handleScheduleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!scheduleForm.dayOfWeek || !scheduleForm.startTime || !scheduleForm.endTime) {
            alert('لطفاً تمام فیلدها را پر کنید');
            return;
        }

        if (!schedulingLesson) return;

        try {
            await api.post(`/lessons/${schedulingLesson.id}/schedules`, scheduleForm);
            alert('برنامه با موفقیت اضافه شد');
            setScheduleForm({ dayOfWeek: '', startTime: '', endTime: '' });
            fetchLessonSchedules(schedulingLesson.id);
        } catch (error: any) {
            console.error('Failed to add schedule', error);
            alert(error.response?.data?.message || 'خطا در افزودن برنامه');
        }
    };

    const handleDeleteSchedule = async (scheduleId: string) => {
        if (!confirm('آیا از حذف این برنامه اطمینان دارید؟')) return;
        if (!schedulingLesson) return;

        try {
            await api.delete(`/lessons/${schedulingLesson.id}/schedules/${scheduleId}`);
            alert('برنامه با موفقیت حذف شد');
            fetchLessonSchedules(schedulingLesson.id);
        } catch (error) {
            console.error('Failed to delete schedule', error);
            alert('خطا در حذف برنامه');
        }
    };

    const openScheduleModal = async (lesson: Lesson) => {
        setSchedulingLesson(lesson);
        await fetchLessonSchedules(lesson.id);
        setShowScheduleModal(true);
    };

    const handleEdit = (lesson: Lesson) => {
        setEditingLesson(lesson);
        setFormData({
            title: lesson.title,
            description: lesson.description || '',
            gradeLevelId: lesson.gradeLevel?.id.toString() || '',
            teacherId: lesson.teacher?.id || '',
            classroomId: lesson.classroom?.id || '',
        });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('آیا از حذف این درس اطمینان دارید؟')) return;

        try {
            await api.delete(`/lessons/${id}`);
            alert('درس با موفقیت حذف شد');
            fetchData();
        } catch (error) {
            console.error('Failed to delete lesson', error);
            alert('خطا در حذف درس');
        }
    };

    const handleDuplicate = async (lesson: Lesson) => {
        try {
            await api.post(`/lessons/${lesson.id}/duplicate`, {
                gradeLevelId: lesson.gradeLevel?.id,
                teacherId: lesson.teacher?.id,
                classroomId: lesson.classroom?.id,
            });
            alert('درس با موفقیت کپی شد');
            fetchData();
        } catch (error) {
            console.error('Failed to duplicate lesson', error);
            alert('خطا در کپی درس');
        }
    };

    const handleBulkDelete = async () => {
        if (selectedLessons.length === 0) {
            alert('لطفاً حداقل یک درس را انتخاب کنید');
            return;
        }

        if (!confirm(`آیا از حذف ${selectedLessons.length} درس انتخاب شده اطمینان دارید؟`)) return;

        try {
            await api.delete('/lessons/bulk', { data: { ids: selectedLessons } });
            alert('درس‌های انتخاب شده با موفقیت حذف شدند');
            setSelectedLessons([]);
            fetchData();
        } catch (error) {
            console.error('Failed to bulk delete', error);
            alert('خطا در حذف گروهی');
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            gradeLevelId: '',
            teacherId: '',
            classroomId: '',
        });
        setEditingLesson(null);
    };

    const openCreateModal = () => {
        resetForm();
        setShowModal(true);
    };

    const toggleSelectLesson = (id: string) => {
        setSelectedLessons(prev =>
            prev.includes(id) ? prev.filter(lessonId => lessonId !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedLessons.length === lessons.length) {
            setSelectedLessons([]);
        } else {
            setSelectedLessons(lessons.map(l => l.id));
        }
    };

    const getScheduleForDay = (dayKey: string) => {
        return lessonSchedules.find(s => s.dayOfWeek === dayKey);
    };

    if (loading && !stats) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">مدیریت درس‌ها</h2>
                    <p className="text-gray-500 text-sm mt-1">مدیریت و سازماندهی تمام درس‌های آموزشی</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                    <Plus size={20} />
                    افزودن درس جدید
                </button>
            </div>

            {/* Stats */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <BookOpen size={20} className="text-blue-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.totalLessons}</p>
                        <p className="text-xs text-gray-500">کل درس‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <School size={20} className="text-purple-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{classrooms.length}</p>
                        <p className="text-xs text-gray-500">کلاس‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Clock size={20} className="text-orange-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.teachersCount}</p>
                        <p className="text-xs text-gray-500">معلم‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Calendar size={20} className="text-green-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.gradeLevelsCount}</p>
                        <p className="text-xs text-gray-500">پایه‌ها</p>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-2">
                        <div className="relative">
                            <Search size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="جستجو در عنوان درس..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    <select
                        value={filterGradeLevel}
                        onChange={(e) => setFilterGradeLevel(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">همه پایه‌ها</option>
                        {gradeLevels.map(grade => (
                            <option key={grade.id} value={grade.id}>{grade.title}</option>
                        ))}
                    </select>
                    <select
                        value={filterTeacher}
                        onChange={(e) => setFilterTeacher(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">همه معلم‌ها</option>
                        {teachers.map(teacher => {
                            const firstName = teacher.teacherProfile?.firstName || teacher.firstName || '';
                            const lastName = teacher.teacherProfile?.lastName || teacher.lastName || '';
                            return (
                                <option key={teacher.id} value={teacher.id}>
                                    {firstName} {lastName}
                                </option>
                            );
                        })}
                    </select>
                </div>
            </div>

            {/* Bulk Actions */}
            {selectedLessons.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg flex items-center justify-between">
                    <p className="text-blue-800 font-medium">{selectedLessons.length} درس انتخاب شده</p>
                    <button
                        onClick={handleBulkDelete}
                        className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                        <Trash2 size={18} />
                        حذف گروهی
                    </button>
                </div>
            )}

            {/* Lessons List */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : lessons.length === 0 ? (
                    <div className="text-center py-20">
                        <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">هیچ درسی یافت نشد</h3>
                        <p className="text-gray-500 mt-1">درس جدیدی ایجاد کنید یا فیلترها را تغییر دهید</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-4 py-3 text-right">
                                        <input
                                            type="checkbox"
                                            checked={selectedLessons.length === lessons.length}
                                            onChange={toggleSelectAll}
                                            className="rounded border-gray-300"
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">عنوان</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">پایه</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">کلاس</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">معلم</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">تاریخ</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">عملیات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {lessons.map((lesson) => (
                                    <tr key={lesson.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-4 py-3">
                                            <input
                                                type="checkbox"
                                                checked={selectedLessons.includes(lesson.id)}
                                                onChange={() => toggleSelectLesson(lesson.id)}
                                                className="rounded border-gray-300"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="font-medium text-gray-900">{lesson.title}</p>
                                                {lesson.description && (
                                                    <p className="text-sm text-gray-500 line-clamp-1">{lesson.description}</p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-700">
                                                {lesson.gradeLevel?.title || '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-700">
                                                {lesson.classroom?.title || '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-700">
                                                {lesson.teacher ? 
                                                    `${lesson.teacher.teacherProfile?.firstName || lesson.teacher.firstName || ''} ${lesson.teacher.teacherProfile?.lastName || lesson.teacher.lastName || ''}`.trim() || '-'
                                                    : '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-500">
                                                {new Date(lesson.createdAt).toLocaleDateString('fa-IR')}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => openScheduleModal(lesson)}
                                                    className="p-1.5 text-purple-600 hover:bg-purple-50 rounded transition-colors"
                                                    title="برنامه هفتگی"
                                                >
                                                    <Calendar size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(lesson)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                                    title="ویرایش"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDuplicate(lesson)}
                                                    className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                                                    title="کپی"
                                                >
                                                    <Copy size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(lesson.id)}
                                                    className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                                                    title="حذف"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Lesson Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-800">
                                {editingLesson ? 'ویرایش درس' : 'افزودن درس جدید'}
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    عنوان درس <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                    minLength={3}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    توضیحات
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows={3}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    پایه تحصیلی
                                </label>
                                <select
                                    value={formData.gradeLevelId}
                                    onChange={(e) => setFormData({ ...formData, gradeLevelId: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">انتخاب کنید</option>
                                    {gradeLevels.map(grade => (
                                        <option key={grade.id} value={grade.id}>{grade.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    معلم
                                </label>
                                <select
                                    value={formData.teacherId}
                                    onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">انتخاب کنید</option>
                                    {teachers.map(teacher => {
                                        const firstName = teacher.teacherProfile?.firstName || teacher.firstName || '';
                                        const lastName = teacher.teacherProfile?.lastName || teacher.lastName || '';
                                        return (
                                            <option key={teacher.id} value={teacher.id}>
                                                {firstName} {lastName}
                                            </option>
                                        );
                                    })}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    کلاس
                                </label>
                                <select
                                    value={formData.classroomId}
                                    onChange={(e) => setFormData({ ...formData, classroomId: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">انتخاب کنید</option>
                                    {classrooms.map(classroom => (
                                        <option key={classroom.id} value={classroom.id}>
                                            {classroom.title} - {classroom.gradeLevel?.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    لغو
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {editingLesson ? 'ذخیره تغییرات' : 'ایجاد درس'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Weekly Schedule Modal */}
            {showScheduleModal && schedulingLesson && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">برنامه هفتگی درس</h3>
                                <p className="text-sm text-gray-500 mt-1">{schedulingLesson.title}</p>
                            </div>
                            <button
                                onClick={() => setShowScheduleModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Weekly Calendar View */}
                            <div className="grid grid-cols-7 gap-2">
                                {DAYS_OF_WEEK.map(day => {
                                    const schedule = getScheduleForDay(day.key);
                                    return (
                                        <div key={day.key} className="border border-gray-200 rounded-lg overflow-hidden">
                                            <div className="bg-blue-50 p-2 text-center border-b border-gray-200">
                                                <p className="text-sm font-semibold text-gray-700">{day.label}</p>
                                            </div>
                                            <div className="p-3 min-h-[100px]">
                                                {schedule ? (
                                                    <div className="bg-green-50 border border-green-200 rounded p-2 relative">
                                                        <button
                                                            onClick={() => handleDeleteSchedule(schedule.id)}
                                                            className="absolute top-1 left-1 text-red-500 hover:text-red-700"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                        <p className="text-xs font-medium text-green-900">
                                                            {schedule.startTime.substring(0, 5)}
                                                        </p>
                                                        <p className="text-xs text-green-700">تا</p>
                                                        <p className="text-xs font-medium text-green-900">
                                                            {schedule.endTime.substring(0, 5)}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-gray-400 text-center">بدون برنامه</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Add Schedule Form */}
                            <div className="border-t border-gray-200 pt-6">
                                <h4 className="text-lg font-semibold text-gray-800 mb-4">افزودن برنامه جدید</h4>
                                <form onSubmit={handleScheduleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">روز هفته</label>
                                        <select
                                            value={scheduleForm.dayOfWeek}
                                            onChange={(e) => setScheduleForm({ ...scheduleForm, dayOfWeek: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        >
                                            <option value="">انتخاب کنید</option>
                                            {DAYS_OF_WEEK.map(day => (
                                                <option key={day.key} value={day.key}>{day.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">ساعت شروع</label>
                                        <input
                                            type="time"
                                            value={scheduleForm.startTime}
                                            onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">ساعت پایان</label>
                                        <input
                                            type="time"
                                            value={scheduleForm.endTime}
                                            onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button
                                            type="submit"
                                            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Plus size={18} />
                                            افزودن
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
