'use client';

import { useEffect } from 'react';
import { enhance, watch } from '@/lib/wikit/enhance';

export function Enhancer({ selector = '#page-content' }) {
  useEffect(() => {
    const root = document.querySelector(selector);
    if (!root) return;

    enhance(root);
    const stop = watch(root);
    return stop;
  }, [selector]);

  return null;
}
