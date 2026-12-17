'use client';

import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { baseOptions } from '@/lib/layout.shared';
import ScrollReveal, {
  ScrollRevealGroup,
} from '@/components/animations/ScrollReveal';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TechText from '@/components/animations/TechText';
import { TopographyBackground } from '@/components/bg/Topography';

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

export default function NotFound() {
  return (
    <main className='relative flex items-center justify-center h-screen w-screen overflow-hidden'>
      <TopographyBackground
        className='fixed z-0 inset-0 h-screen w-screen text-fd-muted-foreground'
        interactive={true}
      />

      <ScrollRevealGroup
        stagger={0.6}
        className='flex flex-col items-center justify-center rounded backdrop-blur-xs h-full w-full'
      >
        <TechText
          text='404'
          clickKick={true}
          reveal='area'
          intro='metrics'
          strokeWidth={1.3}
          dashLength={6}
          dashGap={5}
          letterSpacing={0.02}
        />
        <span className='absolute flex flex-col items-center justify-center z-10 text-lg font-semibold tracking-wider mt-64 gap-3'>
          <span className='font-bold tracking-wider'>
            This page doesn't exist
          </span>
          <BackButton />
        </span>
      </ScrollRevealGroup>
    </main>
  );
}
