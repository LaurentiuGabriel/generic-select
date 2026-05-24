// app/template.tsx
'use client';

import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hasScrolledRef = useRef(false);

  useLayoutEffect(() => {
    // Reset the flag when pathname changes
    hasScrolledRef.current = false;
    
    // IMMEDIATELY scroll to top - multiple methods for maximum compatibility
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    
    // Force scroll even if the above methods don't work
    const forceScroll = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    
    // Multiple attempts to ensure scroll happens
    forceScroll();
    const timer1 = setTimeout(forceScroll, 10);
    const timer2 = setTimeout(forceScroll, 50);
    
    // Disable scroll on body
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    // Re-enable after animation
    const enableTimer = setTimeout(() => {
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
      hasScrolledRef.current = true;
    }, 400); // Slightly longer than animation
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(enableTimer);
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
    };
  }, [pathname]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        // Additional safeguard - ensure no transform causes offset
        transform: 'none !important'
      }}
      onAnimationStart={() => {
        // Final scroll attempt when animation starts
        if (!hasScrolledRef.current) {
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      }}
    >
      {children}
    </motion.div>
  );
}
