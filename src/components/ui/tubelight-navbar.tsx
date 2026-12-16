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
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
}

export function NavBar({ items, leading, trailing, className }: NavBarProps) {
  const location = useLocation();

  return (
    <nav
      aria-label="Primary"
      className={cn(
        'fixed bottom-4 md:top-5 md:bottom-auto left-1/2 -translate-x-1/2 z-50 w-max max-w-[96vw]',
        className
      )}
    >
      <div
        className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-full backdrop-blur-lg shadow-xl overflow-x-auto max-w-[96vw]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--color-surface) 94%, transparent)',
          border: 'var(--border-control-width) solid var(--color-border-subtle)',
        }}
      >
        {leading && <div className="hidden lg:flex items-center pl-2 pr-1 shrink-0">{leading}</div>}

        <div className="flex items-center gap-1 shrink-0">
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
                  'relative cursor-pointer text-sm font-semibold px-3 sm:px-4 py-2 rounded-full transition-colors flex items-center gap-1.5 min-h-[42px] shrink-0',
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

        {trailing && (
          <div className="flex items-center gap-1.5 pl-1.5 border-l border-[var(--color-border-subtle)] shrink-0">
            {trailing}
          </div>
        )}
      </div>
    </nav>
  );
}
