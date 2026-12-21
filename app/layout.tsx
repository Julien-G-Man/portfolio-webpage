import type { Metadata } from 'next'
import { Dancing_Script, Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-context'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });
const scriptFont = Dancing_Script({ subsets: ["latin"], weight: ["700"], variable: "--font-script" });

export const metadata: Metadata = {
  title: 'Julien Glory Manana | AI/ML and Agents',
  description: 'Portfolio of Julien Glory Manana, a KNUST Computer Science student building AI/ML and agent systems: retrieval-grounded LLM agents, knowledge infrastructure, and the backends behind them.',
  keywords: [
    'Julien Glory Manana',
    'Julien Manana',
    'AI/ML engineer',
    'AI agents',
    'LLM agents',
    'agentic systems',
    'retrieval-augmented generation',
    'RAG',
    'LangGraph',
    'Model Context Protocol',
    'machine learning',
    'Python',
    'KNUST computer science',
    'Ghana',
    'Africa',
    'portfolio',
  ],
  metadataBase: new URL('https://juliengmanana.netlify.app'),
  alternates: {
    canonical: 'https://juliengmanana.netlify.app',
    languages: {
      'en': 'https://juliengmanana.netlify.app',
      'en-US': 'https://juliengmanana.netlify.app',
    },
  },
  authors: [
    { name: 'Julien Glory Manana', url: 'https://juliengmanana.netlify.app' },
  ],
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'SY98vlwn2xMG5dhZ61WUn_PfjzEX4VSXU48Beo-nDpU',
  },
  openGraph: {
    title: 'Julien Glory Manana | AI/ML and Agents',
    description: 'AI/ML and agent projects by a KNUST Computer Science student.',
    url: 'https://juliengmanana.netlify.app',
    siteName: 'Julien Glory Manana - Portfolio',
    type: 'website',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Julien Glory Manana - AI/ML and Agents',
      },
    ],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Julien Glory Manana | AI/ML and Agents',
    description: 'Building AI/ML and agent systems grounded in evidence.',
    creator: '@julien_g_manana',
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.jpg',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // JSON-LD structured data for person/website helps search engines
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Julien Glory Manana",
      url: "https://juliengmanana.netlify.app",
      image: "https://juliengmanana.netlify.app/julien.jpg",
      email: "mailto:juliengmanana@gmail.com",
      sameAs: [
        "https://github.com/Julien-G-Man",
        "https://www.linkedin.com/in/julien-glory-manana",
        "https://instagram.com/julien_g_manana",
        "https://facebook.com/julien.g.manana"
      ],
      jobTitle: "AI/ML and Agents Engineer",
      description: "Computer Science student at KNUST building AI/ML and agent systems: retrieval-grounded LLM agents, knowledge infrastructure, and the backends behind them.",
      worksFor: {
        "@type": "Organization",
        name: "Freelance / Self-employed"
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Kwame Nkrumah University of Science and Technology",
        sameAs: "https://www.knust.edu.gh"
      },
      knowsAbout: [
        "Artificial Intelligence", "Machine Learning", "Large Language Models", "AI Agents",
        "Retrieval-Augmented Generation", "Knowledge Graphs", "Model Context Protocol",
        "LangGraph", "Python", "Backend Development"
      ],
      nationality: "Congolese",
      workLocation: {
        "@type": "Place",
        name: "Kumasi, Ghana"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Julien Glory Manana - Developer Portfolio",
      url: "https://juliengmanana.netlify.app",
      description: "Portfolio of Julien Glory Manana - AI/ML and agent projects",
      creator: {
        "@type": "Person",
        name: "Julien Glory Manana"
      },
      potentialAction: {
        "@type": "SearchAction",
        target: "https://juliengmanana.netlify.app?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    }
  ];

  return (
    <html lang="en">
      <head>
        {/* inject JSON-LD manually since Next's metadata doesn't cover custom script */}
        {jsonLd.map((schema, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
        <meta name="author" content="Julien Glory Manana" />
      </head>
      <body className={`${scriptFont.variable} font-sans antialiased`}>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
