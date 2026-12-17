import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';

// ui elements
import { PDFViewer } from '@/components/pdf/pdf-viewer';
import { Button } from './ui/button';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';

// animations
import ScrollReveal, { ScrollRevealGroup } from './animations/ScrollReveal';
import DepthText from './animations/DepthText';
import TechText from './animations/TechText';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    ...components,

    // ui elements
    Button,
    PDFViewer,
    Accordion,
    Accordions,

    // animations
    ScrollReveal,
    ScrollRevealGroup,
    DepthText,
    TechText,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
