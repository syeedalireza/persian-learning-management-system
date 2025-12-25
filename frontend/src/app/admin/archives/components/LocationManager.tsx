'use client';

import { useState, useEffect } from 'react';
import api from '@/utils/api';
import { PhysicalLocation } from '../types';

interface LocationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (location: PhysicalLocation) => void; // If used as a selector
}

export default function LocationManager({ isOpen, onClose, onSelect }: LocationManagerProps) {
  const [locations, setLocations] = useState<PhysicalLocation[]>([]);
  const [loading, setLoading] = useState(false);
  
  // New Location Form
  const [title, setTitle] = useState('');
  const [cabinet, setCabinet] = useState('');
  const [shelf, setShelf] = useState('');
  const [box, setBox] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchLocations();
    }
  }, [isOpen]);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/archives/locations');
      setLocations(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/archives/locations', { title, cabinet, shelf, box });
      setTitle('');
      setCabinet('');
      setShelf('');
      setBox('');
      fetchLocations();
    } catch (error) {
      alert('خطا در ایجاد موقعیت');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold">مدیریت موقعیت‌های فیزیکی</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {/* Add Form */}
          <form onSubmit={handleSubmit} className="bg-gray-50 p-4 rounded-lg mb-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">عنوان (مثال: اتاق بایگانی)</label>
              <input 
                value={title} onChange={e => setTitle(e.target.value)} 
                className="w-full p-2 border rounded text-sm" required 
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">کمد/قفسه</label>
              <input 
                value={cabinet} onChange={e => setCabinet(e.target.value)} 
                className="w-full p-2 border rounded text-sm" required 
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">ردیف/طبقه</label>
              <input 
                value={shelf} onChange={e => setShelf(e.target.value)} 
                className="w-full p-2 border rounded text-sm" required 
              />
            </div>
            <div>
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded text-sm hover:bg-blue-700">
                    افزودن
                </button>
            </div>
             <div className="md:col-span-5">
              <label className="text-xs text-gray-500 mb-1 block">جعبه/زونکن</label>
              <input 
                value={box} onChange={e => setBox(e.target.value)} 
                className="w-full p-2 border rounded text-sm" required 
              />
            </div>
          </form>

          {/* List */}
          <div className="space-y-2">
            {locations.map(loc => (
              <div 
                key={loc.id} 
                className="border p-3 rounded flex justify-between items-center hover:bg-gray-50 cursor-pointer"
                onClick={() => onSelect && onSelect(loc)}
              >
                <div>
                  <div className="font-bold text-gray-800">{loc.title}</div>
                  <div className="text-sm text-gray-500">
                    کمد: {loc.cabinet} | طبقه: {loc.shelf} | زونکن: {loc.box}
                  </div>
                </div>
                {onSelect && (
                  <button className="text-blue-600 text-sm">انتخاب</button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

