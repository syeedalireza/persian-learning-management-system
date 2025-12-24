import React from 'react';
import { Book, Video, FileText, GraduationCap } from 'lucide-react';
import Link from 'next/link';

export default function ResourcesWidget() {
    return (
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b' }}>دسترسی سریع</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
                <ResourceItem icon={<Book size={24} color="#2563eb" />} label="کتابخانه" href="/student/resources/books" />
                <ResourceItem icon={<Video size={24} color="#f59e0b" />} label="آرشیو" href="/student/resources/archives" />
                <ResourceItem icon={<FileText size={24} color="#10b981" />} label="بانک سوال" href="/student/resources/questions" />
                <ResourceItem icon={<GraduationCap size={24} color="#8b5cf6" />} label="کنکور" href="/student/resources/exam-prep" />
            </div>
        </div>
    );
}

function ResourceItem({ icon, label, href }: { icon: React.ReactNode, label: string, href: string }) {
    return (
        <Link href={href} style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '1rem 0.5rem',
            boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
            textDecoration: 'none',
            gap: '0.5rem'
        }}>
            <div style={{ 
                width: '40px', 
                height: '40px', 
                borderRadius: '12px', 
                backgroundColor: '#f8fafc', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
            }}>
                {icon}
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#334155' }}>{label}</span>
        </Link>
    );
}