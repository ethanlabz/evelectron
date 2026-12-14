import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { Instrument_Serif, JetBrains_Mono, Outfit, Playfair_Display, Space_Grotesk } from 'next/font/google';

const spacegrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit-sans',
});

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-instrument-serif',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});


export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='en'
      className={`h-full antialiased ${spacegrotesk.variable} ${outfit.variable} ${instrument.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className='flex flex-col min-h-screen'>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
