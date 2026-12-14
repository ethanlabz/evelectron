'use client';
import Link from 'next/link';

// =============================================================================================

function DevCard() {
  return (
    <Link
      href={'https://github.com/dorukaysor'}
      className='absolute flex items-center justify-center bottom-0 right-0 px-6 py-4 rounded-xl border border-mauve-500 dark:border-mauve-700'
    >
      developed by: <span>dorukaysor</span>
    </Link>
  );
}

const links = [
  { title: '3rd Semester', desc: '', href: '/docs/3/' },
  { title: '4th Semester', desc: '', href: '/docs/4/' },
  { title: '5th Semester', desc: '', href: '/docs/5/' },
  { title: '6th Semester', desc: '', href: '/docs/6/' },
]

function Cards() {
  return (
    <>
    
    </>
  )
}

// =============================================================================================
// =============================================================================================

export default function HomePage() {
  return (
    <div className='flex-1 w-screen overflow-clip flex p-6 border-2 border-mauve-500'>
      <div className='relative w-full flex items-center justify-center border-2 border-red-700'>
        <div className='flex flex-col items-center justify-center'>
          <h5 className='font-bold text-sm uppercase tracking-wider absolute -translate-y-6'>
            Welcome to
          </h5>
          <h1 className='text-4xl'>evElectron</h1>
        </div>

        <DevCard />
      </div>
    </div>
  );
}
