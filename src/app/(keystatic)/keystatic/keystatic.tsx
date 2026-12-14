'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { makePage } from '@keystatic/next/ui/app';
import config from '../../../../keystatic.config';

const KeystaticPage = makePage(config);

export default function KeystaticApp() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const match = pathname?.match(/^\/keystatic\/branch\/([^/]+)(\/.*)?$/);
    if (match && decodeURIComponent(match[1]) !== 'main') {
      router.replace(`/keystatic/branch/main${match[2] ?? ''}`);
    }
  }, [pathname, router]);

  return <KeystaticPage />;
}
