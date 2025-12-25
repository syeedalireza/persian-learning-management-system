import { useState, useEffect, useRef } from 'react';
import api from '@/utils/api';
import { PhysicalLocation } from '../types';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentFolderId: string | null;
}

export default function UploadModal({ isOpen, onClose, onSuccess, currentFolderId }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');
  const [locationId, setLocationId] = useState('');
  const [locations, setLocations] = useState<PhysicalLocation[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      fetchLocations();
    }
  }, [isOpen]);

  const fetchLocations = async () => {
    try {
      const res = await api.get('/archives/locations');
      setLocations(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      if (currentFolderId) formData.append('folderId', currentFolderId);
      if (locationId) formData.append('physicalLocationId', locationId);
      
      const tagList = tags.split(/[,،]+/).map(t => t.trim()).filter(Boolean);
      tagList.forEach(tag => formData.append('tags', tag));

      await api.post('/archives/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      onSuccess();
      onClose();
      resetForm();
    } catch (error) {
      console.error(error);
      alert('خطا در بارگذاری فایل');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setTitle('');
    setTags('');
    setLocationId('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">بارگذاری سند جدید</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">عنوان</label>
            <input
              type="text"
              required
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: قرارداد سال ۱۴۰۳"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">موقعیت فیزیکی</label>
            <select
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
            >
              <option value="">-- انتخاب کنید --</option>
              {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>{loc.title} ({loc.cabinet}/{loc.shelf})</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">برچسب‌ها (با کاما جدا کنید)</label>
            <input
              type="text"
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="محرمانه، مالی، ..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">فایل</label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors cursor-pointer"
                 onClick={() => fileInputRef.current?.click()}>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                        setFile(f);
                        if (!title) setTitle(f.name.split('.')[0]);
                    }
                }}
                required
              />
              {file ? (
                  <div className="text-blue-600 font-medium">{file.name}</div>
              ) : (
                  <div className="text-gray-500">
                      <span className="text-blue-500 font-medium">کلیک کنید</span> یا فایل را اینجا رها کنید
                  </div>
              )}
            </div>
          </div>

          <div className="pt-4 flex gap-3">
              <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-all"
              >
                  انصراف
              </button>
              <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-md transition-all disabled:opacity-50"
              >
                  {uploading ? 'در حال آپلود...' : 'ثبت سند'}
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}

