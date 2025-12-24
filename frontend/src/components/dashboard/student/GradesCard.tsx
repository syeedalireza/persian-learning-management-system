import React from 'react';
import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';

interface Grade {
    id: string;
    title: string;
    score: number;
    maxScore: number;
    course: string;
    isTrendUp: boolean;
}

export default function GradesCard({ grades }: { grades: Grade[] }) {
    return (
        <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>کارنامه و نمرات</h3>
                <button style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                    مشاهده همه <ChevronRight size={16} />
                </button>
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '1rem', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
                {grades && grades.length > 0 ? grades.map((g, idx) => (
                    <div key={g.id} style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '0.75rem 0', 
                        borderBottom: idx !== grades.length - 1 ? '1px solid #f1f5f9' : 'none' 
                    }}>
                        <div>
                            <div style={{ fontWeight: 600, color: '#334155' }}>{g.course}</div>
                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{g.title}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ textAlign: 'center' }}>
                                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: g.score < 10 ? '#ef4444' : '#0f172a' }}>{g.score}</span>
                                <span style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>/{g.maxScore}</span>
                            </div>
                            {g.isTrendUp ? 
                                <TrendingUp size={16} color="#22c55e" /> : 
                                <TrendingDown size={16} color="#ef4444" />
                            }
                        </div>
                    </div>
                )) : <div style={{ color: '#64748b', textAlign: 'center', padding: '1rem' }}>نمره‌ای ثبت نشده است</div>}
            </div>
            
            {/* Simple Trend Line Visualization (Mock) */}
            <div style={{ marginTop: '1rem', backgroundColor: 'white', borderRadius: '16px', padding: '1rem', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', marginBottom: '1rem' }}>روند تحصیلی</div>
                <div style={{ display: 'flex', alignItems: 'flex-end', height: '60px', gap: '8px' }}>
                    {[14, 15, 16.5, 15, 17, 18.5, 19].map((val, i) => (
                        <div key={i} style={{ 
                            flex: 1, 
                            backgroundColor: i === 6 ? '#2563eb' : '#e2e8f0', 
                            height: `${(val / 20) * 100}%`, 
                            borderRadius: '4px 4px 0 0'
                        }}></div>
                    ))}
                </div>
            </div>
        </div>
    );
}