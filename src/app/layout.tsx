import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import {
  Playfair_Display,
  Instrument_Serif,
  JetBrains_Mono,
  Outfit,
  Space_Grotesk,
} from 'next/font/google';

const def_display = Space_Grotesk({
  variable: '--font-def-display',
  subsets: ['latin'],
});

const def_sans = Outfit({
  variable: '--font-def-sans',
  subsets: ['latin'],
});

const def_serif = Playfair_Display({
  variable: '--font-def-serif',
  // weight: '400',
  subsets: ['latin'],
});

const def_mono = JetBrains_Mono({
  variable: '--font-def-mono',
  subsets: ['latin'],
});

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang='en'
      className={`${def_display.variable} ${def_sans.variable} ${def_serif.variable} ${def_mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="shortcut icon" href="favicon.ico" type="image/x-icon" />
      </head>
      <body className='flex flex-col min-h-screen'>
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
