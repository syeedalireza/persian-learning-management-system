'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, Filter, MoreVertical, Mail, Phone, User as UserIcon, Eye, Edit2 } from 'lucide-react';
import api from '../../../utils/api';
import ParentModal from '../../../components/ParentModal';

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
    email?: string;
    phone: string;
    address: string;
    isActive: boolean;
    children?: Student[];
}

interface PaginationData {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export default function ParentsPage() {
    const [parents, setParents] = useState<Parent[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [pagination, setPagination] = useState<PaginationData | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    
    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'view' | 'edit' | 'create'>('view');
    const [selectedParent, setSelectedParent] = useState<Parent | null>(null);

    const fetchParents = async (page = 1, search = '') => {
        try {
            setLoading(true);
            const response = await api.get('/users/parents', {
                params: {
                    page,
                    limit: 10,
                    search: search || undefined
                }
            });
            setParents(response.data.items);
            setPagination({
                total: response.data.total,
                page: response.data.page,
                limit: response.data.limit,
                totalPages: response.data.totalPages
            });
        } catch (error) {
            console.error('Failed to fetch parents', error);
            // alert('خطا در دریافت لیست والدین');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchParents(currentPage, searchQuery);
    }, [currentPage, searchQuery]);

    const handleCreate = () => {
        setSelectedParent(null);
        setModalMode('create');
        setIsModalOpen(true);
    };

    const handleView = (parent: Parent) => {
        setSelectedParent(parent);
        setModalMode('view');
        setIsModalOpen(true);
    };

    const handleEdit = (parent: Parent) => {
        setSelectedParent(parent);
        setModalMode('edit');
        setIsModalOpen(true);
    };

    const handleModalSuccess = () => {
        setIsModalOpen(false);
        fetchParents(currentPage, searchQuery);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">مدیریت والدین</h1>
                <button 
                    onClick={handleCreate}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Plus size={20} />
                    <span>افزودن والد جدید</span>
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input 
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="جستجو بر اساس نام، شماره تماس..."
                            className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    {/* <button className="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-2">
                        <Filter size={20} />
                        <span>فیلترها</span>
                    </button> */}
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="bg-gray-50 text-gray-600 text-sm">
                            <tr>
                                <th className="px-6 py-4 font-medium">نام و نام خانوادگی</th>
                                <th className="px-6 py-4 font-medium">شماره تماس</th>
                                <th className="px-6 py-4 font-medium">فرزندان</th>
                                <th className="px-6 py-4 font-medium">وضعیت</th>
                                <th className="px-6 py-4 font-medium">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {parents.length > 0 ? (
                                parents.map(parent => (
                                    <tr key={parent.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                                    <UserIcon size={20} />
                                                </div>
                                                <div>
                                                    <div className="font-medium text-gray-900">{parent.firstName} {parent.lastName}</div>
                                                    <div className="text-sm text-gray-500">{parent.nationalCode}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone size={16} />
                                                    <span dir="ltr">{parent.phone}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex -space-x-2 space-x-reverse">
                                                {parent.children && parent.children.length > 0 ? (
                                                    parent.children.map(child => (
                                                        <div 
                                                            key={child.id}
                                                            className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-xs border-2 border-white cursor-help" 
                                                            title={`${child.studentProfile?.firstName} ${child.studentProfile?.lastName}`}
                                                        >
                                                            {child.studentProfile?.firstName?.[0]}
                                                        </div>
                                                    ))
                                                ) : (
                                                    <span className="text-gray-400 text-sm">-</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                                                parent.isActive 
                                                    ? 'bg-green-50 text-green-700 border-green-200' 
                                                    : 'bg-red-50 text-red-700 border-red-200'
                                            }`}>
                                                {parent.isActive ? 'فعال' : 'غیرفعال'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleView(parent)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="مشاهده">
                                                    <Eye size={18} />
                                                </button>
                                                <button onClick={() => handleEdit(parent)} className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg" title="ویرایش">
                                                    <Edit2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        {loading ? 'در حال بارگذاری...' : 'هیچ والدی یافت نشد'}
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
                            نمایش {((pagination.page - 1) * pagination.limit) + 1} تا {Math.min(pagination.page * pagination.limit, pagination.total)} از {pagination.total} مورد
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

            <ParentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                parent={selectedParent}
                mode={modalMode}
                onSuccess={handleModalSuccess}
            />
        </div>
    );
}
