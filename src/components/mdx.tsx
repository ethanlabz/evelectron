import type { ComponentPropsWithoutRef } from 'react';
import Link from 'next/link';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import { buttonVariants, type ButtonProps } from 'fumadocs-ui/components/ui/button';
import type { MDXComponents } from 'mdx/types';
import { cn } from '@/lib/cn';

type MdxButtonProps = ButtonProps &
  ComponentPropsWithoutRef<'button'> & {
    href?: string;
    target?: string;
    rel?: string;
  };

function Button({ className, variant = 'default', size, href, target, rel, children, ...props }: MdxButtonProps) {
  const classes = cn(
    'not-prose no-underline gap-2 px-3 py-1.5',
    buttonVariants({ variant, size }),
    className,
  );

  if (href) {
    const isExternal = href.startsWith('http://') || href.startsWith('https://');
    return (
      <Link
        href={href}
        className={classes}
        target={isExternal ? '_blank' : target}
        rel={isExternal ? 'noopener noreferrer' : rel}
      >
        {children}
      </Link>
    );
  }

  return (
    <button type={props.type ?? 'button'} className={classes} {...props}>
      {children}
    </button>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Button,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
