import SchoolHeader from '../../components/school-landing/SchoolHeader';
import NewsTicker from '../../components/school-landing/NewsTicker';
import HeroSection from '../../components/school-landing/HeroSection';
import QuickLinks from '../../components/school-landing/QuickLinks';
import HallOfFame from '../../components/school-landing/HallOfFame';
import SchoolNews from '../../components/school-landing/SchoolNews';
import Facilities from '../../components/school-landing/Facilities';
import SchoolFooter from '../../components/school-landing/SchoolFooter';

export default function Home() {
    return (
        <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', direction: 'rtl' }}>
            <SchoolHeader />
            <NewsTicker urgentMessage="" /> {/* Set urgentMessage to string for red alert mode */}
            <HeroSection />
            <QuickLinks />
            <HallOfFame />
            <SchoolNews />
            <Facilities />
            <SchoolFooter />
        </main>
    )
}

