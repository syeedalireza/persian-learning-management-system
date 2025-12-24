'use client';

import { useEffect, useState } from 'react';
import api from '../../utils/api';
import HeadsUpDisplay from '../../components/dashboard/student/HeadsUpDisplay';
import HomeworkHub from '../../components/dashboard/student/HomeworkHub';
import GradesCard from '../../components/dashboard/student/GradesCard';
import DisciplineCard from '../../components/dashboard/student/DisciplineCard';
import ResourcesWidget from '../../components/dashboard/student/ResourcesWidget';

export default function StudentDashboard() {
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState<any>(null);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                // Mocking data for improved UX demo if API fails or is empty
                const res = await api.get('/dashboard/student');
                if (res.data) {
                    setDashboardData(res.data);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: '#64748b' }}>
            در حال بارگذاری...
        </div>
    );
    
    const data = dashboardData || {};

    return (
        <div className="dashboard-container">
            {/* Top Row: HeadsUp (Timeline) */}
            <div className="section-headsup">
                <HeadsUpDisplay 
                    timeline={data.headsUp?.timeline || []}
                    closureStatus={data.headsUp?.closureStatus}
                    countdown={data.headsUp?.countdown}
                />
            </div>

            <div className="dashboard-grid">
                {/* Left Column: Homework & Main Tasks */}
                <div className="column-main">
                     {/* Resources moved to side or top on desktop? Let's keep it fluid */}
                     <div className="mobile-resources">
                        <ResourcesWidget />
                     </div>

                    <HomeworkHub assignments={data.homework || []} />
                </div>

                {/* Right Column: Stats & Monitoring */}
                <div className="column-side">
                    <div className="desktop-resources">
                        <ResourcesWidget />
                    </div>
                    
                    <GradesCard grades={data.grades?.recent || []} />
                    
                    <DisciplineCard absences={data.discipline?.absences || 0} />
                </div>
            </div>

            <style jsx>{`
                .dashboard-container {
                    animation: fadeIn 0.5s ease-in-out;
                }

                /* Mobile Default */
                .section-headsup { margin-bottom: 2rem; }
                .mobile-resources { display: block; margin-bottom: 2rem; }
                .desktop-resources { display: none; }
                
                .dashboard-grid {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: 2rem;
                }

                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                /* Desktop View (Tablet and up) */
                @media (min-width: 1024px) {
                    .dashboard-grid {
                        grid-template-columns: 2fr 1fr; /* 2/3 Main, 1/3 Side */
                        align-items: start;
                    }

                    .mobile-resources { display: none; }
                    .desktop-resources { display: block; margin-bottom: 2rem; }
                    
                    /* Make HeadsUp grid into two columns if needed, or keep wide */
                    /* Currently HeadsUpDisplay uses flex/grid internally which is good */
                }
            `}</style>
        </div>
    );
}
