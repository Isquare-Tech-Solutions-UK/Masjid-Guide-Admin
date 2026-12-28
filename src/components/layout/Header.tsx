'use client';

import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import MaskIcon from '@/components/ui/MaskIcon';
import { useAuth } from '@/contexts/AuthContext';
import NotificationsPanel from '@/components/notifications/NotificationsPanel';
import HelpPanel from '@/components/help/HelpPanel';
import MasjidLogo from '@/components/my-masjid/MasjidLogo';
import { useMasjidLogo } from '@/lib/masjid-logo';
import MasjidSwitcher from './MasjidSwitcher';

/** The six places of Admin 2.0, in the order of the design's top nav. */
export type NavKey = 'home' | 'prayer' | 'events' | 'announcements' | 'donations' | 'masjid';

interface NavEntry {
  key: NavKey;
  label: string;
  href: string;
  /** Line icon (Figma Icon/Line or Icon/Islamic). */
  icon: string;
  /** Filled icon for the current page only (Figma Icon/Filled). */
  activeIcon: string;
}

const NAV: NavEntry[] = [
  { key: 'home', label: 'Home', href: '/dashboard', icon: '/icons/line/home.svg', activeIcon: '/icons/filled/home.svg' },
  { key: 'prayer', label: 'Prayer Times', href: '/prayer-management', icon: '/icons/islamic/salah.svg', activeIcon: '/icons/filled/salah.svg' },
  { key: 'events', label: 'Events', href: '/events', icon: '/icons/line/calendar.svg', activeIcon: '/icons/filled/calendar.svg' },
  { key: 'announcements', label: 'Announcements', href: '/announcements', icon: '/icons/line/notification-bing.svg', activeIcon: '/icons/filled/notification-bing.svg' },
  { key: 'donations', label: 'Donations', href: '/campaigns', icon: '/icons/islamic/charity.svg', activeIcon: '/icons/filled/charity.svg' },
  { key: 'masjid', label: 'My Masjid', href: '/settings', icon: '/icons/islamic/mosque-01.svg', activeIcon: '/icons/filled/mosque-01.svg' },
];

const NavItem = ({ entry, isActive, tabIndex }: { entry: NavEntry; isActive: boolean; tabIndex?: number }) => (
  <Link
    href={entry.href}
    tabIndex={tabIndex}
    aria-current={isActive ? 'page' : undefined}
    className={`flex items-center gap-[8px] px-[14px] py-[10px] rounded-[12px] shrink-0 transition-colors
      ${isActive
        ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]'
        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]'
      }`}
  >
    <MaskIcon
      src={isActive ? entry.activeIcon : entry.icon}
      size={20}
      className={isActive ? 'text-[var(--color-text-brand)]' : 'text-[var(--color-icon-secondary)]'}
    />
    <span className="font-inter font-medium text-[14px] leading-[20px] whitespace-nowrap">{entry.label}</span>
  </Link>
);

/** Room kept for the More button when some items don't fit. */
const MORE_WIDTH = 104;

/**
 * The top nav. Items that don't fit the space between the masjid name and the
 * buttons on the right go into a "More" menu, so none is ever hidden behind
 * them at any width. Widths come from an invisible copy of the full row.
 */
function MainNav({ activeNav }: { activeNav: NavKey | null }) {
  const navRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(NAV.length);
  const [moreOpen, setMoreOpen] = useState(false);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const measure = measureRef.current;
    if (!nav || !measure) return;
    const fit = () => {
      const widths = Array.from(measure.children).map((c) => (c as HTMLElement).offsetWidth);
      const room = nav.clientWidth;
      const total = widths.reduce((a, b) => a + b, 0);
      if (total <= room) {
        setVisible(NAV.length);
        return;
      }
      let used = MORE_WIDTH;
      let count = 0;
      while (count < widths.length && used + widths[count] <= room) used += widths[count++];
      setVisible(count);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(nav);
    observer.observe(measure);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    const close = (e: MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMoreOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [moreOpen]);

  const shown = NAV.slice(0, visible);
  const hidden = NAV.slice(visible);
  const activeHidden = hidden.some((e) => e.key === activeNav);

  return (
    <nav ref={navRef} aria-label="Main" data-tour="main-menu" className="relative flex-1 min-w-0 flex items-center justify-center mx-[8px]">
      {/* Invisible full row, only for measuring. */}
      <div ref={measureRef} aria-hidden="true" className="absolute left-0 top-0 flex invisible pointer-events-none">
        {NAV.map((entry) => (
          <NavItem key={entry.key} entry={entry} isActive={entry.key === activeNav} tabIndex={-1} />
        ))}
      </div>
      {shown.map((entry) => (
        <NavItem key={entry.key} entry={entry} isActive={entry.key === activeNav} />
      ))}
      {hidden.length > 0 && (
        <div ref={moreRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            className={`flex items-center gap-[6px] px-[14px] py-[10px] rounded-[12px] transition-colors ${
              activeHidden ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]' : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]'
            }`}
          >
            <span className="font-inter font-medium text-[14px] leading-[20px] whitespace-nowrap">More</span>
            <MaskIcon src="/icons/ui/chevron-down.svg" size={16} />
          </button>
          {moreOpen && (
            <div role="menu" className="absolute right-0 top-full mt-2 min-w-[200px] bg-white rounded-[12px] border border-[var(--color-border-default)] shadow-[0_4px_21px_rgba(0,0,0,0.1)] p-[6px] z-50 flex flex-col">
              {hidden.map((entry) => {
                const isActive = entry.key === activeNav;
                return (
                  <Link
                    key={entry.key}
                    href={entry.href}
                    role="menuitem"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-[10px] px-[10px] py-[8px] rounded-[8px] font-inter font-medium text-[14px] leading-[20px] whitespace-nowrap ${
                      isActive ? 'bg-[var(--color-bg-brand-subtle)] text-[var(--color-text-brand)]' : 'text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]'
                    }`}
                  >
                    <MaskIcon src={isActive ? entry.activeIcon : entry.icon} size={18} />
                    {entry.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

interface HeaderProps {
  /** null when the page isn't in the main nav (e.g. My account). */
  activeNav?: NavKey | null;
}

export default function Header({ activeNav = 'home' }: HeaderProps) {
  const { user, masjid, logout } = useAuth();
  const logoUrl = useMasjidLogo(!!masjid);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const closeHelp = useCallback(() => setShowHelp(false), []);
  const [unreadCount, setUnreadCount] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const closeNotifications = useCallback(() => setShowNotifications(false), []);
  const handleUnread = useCallback((count: number) => setUnreadCount(count), []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user?.fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
  const firstName = user?.fullName?.split(' ')[0] ?? '';

  return (
    <>
      <header className="w-full h-[72px] bg-[var(--color-bg-surface)] border-b border-[var(--color-border-default)] sticky top-0 z-40">
        <div className="h-full px-[32px] flex items-center gap-[12px]">
          {/* The masjid's own logo (the Masjid Guide mark until it loads or when it has none), then its name */}
          <Link href="/dashboard" className="flex items-center gap-[10px] shrink-0 min-w-0 max-w-[260px]">
            {logoUrl ? (
              <MasjidLogo url={logoUrl} size={40} />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/brand/masjid-guide-favicon.svg" alt="Masjid Guide" width={40} height={40} className="size-[40px] shrink-0" />
            )}
            <span className="flex flex-col min-w-0">
              <span className="font-urbanist font-semibold text-[16px] leading-[24px] text-[var(--color-text-primary)] truncate">
                {masjid?.name ?? 'Masjid Guide'}
              </span>
              <span className="font-inter text-[12px] leading-[16px] text-[var(--color-text-tertiary)]">Admin</span>
            </span>
          </Link>

          <MainNav activeNav={activeNav} />

          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="h-[32px] px-[12px] flex items-center justify-center gap-[8px] shrink-0 rounded-[8px] border border-[var(--color-border-strong)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)] transition-colors"
          >
            <MaskIcon src="/icons/line/info-circle.svg" size={16} className="text-[var(--color-text-primary)]" />
            <span className="font-inter font-medium text-[13px] leading-[18px]">Help</span>
          </button>

          <div className="relative shrink-0" ref={bellRef}>
            <button
              type="button"
              onClick={() => setShowNotifications((o) => !o)}
              aria-expanded={showNotifications}
              className={`relative size-[44px] rounded-full flex items-center justify-center hover:bg-[var(--color-bg-hover)] transition-colors ${showNotifications ? 'bg-[var(--color-bg-hover)]' : ''}`}
              aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            >
              <MaskIcon src="/icons/line/notification.svg" size={24} className="text-[var(--color-text-primary)]" />
              {unreadCount !== null && unreadCount > 0 && (
                <span className="absolute left-[25px] top-[10px] size-[8px] rounded-full bg-[var(--color-status-unread)] border border-white" />
              )}
            </button>
            <NotificationsPanel
              isOpen={showNotifications}
              onClose={closeNotifications}
              onUnread={handleUnread}
              containerRef={bellRef}
            />
          </div>

          <div className="relative shrink-0" ref={dropdownRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-haspopup="menu"
              aria-expanded={showUserMenu}
              className="flex items-center gap-[8px] pl-[4px] pr-[10px] py-[4px] rounded-full border border-[var(--color-border-default)] hover:bg-[var(--color-bg-hover)] transition-colors"
            >
              <span className="size-[32px] rounded-full bg-[var(--color-bg-brand)] flex items-center justify-center">
                <span className="font-urbanist font-semibold text-[12px] leading-[16px] text-[var(--color-text-on-brand)]">{initials}</span>
              </span>
              {firstName && (
                <span className="font-inter font-medium text-[14px] leading-[20px] text-[var(--color-text-primary)] max-w-[120px] truncate">
                  {firstName}
                </span>
              )}
              <MaskIcon src="/icons/ui/chevron-down.svg" size={16} className="text-[var(--color-icon-secondary)]" />
            </button>

            {showUserMenu && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-[280px] max-w-[calc(100vw-32px)] bg-white rounded-[12px] border border-[var(--color-border-default)] shadow-[0_4px_21px_rgba(0,0,0,0.1)] py-2 z-50">
                {user && (
                  <div className="px-4 py-2 border-b border-[var(--color-border-default)]">
                    <p className="font-inter font-semibold text-[14px] text-[var(--color-text-primary)] truncate">{user.fullName}</p>
                    <p className="font-inter text-[12px] text-[var(--color-text-tertiary)] truncate">{user.email}</p>
                  </div>
                )}
                <MasjidSwitcher />
                <Link
                  href="/account"
                  role="menuitem"
                  className="block w-full text-left px-4 py-2 font-inter text-[14px] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)]"
                  onClick={() => setShowUserMenu(false)}
                >
                  My account
                </Link>
                <button
                  role="menuitem"
                  className="w-full text-left px-4 py-2 font-inter text-[14px] text-[#f64c4c] hover:bg-[var(--color-bg-hover)]"
                  onClick={() => { setShowUserMenu(false); logout(); }}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <HelpPanel isOpen={showHelp} onClose={closeHelp} />
    </>
  );
}
