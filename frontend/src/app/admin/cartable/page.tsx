'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { 
    Search, 
    Plus, 
    ArrowDownLeft, 
    ArrowUpRight, 
    RotateCcw,
    FileText,
    Eye,
    Inbox,
    Send,
    FileEdit,
    UserCheck,
    Calendar,
    CreditCard,
    Award,
    MoreHorizontal
} from 'lucide-react';

// Interfaces
interface Letter {
    id: string;
    subject: string;
    indicatorNumber: string;
    type: string;
    status: string;
    priority: string;
    createdAt: string;
    senderName?: string;
    receiverName?: string;
}

interface Workflow {
    id: string;
    letter: Letter;
    senderUser: { firstName: string; lastName: string; email: string };
    actionType: string;
    paraph: string;
    sentAt: string;
    viewedAt: string;
}

interface AdminRequest {
    id: string;
    type: string;
    status: string;
    createdAt: string;
    details: any;
}

export default function SecretariatPage() {
    const [activeTab, setActiveTab] = useState<'INBOX' | 'SENT' | 'DRAFTS' | 'REQUESTS'>('INBOX');
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Request Modal State
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [requestType, setRequestType] = useState('LEAVE');
    const [requestDetails, setRequestDetails] = useState<any>({});

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            let endpoint = '';
            let params: any = {};

            switch (activeTab) {
                case 'INBOX':
                    endpoint = '/secretariat/cartable';
                    break;
                case 'SENT': // Showing all letters for now as "Tracking"
                    endpoint = '/secretariat';
                    // In a real scenario, we might want ?createdById=me
                    break;
                case 'DRAFTS':
                    endpoint = '/secretariat';
                    params.status = 'DRAFT';
                    break;
                case 'REQUESTS':
                    endpoint = '/secretariat/requests';
                    params.mine = true;
                    break;
            }

            if (searchTerm) params.search = searchTerm;

            const response = await api.get(endpoint, { params });
            setData(response.data);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchData();
    };

    const handleSubmitRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.post('/secretariat/requests', {
                type: requestType,
                details: requestDetails
            });
            setIsRequestModalOpen(false);
            setRequestDetails({});
            fetchData();
        } catch (error) {
            console.error('Error creating request:', error);
            alert('خطا در ثبت درخواست');
        }
    };

    // Helpers
    const getRequestTypeLabel = (type: string) => {
        switch (type) {
            case 'LEAVE': return { text: 'مرخصی', icon: Calendar, color: 'text-orange-600 bg-orange-50' };
            case 'LOAN': return { text: 'وام / مساعده', icon: CreditCard, color: 'text-green-600 bg-green-50' };
            case 'CERTIFICATE': return { text: 'گواهی', icon: Award, color: 'text-blue-600 bg-blue-50' };
            default: return { text: type, icon: FileText, color: 'text-gray-600' };
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'DRAFT': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">پیش‌نویس</span>;
            case 'PENDING': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">در انتظار بررسی</span>;
            case 'APPROVED': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">تایید شده</span>;
            case 'REJECTED': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">رد شده</span>;
            case 'FINALIZED': return <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">نهایی شده</span>;
            default: return <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Header Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm">کارتابل جاری</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">{activeTab === 'INBOX' ? data.length : '-'}</h3>
                    </div>
                    <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                        <Inbox size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm">نامه‌های ارسالی</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">-</h3>
                    </div>
                    <div className="h-12 w-12 bg-green-50 rounded-full flex items-center justify-center text-green-600">
                        <Send size={24} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-gray-500 text-sm">درخواست‌های من</p>
                        <h3 className="text-2xl font-bold text-gray-800 mt-1">{activeTab === 'REQUESTS' ? data.length : '-'}</h3>
                    </div>
                    <div className="h-12 w-12 bg-orange-50 rounded-full flex items-center justify-center text-orange-600">
                        <UserCheck size={24} />
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[500px] flex flex-col">
                {/* Tabs */}
                <div className="border-b border-gray-200 px-6 pt-4 flex items-center justify-between">
                    <div className="flex gap-6 overflow-x-auto">
                        <button 
                            onClick={() => setActiveTab('INBOX')}
                            className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
                                activeTab === 'INBOX' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <Inbox size={18} />
                            کارتابل جاری
                        </button>
                        <button 
                            onClick={() => setActiveTab('SENT')}
                            className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
                                activeTab === 'SENT' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <Send size={18} />
                            پیگیری مکاتبات
                        </button>
                        <button 
                            onClick={() => setActiveTab('DRAFTS')}
                            className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
                                activeTab === 'DRAFTS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <FileEdit size={18} />
                            پیش‌نویس‌ها
                        </button>
                        <button 
                            onClick={() => setActiveTab('REQUESTS')}
                            className={`pb-4 px-2 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
                                activeTab === 'REQUESTS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <UserCheck size={18} />
                            درخواست‌های من
                        </button>
                    </div>

                    <div className="mb-2">
                        {activeTab === 'REQUESTS' ? (
                            <button 
                                onClick={() => setIsRequestModalOpen(true)}
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors"
                            >
                                <Plus size={16} />
                                ثبت درخواست جدید
                            </button>
                        ) : (
                            <Link href="/admin/cartable/create">
                                <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                                    <Plus size={16} />
                                    ثبت نامه جدید
                                </button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Toolbar */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <form onSubmit={handleSearch} className="relative w-full max-w-md">
                        <input 
                            type="text" 
                            placeholder="جستجو..." 
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    </form>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <Inbox size={48} className="mb-4 opacity-50" />
                            <p>موردی یافت نشد.</p>
                        </div>
                    ) : (
                        <table className="w-full text-right">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    {activeTab === 'INBOX' ? (
                                        <>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">موضوع نامه</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">فرستنده</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">نوع ارجاع</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">تاریخ ارجاع</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">عملیات</th>
                                        </>
                                    ) : activeTab === 'REQUESTS' ? (
                                        <>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">نوع درخواست</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">جزئیات</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">تاریخ ثبت</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">وضعیت</th>
                                        </>
                                    ) : (
                                        <>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">شماره / موضوع</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">نوع</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">تاریخ</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">وضعیت</th>
                                            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">عملیات</th>
                                        </>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data.map((item: any) => {
                                    if (activeTab === 'INBOX') {
                                        const workflow = item as Workflow;
                                        return (
                                            <tr key={workflow.id} className="hover:bg-blue-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{workflow.letter.subject}</div>
                                                    <div className="text-xs text-gray-500 mt-1 font-mono">{workflow.letter.indicatorNumber}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {workflow.senderUser ? `${workflow.senderUser.firstName} ${workflow.senderUser.lastName}` : 'سیستم'}
                                                </td>
                                                <td className="px-6 py-4 text-sm">
                                                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                                                        {workflow.actionType === 'ACTION' ? 'جهت اقدام' : 'جهت اطلاع'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(workflow.sentAt).toLocaleDateString('fa-IR')}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Link href={`/admin/cartable/${workflow.letter.id}`}>
                                                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">مشاهده</button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    } else if (activeTab === 'REQUESTS') {
                                        const req = item as AdminRequest;
                                        const typeInfo = getRequestTypeLabel(req.type);
                                        const Icon = typeInfo.icon;
                                        return (
                                            <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${typeInfo.color}`}>
                                                        <Icon size={14} />
                                                        {typeInfo.text}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                                                    {JSON.stringify(req.details)}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(req.createdAt).toLocaleDateString('fa-IR')}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(req.status)}
                                                </td>
                                            </tr>
                                        );
                                    } else {
                                        // Sent / Drafts
                                        const letter = item as Letter;
                                        return (
                                            <tr key={letter.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="font-medium text-gray-900">{letter.subject}</div>
                                                    <div className="text-xs text-gray-500 mt-1 font-mono">{letter.indicatorNumber || '---'}</div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {letter.type}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {new Date(letter.createdAt).toLocaleDateString('fa-IR')}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(letter.status)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Link href={`/admin/cartable/${letter.id}`}>
                                                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">مشاهده</button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    }
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Create Request Modal */}
            {isRequestModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-800">ثبت درخواست اداری جدید</h3>
                            <button onClick={() => setIsRequestModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <MoreHorizontal size={24} className="rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmitRequest} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">نوع درخواست</label>
                                <select 
                                    className="w-full p-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={requestType}
                                    onChange={(e) => setRequestType(e.target.value)}
                                >
                                    <option value="LEAVE">مرخصی</option>
                                    <option value="LOAN">وام / مساعده</option>
                                    <option value="CERTIFICATE">گواهی (اشتغال/حقوق)</option>
                                    <option value="OTHER">سایر</option>
                                </select>
                            </div>

                            {/* Dynamic Fields based on Type */}
                            {requestType === 'LEAVE' && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">از تاریخ</label>
                                            <input 
                                                type="text" 
                                                placeholder="۱۴۰۳/--/--"
                                                className="w-full p-2.5 border border-gray-200 rounded-lg"
                                                onChange={(e) => setRequestDetails({...requestDetails, fromDate: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">تا تاریخ</label>
                                            <input 
                                                type="text" 
                                                placeholder="۱۴۰۳/--/--"
                                                className="w-full p-2.5 border border-gray-200 rounded-lg"
                                                onChange={(e) => setRequestDetails({...requestDetails, toDate: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">نوع مرخصی</label>
                                        <select 
                                            className="w-full p-2.5 border border-gray-200 rounded-lg"
                                            onChange={(e) => setRequestDetails({...requestDetails, leaveType: e.target.value})}
                                        >
                                            <option value="daily">روزانه</option>
                                            <option value="hourly">ساعتی</option>
                                            <option value="sick">استعلاجی</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {requestType === 'LOAN' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">مبلغ درخواستی (ریال)</label>
                                    <input 
                                        type="number" 
                                        className="w-full p-2.5 border border-gray-200 rounded-lg"
                                        onChange={(e) => setRequestDetails({...requestDetails, amount: e.target.value})}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">توضیحات تکمیلی</label>
                                <textarea 
                                    className="w-full p-2.5 border border-gray-200 rounded-lg h-24"
                                    onChange={(e) => setRequestDetails({...requestDetails, description: e.target.value})}
                                ></textarea>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button" 
                                    onClick={() => setIsRequestModalOpen(false)}
                                    className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                >
                                    انصراف
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
                                >
                                    ثبت درخواست
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
