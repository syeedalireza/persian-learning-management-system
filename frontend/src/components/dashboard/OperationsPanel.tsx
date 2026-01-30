import React, { useState } from 'react';
import { Phone, MessageSquare, AlertTriangle, UserX, FileWarning } from 'lucide-react';

interface Absentee {
  id: string;
  studentName: string;
  type: string;
}

interface DisciplineLog {
  id: string;
  studentName: string;
  type: string;
  description: string;
  date: string;
}

interface OperationsPanelProps {
  absentees: Absentee[];
  recentDiscipline: DisciplineLog[];
}

export default function OperationsPanel({ absentees, recentDiscipline }: OperationsPanelProps) {
  const [activeTab, setActiveTab] = useState<'absentees' | 'discipline'>('absentees');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden h-full flex flex-col">
      <div className="flex border-b border-gray-100 dark:border-gray-700">
        <button
          onClick={() => setActiveTab('absentees')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'absentees' 
              ? 'text-red-600 dark:text-red-400 border-b-2 border-red-600 dark:border-red-400 bg-red-50/30 dark:bg-red-900/20' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          لیست هوشمند غایبین
        </button>
        <button
          onClick={() => setActiveTab('discipline')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'discipline' 
              ? 'text-amber-600 dark:text-amber-400 border-b-2 border-amber-600 dark:border-amber-400 bg-amber-50/30 dark:bg-amber-900/20' 
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          آخرین موارد انضباطی
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {activeTab === 'absentees' ? (
          <div className="space-y-3">
            {absentees.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">هیچ غایبی ثبت نشده است.</p>
            ) : (
              absentees.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                      <UserX size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{item.studentName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">غیبت غیرموجه</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button title="تماس با والدین" className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-full transition-colors">
                      <Phone size={16} />
                    </button>
                    <button title="ارسال پیامک" className="p-2 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-full transition-colors">
                      <MessageSquare size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {recentDiscipline.length === 0 ? (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">مورد انضباطی جدیدی وجود ندارد.</p>
            ) : (
              recentDiscipline.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600">
                  <div className="mt-1 w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                    <AlertTriangle size={16} />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200">{item.studentName}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">{item.description || 'تخلف انضباطی ثبت شده'}</p>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                      {new Date(item.date).toLocaleDateString('fa-IR')}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      
      {activeTab === 'absentees' && absentees.length > 0 && (
         <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
           <button className="w-full py-2 bg-red-600 dark:bg-red-700 text-white text-sm rounded-lg hover:bg-red-700 dark:hover:bg-red-600 transition-colors shadow-sm">
             ارسال پیامک غیبت برای همه ({absentees.length})
           </button>
         </div>
      )}
    </div>
  );
}

