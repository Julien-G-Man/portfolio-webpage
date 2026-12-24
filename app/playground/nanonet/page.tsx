import type { Metadata } from 'next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { NanoNetPlayground } from '@/components/playground/nanonet-playground'

const title = 'NanoNet Playground | Julien Glory Manana'
const description =
  'Train NanoNet, a neural network framework built from scratch in NumPy, live in your browser: watch the decision boundary and hidden neurons change as it learns.'
/** A frame of the page's own network view: the trained digits network with 16 hidden neurons. */
const image = {
  url: '/og-playground-nanonet.jpg',
  width: 1200,
  height: 630,
  alt: "NanoNet's network classifying a handwritten 2: signal flows from pixel blocks through 16 hidden neurons to the digit outputs",
}

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/playground/nanonet' },
  // Replaces the site-wide Open Graph block, so the site name and URL are repeated here.
  openGraph: {
    title,
    description,
    url: 'https://juliengmanana.netlify.app/playground/nanonet',
    siteName: 'Julien Glory Manana - Portfolio',
    type: 'website',
    locale: 'en_US',
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    creator: '@julien_g_manana',
    images: [image.url],
  },
}

export default function NanoNetPlaygroundPage() {
  return (
    <main data-nav-dark className="playground-dark bg-background text-foreground">
      <Header />
      <NanoNetPlayground />
      <Footer />
    </main>
  )
}
