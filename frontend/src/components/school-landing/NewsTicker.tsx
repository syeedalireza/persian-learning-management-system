import styles from './SchoolLanding.module.css';

interface NewsTickerProps {
  urgentMessage?: string;
}

export default function NewsTicker({ urgentMessage }: NewsTickerProps) {
  const newsItems = [
    "ثبت نام اردوهای تابستانی آغاز شد",
    "جلسه انجمن اولیا و مربیان: دوشنبه ساعت ۱۶",
    "توزیع کارنامه‌های نوبت اول از شنبه آینده",
    "افتخارآفرینی دانش‌آموزان در مسابقات رباتیک استان"
  ];

  return (
    <div className={`${styles.newsTicker} ${urgentMessage ? styles.newsTickerRed : ''}`}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1rem', display: 'flex', alignItems: 'center', width: '100%', overflow: 'hidden' }}>
        <div style={{ 
          background: urgentMessage ? '#b91c1c' : '#1e293b', 
          padding: '0 1rem', 
          height: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          zIndex: 10,
          boxShadow: '5px 0 10px rgba(0,0,0,0.1)' 
        }}>
          <span style={{ fontWeight: 'bold', fontSize: '0.875rem' }}>
            {urgentMessage ? 'اخبار فوری' : 'آخرین اخبار:'}
          </span>
        </div>
        
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative', height: '100%' }}>
            {urgentMessage ? (
                <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', height: '100%' }}>
                    {urgentMessage}
                </div>
            ) : (
                <div className={styles.tickerContent}>
                    {newsItems.map((item, idx) => (
                        <span key={idx} style={{ padding: '0 2rem' }}>• {item}</span>
                    ))}
                </div>
            )}
        </div>
      </div>
    </div>
  );
}

