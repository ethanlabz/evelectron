'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  FolderGit,
  GitBranch,
  GitFork,
  KeyRound,
  Terminal,
} from 'lucide-react';

interface Practical {
  code: string;
  title: string;
}

interface Semester {
  sem: string;
  href: string;
  status: string;
  practicals: Practical[];
}

const GITHUB_REPO = {
  owner: 'ethanlabz',
  name: 'evelectron',
  branch: 'master',
  href: 'https://github.com/ethanlabz/evelectron',
};

const SEMESTERS: Semester[] = [
  {
    sem: 'SEM 03',
    href: '/docs/sem/%5B3%5D',
    status: 'ARCHIVED',
    practicals: [
      { code: 'PR1', title: 'Programming with C++' },
      { code: 'PR2', title: 'IoT Fundamentals' },
      { code: 'PR3', title: 'Data Structures & Algorithms' },
      { code: 'PR4', title: 'Digital Electronics & Computer Organization' },
    ],
  },
  {
    sem: 'SEM 04',
    href: '/docs/sem/%5B4%5D',
    status: 'ARCHIVED',
    practicals: [
      { code: 'PR1', title: 'Operating Systems' },
      { code: 'PR2', title: 'Database Management Systems' },
      { code: 'PR3', title: 'Computer Networks' },
    ],
  },
  {
    sem: 'SEM 05',
    href: '/docs/sem/%5B5%5D',
    status: 'N/A',
    practicals: [
      { code: 'PR1', title: 'Programming with Python' },
      { code: 'PR2', title: 'Web Technologies' },
      { code: 'PR3', title: 'Programming with Java' },
    ],
  },
  {
    sem: 'SEM 06',
    href: '/docs/sem/%5B6%5D',
    status: 'N/A',
    practicals: [
      { code: 'PR1', title: 'Software Engineering' },
    ],
  },
];

export default function HomePage() {
  return (
    <main className='flex flex-1 flex-col p-3 sm:p-4 lg:h-[calc(100dvh-3.5rem)] lg:overflow-hidden'>
      <div className='grid flex-1 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12 lg:grid-rows-6'>
        {/* Primary HUD Module (Cols 1-8, Rows 1-4) */}
        <section className='relative flex flex-col justify-between rounded-xl border border-fd-border bg-fd-card/60 p-5 backdrop-blur-md lg:col-span-8 lg:row-span-4 lg:p-6'>
          <div className='flex items-center justify-between gap-2'>
            <span></span>
            <span className='font-mono text-xs text-fd-muted-foreground'>
              <span className='py-0.5 px-1.5 border-2 border-accent rounded-sm bg-accent/50'>
                CTRL
              </span>{' '}
              +{' '}
              <span className='py-0.5 px-1.5 border-2 border-accent rounded-sm bg-accent/50'>
                K
              </span>{' '}
              to search
            </span>
          </div>

          <div className='my-6 flex flex-col justify-center gap-2 lg:my-0 lg:flex-1'>
            <span className='font-mono text-[11px] uppercase tracking-[0.22em] text-fd-muted-foreground'>
              INDEX // 03—06
            </span>
            <h1 className='text-4xl font-semibold tracking-tight text-fd-foreground sm:text-5xl lg:text-6xl'>
              evElectron
            </h1>
            <div className='mt-2 h-px w-24 bg-fd-border' />
          </div>

          <div className='flex flex-wrap items-center gap-3 pt-2'>
            <Link
              href='/docs/'
              className='inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90'
            >
              <BookOpen className='size-4' />
              Browse Docs
            </Link>
            <Link
              href='https://github.com/dorukaysor'
              className='inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background/70 px-4 py-2 text-sm font-medium text-fd-foreground transition-colors hover:bg-fd-accent'
            >
              <FolderGit className='size-4' />
              Who Documented?
            </Link>
          </div>
        </section>

        {/* GitHub Repository Card (Cols 9-12, Rows 1-2) */}
        <a
          href={GITHUB_REPO.href}
          target='_blank'
          rel='noreferrer'
          className='group flex flex-col justify-between rounded-xl border border-fd-border bg-fd-card/60 p-4 backdrop-blur-md transition-colors hover:border-fd-primary/50 hover:bg-fd-accent/40 lg:col-span-4 lg:row-span-2'
        >
          <div className='flex items-center justify-between'>
            <span className='font-mono text-xs uppercase tracking-wider text-fd-muted-foreground'>
              GitHub Repository
            </span>
            <GitFork className='size-4 text-fd-muted-foreground transition-colors group-hover:text-fd-foreground' />
          </div>

          <div className='my-1 flex items-center justify-between gap-2'>
            <div className='min-w-0'>
              <div className='truncate font-mono text-sm font-semibold text-fd-foreground'>
                {GITHUB_REPO.owner}/{GITHUB_REPO.name}
              </div>
              <div className='mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] text-fd-muted-foreground'>
                <GitBranch className='size-3' />
                <span>{GITHUB_REPO.branch}</span>
                <span>·</span>
                <span>Fumadocs · Next.js · MDX</span>
              </div>
            </div>
            {/* <ArrowUpRight className='size-4 shrink-0 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fd-primary' /> */}
          </div>
        </a>

        {/* Quick Endpoints / LLM & Repository Access (Cols 9-12, Rows 3-4) */}
        <section className='flex flex-col justify-between rounded-xl border border-fd-border bg-fd-card/60 p-4 backdrop-blur-md lg:col-span-4 lg:row-span-2'>
          <div className='flex items-center justify-between'>
            <span className='font-mono text-xs uppercase tracking-wider text-fd-muted-foreground'>
              Machine & Source Endpoints
            </span>
            <Terminal className='size-4 text-fd-muted-foreground' />
          </div>

          <div className='space-y-1.5 font-mono text-xs'>
            <Link
              href='/llms.txt'
              className='flex items-center justify-between rounded-md border border-fd-border/60 bg-fd-background/50 px-3 py-1.5 text-fd-foreground transition-colors hover:bg-fd-accent'
            >
              <span>/llms.txt</span>
              <ArrowUpRight className='size-3.5 text-fd-muted-foreground' />
            </Link>
            <Link
              href='/llms-full.txt'
              className='flex items-center justify-between rounded-md border border-fd-border/60 bg-fd-background/50 px-3 py-1.5 text-fd-foreground transition-colors hover:bg-fd-accent'
            >
              <span>/llms-full.txt</span>
              <ArrowUpRight className='size-3.5 text-fd-muted-foreground' />
            </Link>
          </div>
        </section>

        {/* Bottom Row: 4 Semester Bento Modules (Each 3 cols, Rows 5-6) */}
        {SEMESTERS.map((item) => (
          <Link
            key={item.sem}
            href={item.href}
            className='group flex flex-col justify-between overflow-hidden rounded-xl border border-fd-border bg-fd-card/60 p-4 transition-colors hover:border-fd-primary/50 hover:bg-fd-accent/40 lg:col-span-3 lg:row-span-2'
          >
            <div className='flex items-center justify-between gap-2'>
              <div className='flex items-center gap-2'>
                <span className='font-mono text-xs font-semibold text-fd-foreground'>
                  {item.sem}
                </span>
                <span className='rounded border border-fd-border bg-fd-background/70 px-1.5 py-0.5 font-mono text-[10px] text-fd-muted-foreground'>
                  {item.status}
                </span>
              </div>
              <ArrowUpRight className='size-4 shrink-0 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fd-primary' />
            </div>

            <ul className='mt-2.5 space-y-1'>
              {item.practicals.map((practical) => (
                <li
                  key={practical.code}
                  className='flex items-center gap-2 text-xs leading-tight'
                >
                  <span className='shrink-0 rounded bg-fd-background/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-fd-primary'>
                    {practical.code}
                  </span>
                  <span className='truncate text-fd-muted-foreground group-hover:text-fd-foreground'>
                    {practical.title}
                  </span>
                </li>
              ))}
            </ul>
          </Link>
        ))}
      </div>
    </main>
  );
}