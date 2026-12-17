'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Document, Page, Thumbnail, pdfjs } from 'react-pdf';
import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  Download,
  Maximize,
  Minimize,
  PanelLeft,
  RotateCw,
  Rows3,
  Square,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';

// Must live in the same module that renders <Document>.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

// Fonts, CJK maps and JPX/JBIG2 decoders. Point these at /public to self-host.
const CDN = `https://unpkg.com/pdfjs-dist@${pdfjs.version}`;
const DOCUMENT_OPTIONS = {
  cMapUrl: `${CDN}/cmaps/`,
  standardFontDataUrl: `${CDN}/standard_fonts/`,
  wasmUrl: `${CDN}/wasm/`,
};

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
const GUTTER = 16; // px, matches p-4 / gap-4

export type ToolbarItem =
  | 'thumbnails'
  | 'pages'
  | 'zoom'
  | 'rotate'
  | 'mode'
  | 'invert'
  | 'download'
  | 'fullscreen';

export interface PDFViewerProps {
  /** Public path ("/files/a.pdf") or a CORS-enabled URL */
  src: string;
  title?: string;
  /** Total height. Number = px, string = any CSS length */
  height?: number | string;
  defaultMode?: 'scroll' | 'single';
  /** 1 = fit to width */
  defaultZoom?: number;
  initialPage?: number;
  /** Open the thumbnail sidebar by default */
  defaultThumbnails?: boolean;
  /** false hides the toolbar; an object hides individual controls */
  toolbar?: false | Partial<Record<ToolbarItem, boolean>>;
  /** Selectable text */
  textLayer?: boolean;
  /** Start with inverted page colors */
  defaultInverted?: boolean;
  /** Upper limit of the fit-to-width page size, px */
  maxPageWidth?: number;
  className?: string;
}

interface PageInfo {
  width: number;
  height: number;
  rotate: number;
}

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

/** True once the element is within `margin` of the scroll container's viewport. */
function useNearViewport(root: HTMLElement | null, margin: string) {
  const [node, setNode] = useState<HTMLElement | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!node || !root) return;
    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      {
        root,
        rootMargin: margin,
      },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, root, margin]);

  return [setNode, near] as const;
}

/** Keeps the page's box in the layout; mounts the canvas only when nearby. */
function LazyBox({
  root,
  width,
  height,
  page,
  children,
}: {
  root: HTMLElement | null;
  width: number;
  height: number;
  page?: number;
  children: ReactNode;
}) {
  const [ref, near] = useNearViewport(root, '100% 0px');
  return (
    <div
      ref={ref}
      data-page={page}
      style={{ width, height }}
      className='shrink-0'
    >
      {near ? children : null}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type='button'
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className='inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-(--pv-muted) transition-colors hover:bg-(--pv-raised) hover:text-(--pv-text) focus-visible:outline-2 focus-visible:outline-(--pv-accent) disabled:pointer-events-none disabled:opacity-35 aria-pressed:bg-(--pv-raised) aria-pressed:text-(--pv-text) [&_svg]:size-4'
    >
      {children}
    </button>
  );
}

export default function Viewer({
  src,
  title,
  height = 640,
  defaultMode = 'scroll',
  defaultZoom = 1,
  initialPage = 1,
  defaultThumbnails = false,
  toolbar,
  textLayer = true,
  defaultInverted = false,
  maxPageWidth = 900,
  className = '',
}: PDFViewerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const anchorRef = useRef({ page: initialPage, offset: 0 });

  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const [sidebar, setSidebar] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [page, setPage] = useState(initialPage);
  const [draft, setDraft] = useState<string | null>(null);
  const [zoom, setZoom] = useState(defaultZoom);
  const [rotation, setRotation] = useState(0);
  const [mode, setMode] = useState(defaultMode);
  const [thumbs, setThumbs] = useState(defaultThumbnails);
  const [inverted, setInverted] = useState(defaultInverted);
  const [fullscreen, setFullscreen] = useState(false);

  const total = pages.length;
  const show = (item: ToolbarItem) =>
    toolbar !== false && toolbar?.[item] !== false;
  const pageWidth =
    Math.max(0, Math.min(containerWidth - GUTTER * 2, maxPageWidth)) * zoom;

  // Final rotation = the page's own rotation + the user's.
  const rotationOf = (i: number) => (pages[i].rotate + rotation) % 360;
  const ratioOf = (i: number) => {
    const { width, height: h } = pages[i];
    return rotation % 180 === 0 ? h / width : width / h;
  };

  const scrollToPage = useCallback(
    (n: number, offset = 0) => {
      const el = scroller?.querySelector<HTMLElement>(`[data-page="${n}"]`);
      if (!scroller || !el) return;
      scroller.scrollTop = el.offsetTop - GUTTER + offset * el.offsetHeight;
    },
    [scroller],
  );

  const goTo = useCallback(
    (n: number) => {
      if (!total) return;
      const next = clamp(Math.round(n), 1, total);
      anchorRef.current = { page: next, offset: 0 };
      setPage(next);
      if (mode === 'scroll') scrollToPage(next);
      else scroller?.scrollTo({ top: 0 });
    },
    [total, mode, scroller, scrollToPage],
  );

  // <Document> keeps the first onItemClick it gets, so route it through a ref.
  const goToRef = useRef(goTo);
  useEffect(() => {
    goToRef.current = goTo;
  }, [goTo]);

  useEffect(() => {
    if (!scroller) return;
    const observer = new ResizeObserver(([entry]) =>
      setContainerWidth(entry.contentRect.width + GUTTER * 2),
    );
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [scroller]);

  // Keep the reader's place when the layout changes.
  useLayoutEffect(() => {
    if (mode === 'scroll' && total && pageWidth) {
      scrollToPage(anchorRef.current.page, anchorRef.current.offset);
    }
  }, [mode, total, pageWidth, rotation, scrollToPage]);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const onScroll = () => {
    if (mode !== 'scroll' || !scroller) return;
    const boxes = scroller.querySelectorAll<HTMLElement>('[data-page]');
    const probe = scroller.scrollTop + GUTTER + 1;
    let current: HTMLElement | undefined;
    for (const box of boxes) {
      if (box.offsetTop > probe) break;
      current = box;
    }
    if (!current) return;
    const n = Number(current.dataset.page);
    anchorRef.current = {
      page: n,
      offset: (probe - 1 - current.offsetTop) / current.offsetHeight,
    };
    // At the very bottom, report the last page even if it never reaches the top.
    const atEnd =
      scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
    setPage(atEnd && scroller.scrollTop > 0 ? total : n);
  };

  const onLoad = async (
    pdf: Parameters<
      NonNullable<React.ComponentProps<typeof Document>['onLoadSuccess']>
    >[0],
  ) => {
    const infos = await Promise.all(
      Array.from({ length: pdf.numPages }, async (_, i) => {
        const p = await pdf.getPage(i + 1);
        const { width, height: h } = p.getViewport({ scale: 1 });
        return { width, height: h, rotate: p.rotate };
      }),
    );
    const start = clamp(initialPage, 1, pdf.numPages);
    anchorRef.current = { page: start, offset: 0 };
    setPage(start);
    setPages(infos);
  };

  const zoomBy = (delta: number) =>
    setZoom((z) => clamp(z + delta, MIN_ZOOM, MAX_ZOOM));

  const onKeyDown = (e: KeyboardEvent) => {
    if (
      e.target instanceof HTMLInputElement ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey
    )
      return;
    const canPan = !!scroller && scroller.scrollWidth > scroller.clientWidth;
    const actions: Record<string, () => void> = {
      '+': () => zoomBy(ZOOM_STEP),
      '=': () => zoomBy(ZOOM_STEP),
      '-': () => zoomBy(-ZOOM_STEP),
      '0': () => setZoom(1),
      ...(canPan
        ? {}
        : {
            ArrowLeft: () => goTo(page - 1),
            ArrowRight: () => goTo(page + 1),
          }),
    };
    const action = actions[e.key];
    if (action) {
      e.preventDefault();
      action();
    }
  };

  const renderPage = (i: number) => (
    <Page
      pageNumber={i + 1}
      width={pageWidth}
      rotate={rotationOf(i)}
      renderTextLayer={textLayer}
      devicePixelRatio={Math.min(window.devicePixelRatio, 2)}
      loading={<div className='size-full animate-pulse bg-(--pv-raised)' />}
      className={`overflow-hidden rounded-sm shadow-md ring-1 ring-(--pv-border) ${
        inverted ? '[&_canvas]:invert [&_canvas]:hue-rotate-180' : ''
      }`}
    />
  );

  const name =
    title ??
    decodeURIComponent(src.split('?')[0].split('/').pop() || 'Document');

  // Your tokens first, Fumadocs tokens as fallback.
  const tokens = {
    '--pv-bg': 'var(--background, var(--color-fd-background))',
    '--pv-surface': 'var(--surface, var(--color-fd-card))',
    '--pv-raised': 'var(--surface-raised, var(--color-fd-muted))',
    '--pv-border': 'var(--border, var(--color-fd-border))',
    '--pv-text': 'var(--text, var(--color-fd-foreground))',
    '--pv-muted': 'var(--text-muted, var(--color-fd-muted-foreground))',
    '--pv-accent': 'var(--accent, var(--color-fd-primary))',
    height: fullscreen ? '100%' : height,
  } as CSSProperties;

  return (
    <figure
      ref={rootRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label={`PDF viewer: ${name}`}
      style={tokens}
      className={`not-prose my-6 flex flex-col overflow-hidden rounded-xl border border-(--pv-border) bg-(--pv-surface) text-(--pv-text) focus-visible:outline-2 focus-visible:outline-(--pv-accent) ${className}`}
    >
      {toolbar !== false && (
        <div className='@container border-b border-(--pv-border)'>
          <div className='flex flex-wrap items-center gap-1 px-2 py-1.5'>
            {show('thumbnails') && (
              <IconButton
                label='Thumbnails'
                active={thumbs}
                onClick={() => setThumbs((v) => !v)}
              >
                <PanelLeft />
              </IconButton>
            )}
            <figcaption className='hidden min-w-0 flex-1 truncate px-1 text-sm font-medium @xl:block'>
              {name}
            </figcaption>

            {show('pages') && (
              <div className='flex items-center text-xs text-(--pv-muted) tabular-nums'>
                <IconButton
                  label='Previous page'
                  disabled={page <= 1}
                  onClick={() => goTo(page - 1)}
                >
                  <ChevronLeft />
                </IconButton>
                <input
                  aria-label='Page number'
                  inputMode='numeric'
                  value={draft ?? page}
                  onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
                  onBlur={() => {
                    if (draft) goTo(Number(draft));
                    setDraft(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className='h-7 w-10 rounded-md border border-(--pv-border) bg-(--pv-bg) text-center text-(--pv-text) outline-none focus:border-(--pv-accent)'
                />
                <span className='px-1.5'>/ {total || '–'}</span>
                <IconButton
                  label='Next page'
                  disabled={!total || page >= total}
                  onClick={() => goTo(page + 1)}
                >
                  <ChevronRight />
                </IconButton>
              </div>
            )}

            {show('zoom') && (
              <div className='flex items-center'>
                <IconButton
                  label='Zoom out'
                  disabled={zoom <= MIN_ZOOM}
                  onClick={() => zoomBy(-ZOOM_STEP)}
                >
                  <ZoomOut />
                </IconButton>
                <button
                  type='button'
                  title='Fit to width'
                  onClick={() => setZoom(1)}
                  className='w-12 cursor-pointer rounded-md py-1 text-xs text-(--pv-muted) tabular-nums hover:bg-(--pv-raised)'
                >
                  {Math.round(zoom * 100)}%
                </button>
                <IconButton
                  label='Zoom in'
                  disabled={zoom >= MAX_ZOOM}
                  onClick={() => zoomBy(ZOOM_STEP)}
                >
                  <ZoomIn />
                </IconButton>
              </div>
            )}

            <div className='ml-auto flex items-center'>
              {show('rotate') && (
                <IconButton
                  label='Rotate'
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                >
                  <RotateCw />
                </IconButton>
              )}
              {show('mode') && (
                <IconButton
                  label={
                    mode === 'scroll' ? 'Single page view' : 'Continuous view'
                  }
                  onClick={() => {
                    anchorRef.current = { page, offset: 0 };
                    setMode((m) => (m === 'scroll' ? 'single' : 'scroll'));
                  }}
                >
                  {mode === 'scroll' ? <Square /> : <Rows3 />}
                </IconButton>
              )}
              {show('invert') && (
                <IconButton
                  label='Invert page colors'
                  active={inverted}
                  onClick={() => setInverted((v) => !v)}
                >
                  <Contrast />
                </IconButton>
              )}
              {show('download') && (
                <a
                  href={src}
                  download
                  target='_blank'
                  rel='noreferrer'
                  aria-label='Download'
                  title='Download'
                  className='inline-flex size-8 items-center justify-center rounded-md text-(--pv-muted) hover:bg-(--pv-raised) hover:text-(--pv-text)'
                >
                  <Download className='size-4' />
                </a>
              )}
              {show('fullscreen') && document.fullscreenEnabled && (
                <IconButton
                  label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  onClick={() =>
                    fullscreen
                      ? document.exitFullscreen()
                      : rootRef.current?.requestFullscreen()
                  }
                >
                  {fullscreen ? <Minimize /> : <Maximize />}
                </IconButton>
              )}
            </div>
          </div>
        </div>
      )}

      <Document
        file={src}
        options={DOCUMENT_OPTIONS}
        onLoadSuccess={onLoad}
        onItemClick={({ pageNumber }) => goToRef.current(pageNumber)}
        externalLinkTarget='_blank'
        loading={
          <p className='m-auto animate-pulse text-sm text-(--pv-muted)'>
            Loading PDF…
          </p>
        }
        error={
          <p className='m-auto text-center text-sm text-(--pv-muted)'>
            Couldn’t load this PDF.{' '}
            <a
              href={src}
              target='_blank'
              rel='noreferrer'
              className='text-(--pv-text) underline'
            >
              Open it directly
            </a>
          </p>
        }
        className='flex min-h-0 flex-1 bg-(--pv-bg) [&>.react-pdf__message]:m-auto'
      >
        {thumbs && total > 0 && (
          <aside
            ref={setSidebar}
            className='relative flex w-28 shrink-0 flex-col items-center gap-3 overflow-y-auto border-r border-(--pv-border) bg-(--pv-surface) py-3'
          >
            {pages.map((_, i) => (
              <div key={i} className='flex flex-col items-center gap-1'>
                <LazyBox root={sidebar} width={80} height={80 * ratioOf(i)}>
                  <Thumbnail
                    pageNumber={i + 1}
                    width={80}
                    rotate={rotationOf(i)}
                    onItemClick={({ pageNumber }) => goTo(pageNumber)}
                    className={`block overflow-hidden rounded-sm ring-1 ${
                      page === i + 1
                        ? 'ring-2 ring-(--pv-accent)'
                        : 'ring-(--pv-border)'
                    } ${inverted ? '[&_canvas]:invert [&_canvas]:hue-rotate-180' : ''}`}
                  />
                </LazyBox>
                <span className='text-[10px] text-(--pv-muted)'>{i + 1}</span>
              </div>
            ))}
          </aside>
        )}

        <div
          ref={setScroller}
          onScroll={onScroll}
          className='relative min-w-0 flex-1 overflow-auto p-4'
        >
          {total > 0 && pageWidth > 0 && (
            // w-max + mx-auto: centered when small, fully scrollable when zoomed
            <div className='mx-auto flex w-max flex-col gap-4'>
              {mode === 'single' ? (
                <div
                  style={{
                    width: pageWidth,
                    minHeight: pageWidth * ratioOf(page - 1),
                  }}
                >
                  {renderPage(page - 1)}
                </div>
              ) : (
                pages.map((_, i) => (
                  <LazyBox
                    key={i}
                    root={scroller}
                    page={i + 1}
                    width={pageWidth}
                    height={pageWidth * ratioOf(i)}
                  >
                    {renderPage(i)}
                  </LazyBox>
                ))
              )}
            </div>
          )}
        </div>
      </Document>
    </figure>
  );
}
