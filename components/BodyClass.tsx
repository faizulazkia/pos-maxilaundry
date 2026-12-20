'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export default function BodyClass() {
  const pathname = usePathname();

  useEffect(() => {
    const admin = pathname.startsWith('/admin') || pathname.startsWith('/pos');
    document.body.className = admin ? 'adm' : 'pub';
  }, [pathname]);

  return null;
}
