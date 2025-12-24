import styles from './SchoolLanding.module.css';
import Link from 'next/link';
import { BookOpen, FileText, Globe, GraduationCap } from 'lucide-react';

export default function QuickLinks() {
  const links = [
    { title: "سامانه مای مدیو", icon: <Globe size={32} color="#2563eb" />, href: "https://my.medu.ir" },
    { title: "سازمان سنجش", icon: <FileText size={32} color="#2563eb" />, href: "https://sanjesh.org" },
    { title: "کتب درسی", icon: <BookOpen size={32} color="#2563eb" />, href: "http://chap.sch.ir" },
    { title: "برنامه هفتگی", icon: <GraduationCap size={32} color="#2563eb" />, href: "#" },
  ];

  return (
    <section style={{ padding: '4rem 0', background: '#f8fafc' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem' }}>
        <h2 className={styles.sectionTitle}>دسترسی سریع</h2>
        
        <div className={styles.quickLinksGrid}>
          {links.map((link, idx) => (
            <Link key={idx} href={link.href} className={styles.quickLinkCard} target={link.href.startsWith('http') ? '_blank' : '_self'}>
              {link.icon}
              <span style={{ fontWeight: 600 }}>{link.title}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

