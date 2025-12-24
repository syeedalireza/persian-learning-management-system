import Link from 'next/link';

export default function Footer() {
    return (
        <footer style={{ background: '#1e293b', color: '#f8fafc', padding: '4rem 0 2rem' }}>
            <div className="container">
                <div className="grid grid-cols-1 grid-cols-2 grid-cols-4" style={{ gap: '3rem', marginBottom: '3rem' }}>
                    <div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>پلتفرم آموزشی</h3>
                        <p style={{ color: '#94a3b8', lineHeight: 1.6 }}>
                            توانمندسازی یادگیرندگان در سراسر جهان با آموزش باکیفیت و در دسترس. امروز به جامعه ما بپیوندید.
                        </p>
                    </div>
                    
                    <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1.25rem', color: 'white' }}>دسترسی سریع</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <li><Link href="/" style={{ color: '#cbd5e1' }}>خانه</Link></li>
                            <li><Link href="/lessons" style={{ color: '#cbd5e1' }}>درس‌ها</Link></li>
                            <li><Link href="/categories" style={{ color: '#cbd5e1' }}>دسته‌بندی‌ها</Link></li>
                            <li><Link href="/instructors" style={{ color: '#cbd5e1' }}>اساتید</Link></li>
                        </ul>
                    </div>
                    
                    <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1.25rem', color: 'white' }}>پشتیبانی</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <li><Link href="/help" style={{ color: '#cbd5e1' }}>مرکز راهنما</Link></li>
                            <li><Link href="/terms" style={{ color: '#cbd5e1' }}>شرایط استفاده</Link></li>
                            <li><Link href="/privacy" style={{ color: '#cbd5e1' }}>حریم خصوصی</Link></li>
                            <li><Link href="/contact" style={{ color: '#cbd5e1' }}>تماس با ما</Link></li>
                        </ul>
                    </div>
                    
                    <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1.25rem', color: 'white' }}>تماس</h4>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#cbd5e1' }}>
                            <li>info@lms-platform.com</li>
                            <li>+۹۸ (۲۱) ۱۲۳-۴۵۶۷</li>
                            <li>تهران، خیابان آزادی، کوچه آموزش</li>
                        </ul>
                    </div>
                </div>
                
                <div style={{ borderTop: '1px solid #334155', paddingTop: '2rem', textAlign: 'center', color: '#64748b' }}>
                    © {new Date().getFullYear()} پلتفرم آموزشی. تمامی حقوق محفوظ است.
                </div>
            </div>
        </footer>
    );
}
