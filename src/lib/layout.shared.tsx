import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, gitConfig } from './shared';
import Image from 'next/image';
import logo from '@/app/logo.png';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: appName,
    },
    // githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
