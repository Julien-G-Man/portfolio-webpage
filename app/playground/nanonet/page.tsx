import type { Metadata } from 'next'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { NanoNetPlayground } from '@/components/playground/nanonet-playground'

export const metadata: Metadata = {
  title: 'NanoNet Playground | Julien Glory Manana',
  description:
    'Train NanoNet, a neural network framework built from scratch in NumPy, live in your browser: watch the decision boundary and hidden neurons change as it learns.',
  alternates: { canonical: '/playground/nanonet' },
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
