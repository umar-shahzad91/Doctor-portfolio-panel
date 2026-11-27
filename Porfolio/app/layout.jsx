import './globals.css';

export const metadata = {
  title: 'Dr. Ghulam Abbas Gill | Consultant Gastroenterologist & Hepatologist',
  description:
    'Official portfolio & appointment booking for Dr. Ghulam Abbas Gill (MBBS, MCPS Medicine, FCPS Gastroenterology, CHPE). 15+ years of excellence in digestive health, endoscopy, liver care, and GI wellness in Lahore & Rahim Yar Khan.',
  keywords: [
    'Dr Ghulam Abbas Gill',
    'Gastroenterologist Lahore',
    'Endoscopy Specialist',
    'Liver Doctor Lahore',
    'Life Line Hospital Johar Town',
    'Al Shafi Clinic Chahmeeran',
    'Sadiq Hospital Rahim Yar Khan',
    'Stomach Specialist',
    'Colonoscopy',
    'FCPS Gastroenterology',
  ],
  authors: [{ name: 'Dr. Ghulam Abbas Gill' }],
  viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
  themeColor: '#0d9488',
  openGraph: {
    title: 'Dr. Ghulam Abbas Gill | Advanced Gastroenterology & Interventional Endoscopy',
    description:
      'Compassionate, world-class digestive health care with proven expertise, cutting-edge endoscopy, and personalized patient wellness in Lahore & Rahim Yar Khan.',
    type: 'website',
    locale: 'en_PK',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
