'use client';

import dynamic from 'next/dynamic';
import type { PDFViewerProps } from './viewer';

// pdf.js needs browser APIs, so the viewer must never render on the server.
const Viewer = dynamic(() => import('./viewer'), {
  ssr: false,
  loading: () => (
    <div className='not-prose my-6 h-96 animate-pulse rounded-xl border border-(--border,var(--color-fd-border)) bg-(--surface,var(--color-fd-card))' />
  ),
});

export function PDFViewer(props: PDFViewerProps) {
  // key: a new file starts with fresh page, zoom and error state
  return <Viewer key={props.src} {...props} />;
}

export type { PDFViewerProps };
