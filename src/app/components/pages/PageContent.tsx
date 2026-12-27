'use client'

import { motion } from 'framer-motion';
import { fadeInDown } from '@/utils/animations';
import { Page } from '@/types';
import type { ReactNode } from 'react';

// `children` go between the page content and `contentAfter`, the rest of it.
export default function PageContent({ page, contentAfter, children }: {
  page: Page;
  contentAfter?: string;
  children?: ReactNode;
}) {
  return (
    <div className="container max-w-7xl mx-auto py-12">
      <motion.h1
        className="text-4xl font-bold mb-8 text-center"
        {...fadeInDown}
      >
        {page.title}
      </motion.h1>

      <div
        className="article-content"
        dangerouslySetInnerHTML={{ __html: page.content }}
      />

      {children}

      {contentAfter && (
        <div
          className="article-content"
          dangerouslySetInnerHTML={{ __html: contentAfter }}
        />
      )}
    </div>
  );
}