import styles from './SchoolLanding.module.css';
import { MapPin, Phone, Mail } from 'lucide-react';

export default function SchoolFooter() {
  return (
    <footer className={styles.footer}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <div className={styles.footerGrid}>
          
          <div>
            <h3 className={styles.footerTitle}>ارتباط با ما</h3>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', color: '#94a3b8' }}>
              <MapPin size={20} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.875rem' }}>تهران، ولنجک، خیابان نوزدهم</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', color: '#94a3b8' }}>
              <Phone size={20} style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.875rem' }}>
                <div>مدیریت: ۰۲۱-۲۲۲۲۲۲۲۲</div>
                <div>آموزش: ۰۲۱-۲۲۲۲۲۲۲۳</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', color: '#94a3b8' }}>
              <Mail size={20} style={{ flexShrink: 0 }} />
              <span style={{ fontSize: '0.875rem' }}>info@khatamonline.com</span>
            </div>
          </div>

          <div>
            <h3 className={styles.footerTitle}>دسترسی سریع</h3>
            <a href="#" className={styles.footerLink}>درباره ما</a>
            <a href="#" className={styles.footerLink}>تماس با ما</a>
            <a href="#" className={styles.footerLink}>ثبت شکایات</a>
            <a href="#" className={styles.footerLink}>قوانین و مقررات</a>
          </div>

          <div>
            <h3 className={styles.footerTitle}>مجوزها</h3>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ width: '80px', height: '80px', background: 'white', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'black', fontSize: '0.75rem', fontWeight: 'bold' }}>ENAMAD</span>
              </div>
              <div style={{ width: '80px', height: '80px', background: 'white', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: 'black', fontSize: '0.75rem', fontWeight: 'bold' }}>SAMANDEHI</span>
              </div>
            </div>
          </div>

        </div>

        <div style={{ borderTop: '1px solid #334155', paddingTop: '2rem', textAlign: 'center', color: '#64748b', fontSize: '0.875rem' }}>
          © ۱۴۰۴ تمامی حقوق برای دبیرستان خاتم (ولنجک) محفوظ است.
        </div>
      </div>
    </footer>
  );
}

