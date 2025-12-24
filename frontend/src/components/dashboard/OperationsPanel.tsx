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
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden h-full flex flex-col">
      <div className="flex border-b border-gray-100">
        <button
          onClick={() => setActiveTab('absentees')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'absentees' 
              ? 'text-red-600 border-b-2 border-red-600 bg-red-50/30' 
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          لیست هوشمند غایبین
        </button>
        <button
          onClick={() => setActiveTab('discipline')}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === 'discipline' 
              ? 'text-amber-600 border-b-2 border-amber-600 bg-amber-50/30' 
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          آخرین موارد انضباطی
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {activeTab === 'absentees' ? (
          <div className="space-y-3">
            {absentees.length === 0 ? (
              <p className="text-center text-gray-500 py-4">هیچ غایبی ثبت نشده است.</p>
            ) : (
              absentees.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                      <UserX size={16} />
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-800">{item.studentName}</p>
                      <p className="text-xs text-gray-500">غیبت غیرموجه</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button title="تماس با والدین" className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors">
                      <Phone size={16} />
                    </button>
                    <button title="ارسال پیامک" className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors">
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
              <p className="text-center text-gray-500 py-4">مورد انضباطی جدیدی وجود ندارد.</p>
            ) : (
              recentDiscipline.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <div className="mt-1 w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                    <AlertTriangle size={16} />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-gray-800">{item.studentName}</p>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{item.description || 'تخلف انضباطی ثبت شده'}</p>
                    <p className="text-[10px] text-gray-400 mt-1">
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
         <div className="p-3 border-t border-gray-100 bg-gray-50">
           <button className="w-full py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors shadow-sm">
             ارسال پیامک غیبت برای همه ({absentees.length})
           </button>
         </div>
      )}
    </div>
  );
}

