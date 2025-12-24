import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface GradeTrend {
  grade: string;
  average: number;
}

interface AtRiskStudent {
  id: string;
  name: string;
  course: string;
  score: number;
}

interface AcademicChartsProps {
  gradeTrends: GradeTrend[];
  atRisk: AtRiskStudent[];
}

export default function AcademicCharts({ gradeTrends, atRisk }: AcademicChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Grade Trends Chart */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
          <span className="w-2 h-6 bg-blue-600 rounded-sm"></span>
          روند نمرات (میانگین پایه‌ها)
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={gradeTrends}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="grade" axisLine={false} tickLine={false} />
              <YAxis domain={[0, 20]} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                cursor={{ fill: '#f9fafb' }}
              />
              <Bar dataKey="average" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* At Risk Students List */}
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span className="w-2 h-6 bg-red-600 rounded-sm"></span>
          دانش‌آموزان در معرض خطر
        </h3>
        <div className="space-y-4">
          {atRisk.length === 0 ? (
            <p className="text-gray-500 text-center py-8">موردی یافت نشد.</p>
          ) : (
            atRisk.map((student) => (
              <div key={student.id} className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-red-600 font-bold border border-red-100">
                    {student.score}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{student.name}</p>
                    <p className="text-xs text-red-600 mt-1">درس: {student.course}</p>
                  </div>
                </div>
                <button className="text-xs bg-white text-gray-700 border border-gray-200 px-3 py-1 rounded hover:bg-gray-50">
                  مشاهده پرونده
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

