import styles from './SchoolLanding.module.css';
import Image from 'next/image';
import { Award, Star } from 'lucide-react';

export default function HallOfFame() {
  const students = [
    { name: "علی محمدی", rank: "رتبه ۱۵ کنکور ریاضی", image: "https://randomuser.me/api/portraits/men/32.jpg" },
    { name: "سارا احمدی", rank: "مدال طلای المپیاد شیمی", image: "https://randomuser.me/api/portraits/women/44.jpg" },
    { name: "امیر حسینی", rank: "رتبه ۱ مسابقات رباتیک", image: "https://randomuser.me/api/portraits/men/86.jpg" },
    { name: "زهرا کریمی", rank: "شاگرد اول پایه دهم", image: "https://randomuser.me/api/portraits/women/68.jpg" },
  ];

  return (
    <section style={{ padding: '4rem 0', background: 'white' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <h2 className={styles.sectionTitle}>تالار افتخارات ما</h2>
        
        <div className={`${styles.grid} ${styles.fourColGrid}`}>
          {students.map((student, idx) => (
            <div key={idx} style={{ textAlign: 'center', padding: '1rem' }}>
              <div style={{ 
                width: '120px', 
                height: '120px', 
                borderRadius: '50%', 
                overflow: 'hidden', 
                margin: '0 auto 1rem', 
                border: '4px solid #eff6ff',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                position: 'relative'
              }}>
                <Image 
                  src={student.image} 
                  alt={student.name} 
                  fill
                  style={{ objectFit: 'cover' }} 
                />
              </div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.25rem' }}>{student.name}</h3>
              <p style={{ color: '#2563eb', fontWeight: 500, fontSize: '0.875rem' }}>{student.rank}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
