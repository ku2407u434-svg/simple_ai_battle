import React from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NavItem {
  name: string;
  url: string;
  icon: LucideIcon;
}

interface NavBarProps {
  items: NavItem[];
  className?: string;
}

export function NavBar({ items, className }: NavBarProps) {
  const location = useLocation();

  return (
    <nav
      aria-label="Primary"
      className={cn(
        'fixed bottom-3 md:top-3 md:bottom-auto left-1/2 -translate-x-1/2 z-50 w-max max-w-[94vw]',
        className
      )}
    >
      <div
        className="flex items-center gap-1 sm:gap-2 px-2 py-1.5 rounded-full backdrop-blur-lg shadow-lg"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--color-surface) 92%, transparent)',
          border: 'var(--border-control-width) solid var(--color-border-subtle)',
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.url === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.url);

          return (
            <Link
              key={item.url}
              to={item.url}
              aria-label={item.name}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'relative cursor-pointer text-sm font-semibold px-3.5 sm:px-5 py-2.5 rounded-full transition-colors flex items-center gap-2 min-h-[44px]',
                isActive ? 'tubelight-active' : 'tubelight-idle'
              )}
            >
              <Icon size={18} strokeWidth={2.3} aria-hidden="true" />
              <span className="hidden md:inline">{item.name}</span>
              {isActive && (
                <motion.div
                  layoutId="lamp"
                  className="absolute inset-0 w-full rounded-full -z-10 tubelight-pill"
                  initial={false}
                  transition={{
                    type: 'spring',
                    stiffness: 300,
                    damping: 30,
                  }}
                >
                  <div className="tubelight-bar">
                    <div className="tubelight-glow-lg" />
                    <div className="tubelight-glow-md" />
                    <div className="tubelight-glow-sm" />
                  </div>
                </motion.div>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
