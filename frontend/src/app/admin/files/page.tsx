'use client';

import { useState, useEffect } from 'react';
import api from '@/utils/api';
import toast from 'react-hot-toast';
import { Trash2, Copy, Upload, File as FileIcon, Image as ImageIcon } from 'lucide-react';

interface FileEntity {
    id: string;
    filename: string;
    key: string;
    url: string;
    mimetype: string;
    size: number;
    createdAt: string;
}

export default function FilesPage() {
    const [files, setFiles] = useState<FileEntity[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchFiles = async (pageNum = 1) => {
        try {
            setLoading(true);
            const res = await api.get(`/files?page=${pageNum}&limit=12`);
            setFiles(res.data.data);
            setTotalPages(res.data.lastPage);
            setPage(pageNum);
        } catch (error) {
            console.error(error);
            toast.error('خطا در دریافت فایل‌ها');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        try {
            setUploading(true);
            await api.post('/files/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            toast.success('فایل با موفقیت آپلود شد');
            fetchFiles(1);
        } catch (error) {
            console.error(error);
            toast.error('خطا در آپلود فایل');
        } finally {
            setUploading(false);
            e.target.value = ''; // Reset input
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('آیا از حذف این فایل اطمینان دارید؟')) return;
        try {
            await api.delete(`/files/${id}`);
            toast.success('فایل حذف شد');
            fetchFiles(page);
        } catch (error) {
            console.error(error);
            toast.error('خطا در حذف فایل');
        }
    };

    const copyToClipboard = (url: string) => {
        navigator.clipboard.writeText(url);
        toast.success('لینک کپی شد');
    };

    const formatSize = (bytes: number) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const isImage = (mime: string) => mime.startsWith('image/');

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">مدیریت فایل‌ها</h1>
                <div className="relative">
                    <input
                        type="file"
                        onChange={handleUpload}
                        className="hidden"
                        id="file-upload"
                        disabled={uploading}
                    />
                    <label
                        htmlFor="file-upload"
                        className={`flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <Upload size={20} />
                        {uploading ? 'در حال آپلود...' : 'آپلود فایل جدید'}
                    </label>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10">در حال بارگذاری...</div>
            ) : files.length === 0 ? (
                <div className="text-center py-10 text-gray-500 bg-white rounded-lg border border-dashed">
                    فایلی وجود ندارد
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {files.map((file) => (
                        <div key={file.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-shadow">
                            <div className="aspect-video bg-gray-50 flex items-center justify-center relative border-b border-gray-100">
                                {isImage(file.mimetype) ? (
                                    <img src={file.url} alt={file.filename} className="w-full h-full object-cover" />
                                ) : (
                                    <FileIcon size={48} className="text-gray-300" />
                                )}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => copyToClipboard(file.url)}
                                        className="p-2 bg-white rounded-full text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                                        title="کپی لینک"
                                    >
                                        <Copy size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(file.id)}
                                        className="p-2 bg-white rounded-full text-gray-700 hover:text-red-600 hover:bg-red-50 transition-colors"
                                        title="حذف"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            <div className="p-3">
                                <h3 className="font-medium text-gray-800 text-sm truncate text-right" title={file.filename}>
                                    {file.filename}
                                </h3>
                                <div className="flex justify-between items-center mt-2 text-xs text-gray-500">
                                    <span>{formatSize(file.size)}</span>
                                    <span>{new Date(file.createdAt).toLocaleDateString('fa-IR')}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-8">
                    <button
                        onClick={() => fetchFiles(page - 1)}
                        disabled={page === 1}
                        className="px-3 py-1 rounded border disabled:opacity-50"
                    >
                        قبلی
                    </button>
                    <span className="px-3 py-1">{page} / {totalPages}</span>
                    <button
                        onClick={() => fetchFiles(page + 1)}
                        disabled={page === totalPages}
                        className="px-3 py-1 rounded border disabled:opacity-50"
                    >
                        بعدی
                    </button>
                </div>
            )}
        </div>
    );
}

