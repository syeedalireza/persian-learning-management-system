import React from 'react';
import { Clock, AlertTriangle, Calendar } from 'lucide-react';

interface TimelineItem {
    id: string;
    subject: string;
    time: string;
    isCurrent: boolean;
}

interface HeadsUpProps {
    timeline: TimelineItem[];
    closureStatus: { isOpen: boolean; message: string };
    countdown: { title: string; dueDate: string; daysLeft: number } | null;
}

export default function HeadsUpDisplay({ timeline, closureStatus, countdown }: HeadsUpProps) {
    // Find current class
    const currentClass = timeline.find(t => t.isCurrent);
    const nextClasses = timeline.filter(t => !t.isCurrent); // Simplified for now

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
            
            {/* Closure Alert */}
            {closureStatus && !closureStatus.isOpen && (
                <div style={{ 
                    backgroundColor: '#fee2e2', 
                    color: '#b91c1c', 
                    padding: '1rem', 
                    borderRadius: '16px', 
                    border: '1px solid #fecaca',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    fontSize: '0.9rem'
                }}>
                    <AlertTriangle size={20} />
                    <span>{closureStatus.message}</span>
                </div>
            )}

            {/* Main "Now" Card */}
            <div style={mainCardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white' }}>
                        <Clock size={18} />
                        <span style={{ fontWeight: 600 }}>هم‌اکنون</span>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', color: 'white' }}>
                        {new Date().toLocaleDateString('fa-IR')}
                    </div>
                </div>

                {currentClass ? (
                    <div style={{ marginBottom: '1rem' }}>
                        <h2 style={{ color: 'white', margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>{currentClass.subject}</h2>
                        <p style={{ color: 'rgba(255,255,255,0.9)', margin: '0.25rem 0 0 0' }}>{currentClass.time}</p>
                    </div>
                ) : (
                     <div style={{ marginBottom: '1rem', textAlign: 'center', padding: '1rem 0' }}>
                        <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.1rem' }}>کلاسی برگزار نمی‌شود</div>
                        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>زمان استراحت یا مطالعه آزاد</div>
                     </div>
                )}

                {/* Horizontal Timeline Scroll */}
                {timeline.length > 0 && (
                    <div style={{ 
                        display: 'flex', 
                        gap: '0.75rem', 
                        overflowX: 'auto', 
                        paddingBottom: '0.5rem',
                        marginTop: '1rem',
                        scrollbarWidth: 'none' // Firefox
                    }}>
                        {timeline.map(item => (
                            <div key={item.id} style={{
                                minWidth: '80px',
                                padding: '0.5rem',
                                borderRadius: '12px',
                                backgroundColor: item.isCurrent ? 'white' : 'rgba(255,255,255,0.15)',
                                color: item.isCurrent ? '#2563eb' : 'white',
                                textAlign: 'center',
                                flexShrink: 0
                            }}>
                                <div style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>{item.time}</div>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {item.subject}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Countdown Mini Widget */}
            {countdown && (
                <div style={{ 
                    backgroundColor: 'white', 
                    borderRadius: '16px', 
                    padding: '1rem', 
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ backgroundColor: '#eff6ff', padding: '0.5rem', borderRadius: '10px', color: '#2563eb' }}>
                            <Calendar size={20} />
                        </div>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{countdown.title}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                {new Date(countdown.dueDate).toLocaleDateString('fa-IR')}
                            </div>
                        </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                         <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#2563eb' }}>{countdown.daysLeft}</span>
                         <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block' }}>روز مانده</span>
                    </div>
                </div>
            )}
        </div>
    );
}

const mainCardStyle = {
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    borderRadius: '24px',
    padding: '1.5rem',
    boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.4)',
    color: 'white',
    position: 'relative' as const,
    overflow: 'hidden'
};