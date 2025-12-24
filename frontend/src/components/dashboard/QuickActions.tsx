import React from 'react';
import { Bell, Search, Eye, KeyRound, Megaphone, FileText } from 'lucide-react';

export default function QuickActions() {
  const actions = [
    { label: 'ارسال پیام سراسری', icon: Megaphone, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'جستجوی فراگیر', icon: Search, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'مشاهده به عنوان...', icon: Eye, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'ریست رمز عبور', icon: KeyRound, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'صدور کارنامه', icon: FileText, color: 'text-teal-600', bg: 'bg-teal-50' },
  ];

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span className="w-2 h-6 bg-purple-600 rounded-sm"></span>
        دسترسی‌های سریع
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {actions.map((action, idx) => (
          <button 
            key={idx}
            className="flex flex-col items-center justify-center p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all hover:-translate-y-1 bg-white group"
          >
            <div className={`w-12 h-12 rounded-full ${action.bg} ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
              <action.icon size={24} />
            </div>
            <span className="text-sm font-medium text-gray-700">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

