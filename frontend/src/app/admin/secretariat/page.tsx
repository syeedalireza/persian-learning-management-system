'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { 
    Search, 
    Filter, 
    Plus, 
    ArrowDownLeft, 
    ArrowUpRight, 
    RotateCcw,
    FileText,
    Eye
} from 'lucide-react';

export default function SecretariatPage() {
    const [letters, setLetters] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchLetters();
    }, [filterType]);

    const fetchLetters = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (filterType !== 'ALL') params.type = filterType;
            if (searchTerm) params.search = searchTerm;

            const response = await api.get('/secretariat', { params });
            setLetters(response.data);
        } catch (error) {
            console.error('Error fetching letters:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchLetters();
    };

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'INCOMING': return { text: 'وارده', icon: ArrowDownLeft, color: 'text-blue-600 bg-blue-50' };
            case 'OUTGOING': return { text: 'صادره', icon: ArrowUpRight, color: 'text-green-600 bg-green-50' };
            case 'INTERNAL': return { text: 'داخلی', icon: RotateCcw, color: 'text-gray-600 bg-gray-50' };
            default: return { text: type, icon: FileText, color: 'text-gray-600' };
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'DRAFT':
                return <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">پیش‌نویس</span>;
            case 'SENT':
                return <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">ارسال شده</span>;
            case 'RECEIVED':
                return <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">دریافت شده</span>;
            case 'ARCHIVED':
                return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">بایگانی</span>;
            default:
                return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">دبیرخانه و مکاتبات</h1>
                    <p className="text-sm text-gray-500 mt-1">مدیریت نامه‌های وارده، صادره و داخلی</p>
                </div>
                <Link href="/admin/secretariat/create">
                    <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg transition-colors shadow-sm font-medium">
                        <Plus size={20} />
                        ثبت نامه جدید
                    </button>
                </Link>
            </div>

            {/* Filters & Search */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="flex bg-gray-100 rounded-lg p-1 w-full md:w-auto overflow-x-auto">
                    {[
                        { id: 'ALL', label: 'همه' },
                        { id: 'INCOMING', label: 'وارده' },
                        { id: 'OUTGOING', label: 'صادره' },
                        { id: 'INTERNAL', label: 'داخلی' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setFilterType(tab.id)}
                            className={`
                                px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap
                                ${filterType === tab.id 
                                    ? 'bg-white text-gray-900 shadow-sm' 
                                    : 'text-gray-500 hover:text-gray-900'}
                            `}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSearch} className="relative w-full md:w-80">
                    <input 
                        type="text" 
                        placeholder="جستجو در موضوع..." 
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                </form>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : letters.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                        <FileText size={48} className="mb-4 opacity-50" />
                        <p>هیچ نامه‌ای یافت نشد.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">شماره نامه</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">موضوع</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">نوع</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">فرستنده / گیرنده</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">تاریخ</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">وضعیت</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">عملیات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {letters.map((letter) => {
                                    const typeInfo = getTypeLabel(letter.type);
                                    const TypeIcon = typeInfo.icon;
                                    return (
                                        <tr key={letter.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 text-sm text-gray-600 font-mono text-left" dir="ltr">{letter.letterNumber}</td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{letter.subject}</td>
                                            <td className="px-6 py-4">
                                                <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${typeInfo.color}`}>
                                                    <TypeIcon size={12} />
                                                    {typeInfo.text}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {letter.type === 'INCOMING' ? `از: ${letter.senderName || '-'}` :
                                                 letter.type === 'OUTGOING' ? `به: ${letter.recipientName || '-'}` :
                                                 '-'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">
                                                {new Date(letter.createdAt).toLocaleDateString('fa-IR')}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(letter.status)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <Link href={`/admin/secretariat/${letter.id}`}>
                                                    <button className="flex items-center gap-1.5 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors">
                                                        <Eye size={16} />
                                                        مشاهده
                                                    </button>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
