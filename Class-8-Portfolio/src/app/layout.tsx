import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { PROFILE } from '@/data/profile';
import { THEME_INIT_SCRIPT } from '@/lib/theme';
import '@/styles/tokens.css';
import '@/styles/neumorphism.css';
import '@/styles/globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: `${PROFILE.identity.name} — Full Stack Developer | Oracle APEX & AI Solutions`,
  description:
    'Portfolio of Numan Afzal — Certified Oracle APEX Developer, Digital Transformation & AI Solutions Engineer specializing in scalable enterprise applications, ERP, IoT REST APIs, and RAG workflows.',
  openGraph: {
    title: `${PROFILE.identity.name} — Portfolio`,
    description: PROFILE.identity.headline,
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: `${PROFILE.identity.name} — Portfolio`,
    description: PROFILE.identity.headline,
  },
};

const PERSON_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PROFILE.identity.name,
  jobTitle: PROFILE.identity.headline,
  email: `mailto:${PROFILE.identity.email}`,
  telephone: PROFILE.identity.phone,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Faisalabad',
    addressRegion: 'Punjab',
    addressCountry: 'PK',
  },
  sameAs: [PROFILE.identity.linkedin],
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: PROFILE.education.institution,
  },
  knowsAbout: [
    'Oracle APEX',
    'Enterprise Resource Planning (ERP)',
    'JavaScript',
    'RESTful APIs',
    'Oracle E-Business Suite',
    'RAG & Generative AI',
    'Agentic Coding',
    'IoT Integration',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#f2efec" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
