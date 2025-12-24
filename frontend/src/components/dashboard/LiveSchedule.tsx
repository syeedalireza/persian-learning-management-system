import React from 'react';

interface ScheduleItem {
  id: string;
  className: string;
  teacherName: string;
  subject: string;
  time: string;
}

interface LiveScheduleProps {
  schedule: ScheduleItem[];
}

export default function LiveSchedule({ schedule }: LiveScheduleProps) {
  if (!schedule || schedule.length === 0) {
    return (
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm text-center text-gray-500">
        در حال حاضر کلاسی برگزار نمی‌شود.
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <span className="w-2 h-6 bg-blue-600 rounded-sm"></span>
        برنامه کلاسی زنده (هم‌اکنون)
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead>
            <tr className="border-b border-gray-100 text-gray-500 text-sm">
              <th className="pb-3 font-medium">کلاس</th>
              <th className="pb-3 font-medium">درس</th>
              <th className="pb-3 font-medium">معلم</th>
              <th className="pb-3 font-medium">زمان</th>
              <th className="pb-3 font-medium">وضعیت</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {schedule.map((item) => (
              <tr key={item.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                <td className="py-3 font-medium text-gray-800">{item.className}</td>
                <td className="py-3 text-gray-600">{item.subject}</td>
                <td className="py-3 text-gray-600">{item.teacherName}</td>
                <td className="py-3 text-gray-500 font-mono">{item.time}</td>
                <td className="py-3">
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
                    در حال برگزاری
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

