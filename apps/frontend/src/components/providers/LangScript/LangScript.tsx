'use client';

import { useEffect } from 'react';


export const LangScript = () => {
  useEffect(() => {
    const lang = localStorage.getItem('lang') || 'uk';
    document.documentElement.lang = lang;
  }, []);

  return null;
};
