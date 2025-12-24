import React from 'react';
import { Camera, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Assignment {
    id: string;
    title: string;
    course: string;
    dueDate: string;
    urgency: 'RED' | 'YELLOW' | 'GREEN';
}

export default function HomeworkHub({ assignments }: { assignments: Assignment[] }) {
    return (
        <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>تکالیف (میز کار)</h3>
                <label style={cameraButtonStyle}>
                    <Camera size={18} />
                    <span style={{ fontSize: '0.85rem' }}>آپلود</span>
                    <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} />
                </label>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {assignments && assignments.length > 0 ? assignments.map(a => (
                    <div key={a.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '1rem',
                        borderRadius: '16px',
                        backgroundColor: '#fff',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                        border: '1px solid #f1f5f9',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{ 
                            position: 'absolute', 
                            right: 0, 
                            top: 0, 
                            bottom: 0, 
                            width: '4px', 
                            backgroundColor: getUrgencyColor(a.urgency) 
                        }}></div>
                        
                        <div style={{ flex: 1, paddingRight: '0.75rem' }}>
                            <div style={{ fontWeight: 600, color: '#334155', marginBottom: '0.25rem' }}>{a.title}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{a.course}</div>
                        </div>
                        
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '0.25rem',
                            fontSize: '0.8rem', 
                            color: getUrgencyColor(a.urgency), 
                            fontWeight: 600,
                            backgroundColor: getUrgencyBg(a.urgency),
                            padding: '0.25rem 0.5rem',
                            borderRadius: '8px'
                        }}>
                            <Clock size={14} />
                            {getDaysRemaining(a.dueDate)}
                        </div>
                    </div>
                )) : (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '2rem', 
                        backgroundColor: 'white', 
                        borderRadius: '16px',
                        border: '1px dashed #cbd5e1',
                        color: '#64748b'
                    }}>
                        <CheckCircle size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                        <div>همه تکالیف انجام شده!</div>
                    </div>
                )}
            </div>
        </div>
    );
}

function getUrgencyColor(urgency: 'RED' | 'YELLOW' | 'GREEN') {
    switch (urgency) {
        case 'RED': return '#ef4444';
        case 'YELLOW': return '#eab308';
        case 'GREEN': return '#22c55e';
        default: return '#9ca3af';
    }
}

function getUrgencyBg(urgency: 'RED' | 'YELLOW' | 'GREEN') {
    switch (urgency) {
        case 'RED': return '#fef2f2';
        case 'YELLOW': return '#fefce8';
        case 'GREEN': return '#f0fdf4';
        default: return '#f8fafc';
    }
}

function getDaysRemaining(dueDate: string) {
    const diff = new Date(dueDate).getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    if (days < 0) return 'گذشته';
    if (days === 0) return 'امروز';
    return `${days} روز`;
}

const cameraButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#2563eb',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '12px',
    cursor: 'pointer',
    fontWeight: 500,
    boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)'
};