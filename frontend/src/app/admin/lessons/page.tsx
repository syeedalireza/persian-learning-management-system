'use client';

import { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { 
    Trash2, Plus, Eye, Edit2, Copy, BookOpen, Filter, Search,
    Video, FileText, ClipboardList, Clock, Users, Award, Download
} from 'lucide-react';

interface GradeLevel {
    id: number;
    title: string;
}

interface Teacher {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
}

interface Lesson {
    id: string;
    title: string;
    description?: string;
    type: 'video' | 'quiz' | 'article';
    contentUrl?: string;
    textContent?: string;
    durationMinutes: number;
    isFreePreview: boolean;
    gradeLevel?: GradeLevel;
    teacher?: Teacher;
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

type LessonType = 'video' | 'quiz' | 'article';

export default function LessonsManagement() {
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
    const [selectedLessons, setSelectedLessons] = useState<string[]>([]);

    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState<LessonType | 'all'>('all');
    const [filterGradeLevel, setFilterGradeLevel] = useState<number | 'all'>('all');
    const [filterTeacher, setFilterTeacher] = useState<string | 'all'>('all');
    const [filterFree, setFilterFree] = useState<boolean | 'all'>('all');
    const [sortBy, setSortBy] = useState<string>('createdAt');
    const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');

    // Form states
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'video' as LessonType,
        contentUrl: '',
        textContent: '',
        durationMinutes: 0,
        isFreePreview: false,
        gradeLevelId: '',
        teacherId: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        fetchLessons();
    }, [searchTerm, filterType, filterGradeLevel, filterTeacher, filterFree, sortBy, sortOrder]);

    const fetchData = async () => {
        try {
            await Promise.all([
                fetchLessons(),
                fetchStats(),
                fetchGradeLevels(),
                fetchTeachers(),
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
            if (filterType !== 'all') params.append('type', filterType);
            if (filterGradeLevel !== 'all') params.append('gradeLevelId', filterGradeLevel.toString());
            if (filterTeacher !== 'all') params.append('teacherId', filterTeacher);
            if (filterFree !== 'all') params.append('isFreePreview', filterFree.toString());
            params.append('sortBy', sortBy);
            params.append('sortOrder', sortOrder);

            const response = await api.get(`/lessons?${params.toString()}`);
            setLessons(response.data);
        } catch (error) {
            console.error('Failed to fetch lessons', error);
            alert('خطا در دریافت لیست درس‌ها');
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
            // Don't show alert for this, it's optional data
        }
    };

    const fetchTeachers = async () => {
        try {
            const response = await api.get('/users?role=teacher');
            setTeachers(response.data || []);
        } catch (error: any) {
            console.error('Failed to fetch teachers', error);
            setTeachers([]);
            // Don't show alert for this, it's optional data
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
                ...formData,
                gradeLevelId: formData.gradeLevelId ? parseInt(formData.gradeLevelId) : undefined,
                teacherId: formData.teacherId || undefined,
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

    const handleEdit = (lesson: Lesson) => {
        setEditingLesson(lesson);
        setFormData({
            title: lesson.title,
            description: lesson.description || '',
            type: lesson.type,
            contentUrl: lesson.contentUrl || '',
            textContent: lesson.textContent || '',
            durationMinutes: lesson.durationMinutes,
            isFreePreview: lesson.isFreePreview,
            gradeLevelId: lesson.gradeLevel?.id.toString() || '',
            teacherId: lesson.teacher?.id || '',
        });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('آیا از حذف این درس اطمینان دارید؟')) {
            return;
        }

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

        if (!confirm(`آیا از حذف ${selectedLessons.length} درس انتخاب شده اطمینان دارید؟`)) {
            return;
        }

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
            type: 'video',
            contentUrl: '',
            textContent: '',
            durationMinutes: 0,
            isFreePreview: false,
            gradeLevelId: '',
            teacherId: '',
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

    const getLessonIcon = (type: LessonType) => {
        switch (type) {
            case 'video': return <Video size={18} className="text-blue-600" />;
            case 'quiz': return <ClipboardList size={18} className="text-purple-600" />;
            case 'article': return <FileText size={18} className="text-green-600" />;
        }
    };

    const getLessonTypeLabel = (type: LessonType) => {
        switch (type) {
            case 'video': return 'ویدیو';
            case 'quiz': return 'آزمون';
            case 'article': return 'مقاله';
        }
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
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <BookOpen size={20} className="text-blue-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.totalLessons}</p>
                        <p className="text-xs text-gray-500">کل درس‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Video size={20} className="text-blue-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.videoCount}</p>
                        <p className="text-xs text-gray-500">ویدیوها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <ClipboardList size={20} className="text-purple-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.quizCount}</p>
                        <p className="text-xs text-gray-500">آزمون‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <FileText size={20} className="text-green-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.articleCount}</p>
                        <p className="text-xs text-gray-500">مقاله‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Users size={20} className="text-orange-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.teachersCount}</p>
                        <p className="text-xs text-gray-500">معلم‌ها</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Clock size={20} className="text-indigo-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.totalDurationHours}</p>
                        <p className="text-xs text-gray-500">ساعت محتوا</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Download size={20} className="text-green-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.freeLessons}</p>
                        <p className="text-xs text-gray-500">رایگان</p>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex items-center justify-between mb-2">
                            <Award size={20} className="text-yellow-600" />
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{stats.gradeLevelsCount}</p>
                        <p className="text-xs text-gray-500">پایه‌ها</p>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="lg:col-span-2">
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
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as LessonType | 'all')}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">همه انواع</option>
                        <option value="video">ویدیو</option>
                        <option value="quiz">آزمون</option>
                        <option value="article">مقاله</option>
                    </select>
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
                        {teachers.map(teacher => (
                            <option key={teacher.id} value={teacher.id}>
                                {teacher.firstName} {teacher.lastName}
                            </option>
                        ))}
                    </select>
                    <select
                        value={filterFree.toString()}
                        onChange={(e) => setFilterFree(e.target.value === 'all' ? 'all' : e.target.value === 'true')}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">همه وضعیت‌ها</option>
                        <option value="true">رایگان</option>
                        <option value="false">محدود</option>
                    </select>
                </div>
                <div className="flex items-center gap-4 mt-4">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="createdAt">تاریخ ایجاد</option>
                        <option value="title">عنوان</option>
                        <option value="durationMinutes">مدت زمان</option>
                    </select>
                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as 'ASC' | 'DESC')}
                        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="DESC">نزولی</option>
                        <option value="ASC">صعودی</option>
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
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">نوع</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">پایه</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">معلم</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">مدت زمان</th>
                                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">وضعیت</th>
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
                                            <div className="flex items-center gap-2">
                                                {getLessonIcon(lesson.type)}
                                                <span className="text-sm text-gray-700">{getLessonTypeLabel(lesson.type)}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-700">
                                                {lesson.gradeLevel?.title || '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="text-sm text-gray-700">
                                                {lesson.teacher ? `${lesson.teacher.firstName} ${lesson.teacher.lastName}` : '-'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1 text-sm text-gray-700">
                                                <Clock size={14} />
                                                {lesson.durationMinutes} دقیقه
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                                lesson.isFreePreview 
                                                    ? 'bg-green-100 text-green-700' 
                                                    : 'bg-gray-100 text-gray-700'
                                            }`}>
                                                {lesson.isFreePreview ? '🆓 رایگان' : '🔒 محدود'}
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

            {/* Modal */}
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
                                    نوع درس <span className="text-red-500">*</span>
                                </label>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value="video"
                                            checked={formData.type === 'video'}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
                                            className="text-blue-600"
                                        />
                                        <Video size={18} />
                                        <span>ویدیو</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value="quiz"
                                            checked={formData.type === 'quiz'}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
                                            className="text-purple-600"
                                        />
                                        <ClipboardList size={18} />
                                        <span>آزمون</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            value="article"
                                            checked={formData.type === 'article'}
                                            onChange={(e) => setFormData({ ...formData, type: e.target.value as LessonType })}
                                            className="text-green-600"
                                        />
                                        <FileText size={18} />
                                        <span>مقاله</span>
                                    </label>
                                </div>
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
                                    {teachers.map(teacher => (
                                        <option key={teacher.id} value={teacher.id}>
                                            {teacher.firstName} {teacher.lastName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {formData.type === 'video' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        URL ویدیو
                                    </label>
                                    <input
                                        type="url"
                                        value={formData.contentUrl}
                                        onChange={(e) => setFormData({ ...formData, contentUrl: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="https://..."
                                    />
                                </div>
                            )}

                            {formData.type === 'article' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        متن مقاله
                                    </label>
                                    <textarea
                                        value={formData.textContent}
                                        onChange={(e) => setFormData({ ...formData, textContent: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={6}
                                    />
                                </div>
                            )}

                            {formData.type === 'quiz' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        URL یا محتوای آزمون
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.contentUrl}
                                        onChange={(e) => setFormData({ ...formData, contentUrl: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    مدت زمان (دقیقه)
                                </label>
                                <input
                                    type="number"
                                    value={formData.durationMinutes}
                                    onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 0 })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    min="0"
                                />
                            </div>

                            <div>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={formData.isFreePreview}
                                        onChange={(e) => setFormData({ ...formData, isFreePreview: e.target.checked })}
                                        className="rounded border-gray-300"
                                    />
                                    <span className="text-sm font-medium text-gray-700">
                                        این درس رایگان است (پیش‌نمایش رایگان)
                                    </span>
                                </label>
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
        </div>
    );
}
