import React from 'react';
import { UserX } from 'lucide-react';

export default function DisciplineCard({ absences }: { absences: number }) {
    const maxAbsences = 5; // Example limit
    const percentage = Math.min((absences / maxAbsences) * 100, 100);
    
    return (
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>وضعیت انضباطی</h3>
            
            <div style={{ 
                backgroundColor: 'white', 
                borderRadius: '16px', 
                padding: '1.5rem', 
                boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                display: 'flex',
                alignItems: 'center',
                gap: '1.5rem'
            }}>
                <div style={{ position: 'relative', width: '60px', height: '60px' }}>
                    <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                        <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke="#f1f5f9"
                            strokeWidth="4"
                        />
                        <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke={absences > 3 ? '#ef4444' : '#2563eb'}
                            strokeWidth="4"
                            strokeDasharray={`${percentage}, 100`}
                        />
                    </svg>
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {absences}
                    </div>
                </div>
                
                <div>
                    <div style={{ fontWeight: 600, color: '#334155' }}>غیبت‌های ثبت شده</div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {maxAbsences - absences} غیبت تا کسر نمره انضباط
                    </div>
                </div>
            </div>
        </div>
    );
}