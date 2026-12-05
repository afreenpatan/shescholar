import { useState } from 'react';
import {
  Bell,
  Bookmark,
  Compass,
  FileCheck2,
  Home,
  Menu,
  Shield,
  User,
  X,
} from 'lucide-react';
import type { LanguageCode, NotificationItem, UserAccount } from '../types/sheScholar';
import { LANGUAGES, translate } from '../lib/i18n';
import { BrandMark } from './BrandMark';

export type AppRoute =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'opportunities'
  | 'detail'
  | 'saved'
  | 'resources'
  | 'profile'
  | 'admin';

interface NavbarProps {
  currentRoute: AppRoute;
  user: UserAccount | null;
  language: LanguageCode;
  notifications: NotificationItem[];
  onNavigate: (route: AppRoute) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onMarkNotificationRead: (id: string) => void;
  onLogout: () => void;
}

export function Navbar({
  currentRoute,
  user,
  language,
  notifications,
  onNavigate,
  onChangeLanguage,
  onMarkNotificationRead,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium transition-settle whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
      active
        ? 'border-[#4A1D6B] text-[#4A1D6B]'
        : 'border-transparent text-[#524C63] hover:text-[#181424]'
    }`;

  return (
    <>
      {/* Desktop & Mobile Top Header (Single Row, 3-Zone Contract) */}
      <header className="sticky top-0 z-40 border-b border-[#E6E2EE] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
          >
            <BrandMark className="h-8 w-8 shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-[#181424]">
              SheScholar
            </span>
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
              className={navLinkClass(currentRoute === 'landing' || currentRoute === 'dashboard')}
            >
              {user ? translate(language, 'nav.forYou') : translate(language, 'nav.home')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className={navLinkClass(currentRoute === 'opportunities' || currentRoute === 'detail')}
            >
              {translate(language, 'nav.opportunities')}
            </button>
            {user && (
              <button
                type="button"
                onClick={() => onNavigate('saved')}
                className={navLinkClass(currentRoute === 'saved')}
              >
                {translate(language, 'nav.applications')}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className={navLinkClass(currentRoute === 'resources')}
            >
              {translate(language, 'nav.resources')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={navLinkClass(currentRoute === 'admin')}
            >
              {translate(language, 'nav.admin')}
            </button>
          </nav>

          {/* Zone 3: Primary Action / Account Controls */}
          <div className="flex items-center gap-3 shrink-0">
            <label className="sr-only" htmlFor="desktop-lang-select">
              Language
            </label>
            <select
              id="desktop-lang-select"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="hidden sm:block rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-2.5 py-1.5 text-xs font-medium text-[#181424] focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>

            {user ? (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((o) => !o);
                      setProfileMenuOpen(false);
                    }}
                    aria-label="Notifications"
                    className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6E2EE] text-[#181424] transition-settle hover:bg-[#F3EEF9] focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
                  >
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C84B61] px-1 font-mono text-[10px] font-semibold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#E6E2EE] bg-white p-3 shadow-lg z-50">
                      <div className="flex items-center justify-between border-b border-[#E6E2EE] pb-2">
                        <span className="text-sm font-semibold text-[#181424]">Notifications</span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="text-xs text-[#524C63] hover:text-[#181424]"
                        >
                          Close
                        </button>
                      </div>
                      <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="py-4 text-center text-xs text-[#524C63]">
                            No reminders triggered yet.
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => onMarkNotificationRead(n.id)}
                              className={`w-full rounded-lg border p-2.5 text-left text-xs transition-settle ${
                                n.read
                                  ? 'border-[#E6E2EE] bg-white text-[#524C63]'
                                  : 'border-[#4A1D6B]/30 bg-[#FAF8FD] text-[#181424]'
                              }`}
                            >
                              <div className="font-semibold">{n.title}</div>
                              <div className="mt-0.5">{n.message}</div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative hidden md:block">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((o) => !o);
                      setNotifOpen(false);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#4A1D6B] px-3.5 py-2 text-xs font-medium text-white transition-settle hover:bg-[#381453] whitespace-nowrap shrink-0"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>{translate(language, 'nav.profile')}</span>
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#E6E2EE] bg-white p-1.5 shadow-lg z-50">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onNavigate('profile');
                        }}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#181424] hover:bg-[#F3EEF9]"
                      >
                        My Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onNavigate('saved');
                        }}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#181424] hover:bg-[#F3EEF9]"
                      >
                        Saved &amp; Tracker
                      </button>
                      <div className="my-1 border-t border-[#E6E2EE]" />
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-[#B91C1C] hover:bg-[#FDF2F4]"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="rounded-lg bg-[#4A1D6B] px-4 py-2 text-xs font-medium text-white transition-settle hover:bg-[#381453] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#4A1D6B]"
              >
                {translate(language, 'nav.signIn')}
              </button>
            )}

            {/* Mobile secondary hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6E2EE] text-[#181424] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Secondary Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E6E2EE] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('resources');
                }}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#181424] hover:bg-[#F3EEF9]"
              >
                {translate(language, 'nav.resources')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('admin');
                }}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#181424] hover:bg-[#F3EEF9]"
              >
                <Shield className="h-4 w-4 text-[#4A1D6B]" />
                <span>{translate(language, 'nav.admin')}</span>
              </button>
              <div className="flex items-center justify-between px-3 py-2">
                <span className="text-sm text-[#524C63]">Language</span>
                <select
                  value={language}
                  onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                  className="rounded-lg border border-[#E6E2EE] bg-[#FAF9FC] px-2.5 py-1.5 text-xs font-medium text-[#181424]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.native}
                    </option>
                  ))}
                </select>
              </div>
              {user && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#B91C1C] hover:bg-[#FDF2F4]"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation (Home, Discover, Saved, Applications, Profile) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-[#E6E2EE] bg-white/95 backdrop-blur-xs md:hidden"
      >
        <button
          type="button"
          onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
            currentRoute === 'landing' || currentRoute === 'dashboard' ? 'text-[#4A1D6B]' : 'text-[#524C63]'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>{translate(language, 'nav.home')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('opportunities')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
            currentRoute === 'opportunities' || currentRoute === 'detail' ? 'text-[#4A1D6B]' : 'text-[#524C63]'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>Discover</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(user ? 'saved' : 'auth')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
            currentRoute === 'saved' ? 'text-[#4A1D6B]' : 'text-[#524C63]'
          }`}
        >
          <Bookmark className="h-4 w-4" />
          <span>{translate(language, 'nav.saved')}</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(user ? 'saved' : 'auth')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
            currentRoute === 'saved' ? 'text-[#4A1D6B]' : 'text-[#524C63]'
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          <span>Track</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate(user ? 'profile' : 'auth')}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
            currentRoute === 'profile' || currentRoute === 'auth' ? 'text-[#4A1D6B]' : 'text-[#524C63]'
          }`}
        >
          <User className="h-4 w-4" />
          <span>{translate(language, 'nav.profile')}</span>
        </button>
      </nav>
    </>
  );
}
