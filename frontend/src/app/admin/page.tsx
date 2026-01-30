'use client';

import React, { useEffect, useState } from 'react';
import KPICard from '@/components/dashboard/KPICard';
import LiveSchedule from '@/components/dashboard/LiveSchedule';
import OperationsPanel from '@/components/dashboard/OperationsPanel';
import AcademicCharts from '@/components/dashboard/AcademicCharts';
import QuickActions from '@/components/dashboard/QuickActions';
import api from '@/utils/api';
import { Users, UserX, Clock, FileWarning, CreditCard, Wifi, BookOpen } from 'lucide-react';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({
    kpis: {
      absentees: 0,
      teacherStatus: { online: 0 },
      pendingGrades: 0,
      smsCredit: 0,
      onlineUsers: 0,
    },
    liveSchedule: [],
    operations: {
      absentees: [],
      recentDiscipline: [],
    },
    academic: {
      gradeTrends: [],
      atRisk: [],
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [kpiRes, scheduleRes, opsRes, academicRes] = await Promise.all([
          api.get('/dashboard/kpi'),
          api.get('/dashboard/live-schedule'),
          api.get('/dashboard/operations'),
          api.get('/dashboard/academic'),
        ]);

        setData({
          kpis: kpiRes.data,
          liveSchedule: scheduleRes.data,
          operations: opsRes.data,
          academic: academicRes.data,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/50 p-6 space-y-8" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">داشبورد مدیریت</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">نمای کلی وضعیت مدرسه</p>
        </div>
        <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 dark:text-gray-400">
                {new Date().toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <KPICard
          title="غایبین امروز"
          value={data.kpis.absentees}
          icon={UserX}
          color="red"
          subtext="نیاز به پیگیری"
        />
        <KPICard
          title="معلمان حاضر"
          value={data.kpis.teacherStatus.online}
          icon={Users}
          color="green"
          subtext="آنلاین در سیستم"
        />
        <KPICard
          title="نمرات معوقه"
          value={data.kpis.pendingGrades}
          icon={FileWarning}
          color="yellow"
          subtext="لیست‌های نمره"
        />
        <KPICard
          title="اعتبار پیامک"
          value={data.kpis.smsCredit.toLocaleString()}
          icon={CreditCard}
          color="blue"
          subtext="ریال"
        />
        <KPICard
          title="کاربران آنلاین"
          value={data.kpis.onlineUsers}
          icon={Wifi}
          color="purple"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column (2/3 width on large screens) */}
        <div className="xl:col-span-2 space-y-6">
          <LiveSchedule schedule={data.liveSchedule} />
          <AcademicCharts 
            gradeTrends={data.academic.gradeTrends}
            atRisk={data.academic.atRisk}
          />
        </div>

        {/* Right Column (1/3 width) */}
        <div className="space-y-6">
          <div className="h-[400px]">
             <OperationsPanel 
               absentees={data.operations.absentees}
               recentDiscipline={data.operations.recentDiscipline}
             />
          </div>
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
