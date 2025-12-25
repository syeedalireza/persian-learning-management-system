import { useState } from 'react';
import api from '@/utils/api';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  parentId: string | null;
}

export default function CreateFolderModal({ isOpen, onClose, onSuccess, parentId }: CreateFolderModalProps) {
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    try {
      setLoading(true);
      await api.post('/archives/folders', { title, parentId });
      setTitle('');
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert('خطا در ایجاد پوشه');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-sm p-6 shadow-2xl">
        <h2 className="text-xl font-bold mb-4">ایجاد پوشه جدید</h2>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            type="text"
            className="w-full p-3 border rounded-lg mb-4"
            placeholder="نام پوشه"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 bg-gray-100 p-2 rounded text-gray-700">انصراف</button>
            <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
              {loading ? '...' : 'ایجاد'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

