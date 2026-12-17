'use client';

import DepthText from '@/components/animations/DepthText';
import ScrollReveal, {
  ScrollRevealGroup,
} from '@/components/animations/ScrollReveal';
import TechText from '@/components/animations/TechText';
import { TopographyBackground } from '@/components/bg/Topography';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

const author = {
  name: 'Doruk Aysor',
  github: {
    handle: 'dorukaysor',
    url: 'https://github.com/dorukaysor',
  },
  socials: {
    dc: {
      id: '1022125906321473628',
      url: 'https://discord.com/users/1022125906321473628',
    },
    ig: {
      id: 'dorukaysor',
      url: 'https://instagram.com/dorukaysor',
    },
  },
};

interface BackButtonProps {
  fallbackUrl?: string;
  label?: string;
}

export function BackButton({ fallbackUrl = '/' }: BackButtonProps) {
  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = fallbackUrl;
    }
  };

  return (
    <ScrollReveal
      as={Button}
      variant='outline'
      className='px-6 w-32 transition-all duration-300 ease-in'
      onClick={handleBack}
    >
      <ArrowLeft className='size-4' /> Go Back
    </ScrollReveal>
  );
}

export default function Dev() {
  return (
    <div className='flex items-center justify-center h-screen w-screen overflow-hidden'>
      <TopographyBackground
        className='fixed z-0 inset-0 h-screen w-screen text-fd-muted-foreground'
        interactive={true}
      />

      <ScrollRevealGroup
        stagger={0.6}
        className='flex flex-col items-center justify-center backdrop-blur-xs h-full w-full'
      >
        <TechText
          text={author.name}
          clickKick={true}
          reveal='area'
          intro='metrics'
          strokeWidth={1.3}
          dashLength={12}
        />

        {/* pc */}
        <div className='hidden md:flex md:absolute top-8 left-8'>
          <BackButton />
        </div>

        {/* mobile */}
        <div className='absolute md:hidden mt-42'>
          <BackButton />
        </div>

        <ScrollReveal
          direction='up'
          className='absolute w-full flex flex-col items-center justify-center gap-2 bottom-8 text-sm tracking-wider text-fd-muted-foreground px-12 capitalize'
        >
          <div className='flex flex-col md:flex-row items-center justify-center gap-2'>
            <Link
              href={author.github.url}
              target='_blank'
              rel='noopener noreferrer'
            >
              <Button
                variant='outline'
                className='px-6 w-[calc(100vw-64px)] md:w-32 transition-all duration-300 ease-in'
              >
                Github
              </Button>
            </Link>
            <Link
              href={author.socials.dc.url}
              target='_blank'
              rel='noopener noreferrer'
            >
              <Button
                variant='outline'
                className='px-6 w-[calc(100vw-64px)] md:w-32 transition-all duration-300 ease-in'
              >
                Discord
              </Button>
            </Link>
          </div>
        </ScrollReveal>
      </ScrollRevealGroup>
    </div>
  );
}
