"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { categories } from "@/lib/data";
import { useFavs } from "./Favs";
import { useTheme } from "./ThemeProvider";

export default function Nav() {
  const { theme, toggleTheme } = useTheme();
  const { ids: favIds, hydrated: favHydrated } = useFavs();
  const favCount = favHydrated ? favIds.length : 0;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLight = theme === "light";
  const isAdmin = pathname.startsWith("/admin");
  const isAdminConsole = pathname === "/admin";

  // Every category link maps 1-to-1 to the Admin Panel's Video.category values.
  const links = [
    { href: "/home", label: "Home" },
    ...categories.map((c) => ({
      href: `/category/${c.slug}`,
      label: c.slug === "ethiopian-traditional" ? "Cultural" : c.name,
    })),
    { href: "/videos", label: "All Videos" },
    { href: "/favorites", label: "Favorites" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const navSurface = isLight
    ? scrolled
      ? "border-[#0b2545]/15 bg-[#f7f4ed]/60 backdrop-blur-xl shadow-[0_18px_44px_-14px_rgba(11,37,69,0.22),inset_0_1px_0_rgba(255,255,255,0.75)]"
      : "border-[#0b2545]/12 bg-[#f7f4ed]/35 backdrop-blur-md shadow-[0_12px_34px_-14px_rgba(11,37,69,0.16),inset_0_1px_0_rgba(255,255,255,0.6)]"
    : scrolled
    ? "keep-dark border-white/15 bg-ink/25 backdrop-blur-xl shadow-[0_18px_48px_-14px_rgba(0,0,0,0.55),0_0_28px_-12px_rgba(53,198,209,0.28)]"
    : "keep-dark border-white/10 bg-transparent backdrop-blur-md shadow-[0_8px_28px_rgba(0,0,0,0.2)]";

  const dockSurface = isLight
    ? "border-[#0b2545]/10 bg-[#0b2545]/[0.05] shadow-[inset_0_1px_3px_rgba(11,37,69,0.08)]"
    : "border-white/15 bg-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]";

  return (
    <nav
      aria-label="Primary"
      className={`pointer-events-auto gradient-border relative rounded-3xl border transition-all duration-500 ${navSurface}`}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-7">
        {/* Logo (framed in a sleek deep-navy crest during Light Mode so white/gold logo pops) */}
        <Link
          href={isAdmin ? "/admin" : "/"}
          className={`group flex shrink-0 items-center transition-all duration-300 ${
            isLight
              ? "rounded-2xl bg-gradient-to-r from-[#071529] via-[#0b2545] to-[#0e3950] px-3 py-1 shadow-[0_10px_24px_-8px_rgba(6,15,31,0.5)] ring-1 ring-[#f5b83d]/35 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-8px_rgba(14,124,134,0.45)]"
              : ""
          }`}
        >
          <img
            src={isAdmin ? "/admin-logo.png" : "/logo.png"}
            alt={isAdmin ? "Dashen Wave Admin Panel" : "Dashen Wave — Stream, Enjoy, Inspire"}
            style={isLight ? { filter: "none" } : undefined}
            className={`w-auto object-contain transition-all duration-300 group-hover:scale-[1.04] ${
              isLight ? "" : "group-hover:drop-shadow-[0_0_14px_rgba(245,184,61,0.35)]"
            } ${
              isAdmin
                ? "h-20 sm:h-24 md:h-28"
                : "h-14 sm:h-16 md:h-[72px]"
            }`}
          />
        </Link>

        {/* Desktop Segmented Pill Menu Dock */}
        <div
          className={`hidden items-center gap-1 rounded-full border p-1.5 backdrop-blur-xl transition-colors duration-300 lg:flex ${dockSurface}`}
        >
          {links.map((l) => {
            const active = pathname === l.href;
            const linkCls = isLight
              ? active
                ? "bg-gradient-to-r from-[#0b2545] to-[#0e5a68] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(11,37,69,0.5)]"
                : "text-[#0b2545]/80 hover:-translate-y-0.5 hover:bg-white/85 hover:text-[#0b2545] hover:shadow-sm"
              : active
              ? "bg-gradient-to-r from-gold/25 via-wave/20 to-gold/20 font-semibold text-mist ring-1 ring-gold/45 shadow-[0_0_18px_rgba(245,184,61,0.28)]"
              : "text-mist/75 hover:-translate-y-0.5 hover:bg-white/10 hover:text-mist";

            return (
              <Link
                key={l.href}
                href={l.href}
                className={`group relative overflow-hidden rounded-full px-2.5 py-1.5 text-xs transition-all duration-300 xl:px-3.5 xl:text-sm ${linkCls}`}
              >
                <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#f5b83d] shadow-[0_0_8px_#f5b83d] animate-pulse"
                    />
                  )}
                  {l.label}
                  {l.href === "/favorites" && favCount > 0 && (
                    <span className="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#f5b83d] px-1 text-[10px] font-bold text-[#060f1f] tabular-nums">
                      {favCount}
                    </span>
                  )}
                </span>
                {!active && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 bottom-0.5 h-[2px] origin-center scale-x-0 rounded-full bg-gradient-to-r transition-transform duration-300 group-hover:scale-x-100 ${
                      isLight ? "from-[#c4800a] to-[#0e7c86]" : "from-gold to-wave"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            href="/premium"
            className={`hidden items-center gap-1 rounded-full px-3.5 py-1.5 text-xs transition-all duration-300 hover:-translate-y-0.5 sm:inline-flex ${
              isLight
                ? "bg-gradient-to-r from-[#f5b83d] to-[#e8a317] font-bold text-[#060f1f] shadow-[0_6px_18px_-4px_rgba(232,163,23,0.5)] hover:shadow-[0_10px_24px_-4px_rgba(232,163,23,0.65)]"
                : "border border-gold/40 bg-gradient-to-r from-gold/20 to-wave/20 font-semibold text-gold backdrop-blur-md hover:border-gold hover:shadow-[0_0_22px_rgba(245,184,61,0.4)]"
            }`}
          >
            <span aria-hidden="true">✦</span>
            <span>Premium</span>
          </Link>

          {isAdminConsole ? (
            <>
              <Link
                href="/admin?tab=security"
                title="Change password & security"
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
                  isLight
                    ? "border-[#0b2545]/15 bg-[#0b2545]/[0.07] text-[#0b2545] hover:bg-[#0b2545] hover:text-white"
                    : "border-wave/50 bg-wave/15 text-mist backdrop-blur-md hover:border-gold hover:text-gold"
                }`}
              >
                <span aria-hidden="true">🔐</span>
                <span className="hidden sm:inline">Security</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/admin/login" })}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 ${
                  isLight
                    ? "border-red-600/30 bg-red-600/10 text-red-700 hover:bg-red-600 hover:text-white"
                    : "border-red-500/40 bg-red-500/15 text-red-200 backdrop-blur-md hover:bg-red-500/25"
                }`}
              >
                <span className="hidden sm:inline">Sign Out</span>
                <span aria-hidden="true" className="sm:hidden">↪</span>
              </button>
            </>
          ) : (
            <Link
              href="/admin"
              title="Admin login"
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300 hover:-translate-y-0.5 ${
                isLight
                  ? isAdmin
                    ? "border-[#0b2545] bg-[#0b2545] text-white shadow-sm"
                    : "border-[#0b2545]/15 bg-[#0b2545]/[0.07] text-[#0b2545] hover:bg-[#0b2545] hover:text-white"
                  : isAdmin
                  ? "border-wave/60 bg-wave/20 text-mist backdrop-blur-md shadow-[0_0_18px_rgba(53,198,209,0.3)]"
                  : "border-white/15 bg-white/[0.06] text-mist/80 backdrop-blur-md hover:border-wave/60 hover:bg-wave/10 hover:text-mist"
              }`}
            >
              <span aria-hidden="true">🔒</span>
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
            title={isLight ? "Dark mode" : "Light mode"}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm transition-all duration-300 hover:-translate-y-0.5 hover:rotate-12 ${
              isLight
                ? "bg-[#0b2545] text-[#f5b83d] shadow-[0_6px_16px_-4px_rgba(11,37,69,0.45)] hover:shadow-[0_10px_22px_-4px_rgba(11,37,69,0.6)]"
                : "border border-white/15 bg-white/[0.06] text-mist backdrop-blur-md hover:border-gold/60 hover:bg-white/15 hover:shadow-[0_0_16px_rgba(245,184,61,0.3)]"
            }`}
          >
            <span aria-hidden="true">{isLight ? "☾" : "☀"}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm transition-all duration-300 lg:hidden ${
              isLight
                ? "border-[#0b2545]/15 bg-[#0b2545]/[0.07] text-[#0b2545] hover:bg-[#0b2545]/15"
                : "border-white/20 bg-white/[0.06] text-mist backdrop-blur-md hover:border-gold/60 hover:bg-white/15"
            }`}
          >
            <span className="flex flex-col gap-[4px]" aria-hidden="true">
              <span
                className={`block h-[2px] w-4 rounded-full bg-current transition-all duration-300 ${
                  mobileOpen ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[2px] w-4 rounded-full bg-current transition-all duration-300 ${
                  mobileOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-[2px] w-4 rounded-full bg-current transition-all duration-300 ${
                  mobileOpen ? "-translate-y-[6px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Animated Mobile Dropdown Panel */}
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-out lg:hidden ${
          mobileOpen
            ? isLight
              ? "grid-rows-[1fr] border-t border-[#0b2545]/10 opacity-100"
              : "grid-rows-[1fr] border-t border-white/10 opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <div className="flex flex-col gap-1.5 px-4 py-3">
            {links.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm transition-all duration-200 ${
                    isLight
                      ? active
                        ? "bg-gradient-to-r from-[#0b2545] to-[#0e5a68] font-semibold text-white shadow-sm"
                        : "text-[#0b2545]/85 hover:bg-[#0b2545]/[0.07] hover:text-[#0b2545]"
                      : active
                      ? "bg-gradient-to-r from-gold/25 via-wave/20 to-gold/10 font-semibold text-mist ring-1 ring-gold/40"
                      : "text-mist/80 hover:bg-white/10 hover:text-mist"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-[#f5b83d] animate-pulse" />}
                    {l.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`text-xs ${isLight && !active ? "text-[#4c5963]" : "opacity-70"}`}
                  >
                    →
                  </span>
                </Link>
              );
            })}

            {isAdminConsole && (
              <>
                <Link
                  href="/admin?tab=security"
                  className={`mt-1 inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isLight
                      ? "border-[#0b2545]/15 bg-[#0b2545]/[0.07] text-[#0b2545] hover:bg-[#0b2545] hover:text-white"
                      : "border-wave/50 bg-wave/15 text-mist hover:border-gold hover:text-gold"
                  }`}
                >
                  <span aria-hidden="true">🔐</span>
                  <span>Security</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/admin/login" })}
                  className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    isLight
                      ? "border-red-600/30 bg-red-600/10 text-red-700 hover:bg-red-600 hover:text-white"
                      : "border-red-500/40 bg-red-500/15 text-red-200 hover:bg-red-500/25"
                  }`}
                >
                  <span>Sign Out</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className={`mt-1 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all sm:hidden ${
                isLight
                  ? "bg-[#0b2545] text-[#f5b83d]"
                  : "border border-white/15 bg-white/[0.06] text-mist hover:border-gold/60 hover:bg-white/10"
              }`}
            >
              <span aria-hidden="true">{isLight ? "☾" : "☀"}</span>
              <span>{isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}</span>
            </button>

            <Link
              href="/premium"
              className={`mt-1 inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all sm:hidden ${
                isLight
                  ? "bg-gradient-to-r from-[#f5b83d] to-[#e8a317] text-[#060f1f]"
                  : "border border-gold/40 bg-gradient-to-r from-gold/20 to-wave/20 font-semibold text-gold hover:border-gold"
              }`}
            >
              <span aria-hidden="true">✦</span>
              <span>Premium</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
