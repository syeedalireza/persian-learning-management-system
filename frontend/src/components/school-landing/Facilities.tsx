import styles from './SchoolLanding.module.css';
import Image from 'next/image';

export default function Facilities() {
  const facilities = [
    { title: "کلاس‌های هوشمند", image: "https://images.unsplash.com/photo-1562774053-701939374585?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { title: "آزمایشگاه فیزیک و شیمی", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { title: "سایت کامپیوتر پیشرفته", image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
    { title: "کتابخانه مجهز", image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" },
  ];

  return (
    <section style={{ padding: '4rem 0', background: 'white' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <h2 className={styles.sectionTitle}>امکانات آموزشی و رفاهی</h2>
        
        <div className={styles.facilitiesGrid}>
          {facilities.map((item, idx) => (
            <div key={idx} className={styles.facilityCard}>
              <Image 
                src={item.image} 
                alt={item.title} 
                fill
                className={styles.facilityImage}
                style={{ objectFit: 'cover' }}
              />
              <div className={styles.facilityOverlay}>
                <h3 className={styles.facilityTitle}>{item.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
