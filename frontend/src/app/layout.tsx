import './globals.css'
import type { Metadata } from 'next'
import FaviconProvider from '../components/FaviconProvider'
import ThemeProvider from '../components/ThemeProvider'

export const metadata: Metadata = {
    title: 'پلتفرم آموزشی',
    description: 'Next.js + NestJS LMS',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="fa" dir="rtl">
            <head>
                <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
            </head>
            <body>
                <FaviconProvider />
                <ThemeProvider>
                    {children}
                </ThemeProvider>
            </body>
        </html>
    )
}
