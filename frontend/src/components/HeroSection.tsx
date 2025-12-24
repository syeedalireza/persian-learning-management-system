import Link from 'next/link';

export default function HeroSection() {
    return (
        <section style={{ 
            background: 'linear-gradient(to bottom right, #eff6ff, #ffffff)', 
            padding: '5rem 0',
            textAlign: 'center'
        }}>
            <div className="container">
                <h1 style={{ 
                    fontSize: '3rem', 
                    fontWeight: '800', 
                    color: 'var(--text-main)', 
                    marginBottom: '1.5rem',
                    lineHeight: 1.2
                }}>
                    پتانسیل خود را با <br />
                    <span style={{ color: 'var(--primary)' }}>یادگیری حرفه‌ای</span> آزاد کنید
                </h1>
                <p style={{ 
                    fontSize: '1.25rem', 
                    color: 'var(--text-secondary)', 
                    maxWidth: '600px', 
                    margin: '0 auto 2.5rem' 
                }}>
                    دسترسی به صدها درس آموزشی درجه یک از برترین اساتید. 
                    با سرعت خود یاد بگیرید و همین امروز مسیر شغلی خود را پیش ببرید.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link href="/lessons" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}>
                        مشاهده درس‌ها
                    </Link>
                    <Link href="/teach" className="btn btn-outline" style={{ fontSize: '1.125rem', padding: '1rem 2rem', background: 'white' }}>
                        مدرس شوید
                    </Link>
                </div>
                
                <div style={{ marginTop: '4rem', display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>+۱۰ هزار</div>
                        <div style={{ color: 'var(--text-secondary)' }}>دانشجو</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>+۵۰۰</div>
                        <div style={{ color: 'var(--text-secondary)' }}>درس</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>+۱۰۰</div>
                        <div style={{ color: 'var(--text-secondary)' }}>مدرس</div>
                    </div>
                </div>
            </div>
        </section>
    );
}
