import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Inter, Noto_Sans_Ethiopic, Poppins } from "next/font/google";
import ThemeProvider from "@/components/ThemeProvider";
import ScrollProgressWave from "@/components/ScrollProgressWave";
import SoundwaveBackdrop from "@/components/SoundwaveBackdrop";
import Nav from "@/components/Nav";
import { YOUTUBE_CHANNEL_URL } from "@/lib/data";
import "./globals.css";

const CursorGlow = dynamic(() => import("@/components/CursorGlow").then((m) => m.CursorGlow), { ssr: false });

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-poppins",
});
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
const et = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], display: "swap", variable: "--font-et" });

export const metadata: Metadata = {
  metadataBase: new URL("https://dashenwave.com"),
  title: { default: "Dashen Wave: Music, videos and Ethiopian sounds", template: "%s | Dashen Wave" },
  description: "Stream original music, long mixes and traditional Ethiopian and African sounds.",
  icons: { icon: "/logo.png" },
  openGraph: {
    title: "Dashen Wave",
    description: "Original music and cultural sounds, streaming free.",
    url: "https://dashenwave.com",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${poppins.variable} ${inter.variable} ${et.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="light"){document.documentElement.classList.add("light");document.documentElement.classList.remove("dark");}}catch(e){}`,
          }}
        />
      </head>
      <body className="relative min-h-screen overflow-x-hidden antialiased transition-colors duration-300">
        {/* Ambient Dashen aurora & subtle grid backdrop */}
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="aurora-base absolute inset-0 transition-colors duration-500" />
          <div className="anim-aurora-a absolute -left-1/4 top-[-10%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(circle,rgb(14_124_134_/_0.42),transparent_65%)] blur-3xl" />
          <div className="anim-aurora-b absolute -right-1/4 top-[10%] h-[65vh] w-[65vw] rounded-full bg-[radial-gradient(circle,rgb(232_163_23_/_0.22),transparent_65%)] blur-3xl" />
          <div className="anim-aurora-a absolute bottom-[-20%] left-1/4 h-[60vh] w-[60vw] rounded-full bg-[radial-gradient(circle,rgb(60_90_200_/_0.24),transparent_65%)] blur-3xl" />
          <div className="grid-lines absolute inset-0 opacity-75" />
          <span className="anim-float absolute left-[8%] top-[22%] h-2.5 w-2.5 rounded-full bg-[#35c6d1] shadow-[0_0_30px_10px_rgb(53_198_209_/_0.4)]" />
          <span className="anim-float-slow absolute right-[12%] top-[30%] h-3.5 w-3.5 rounded-full bg-[#f5b83d] shadow-[0_0_36px_12px_rgb(245_184_61_/_0.35)]" style={{ animationDelay: "-3s" }} />
          <span className="anim-float absolute bottom-[22%] left-[18%] h-2 w-2 rounded-full bg-[#7fe3ea] shadow-[0_0_24px_8px_rgb(127_227_234_/_0.35)]" style={{ animationDelay: "-5s" }} />
        </div>
        <CursorGlow />

        <ThemeProvider>
          <SoundwaveBackdrop />
          <ScrollProgressWave />
          <header className="pointer-events-none sticky top-3 z-40 mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10 2xl:px-12">
            <Nav />
          </header>
          <main className="mx-auto min-h-[75vh] w-full max-w-[1600px] px-4 pb-32 sm:px-6 lg:px-10 2xl:px-12">{children}</main>
          <footer className="keep-dark border-t border-white/10 bg-[#060f1f]/95 py-12 text-sm text-dim backdrop-blur">
            <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center gap-6 px-4 text-center sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-10 2xl:px-12">
              <Link href="/" className="flex flex-col items-center gap-2 md:items-start">
                <img
                  src="/logo.png"
                  alt="Dashen Wave — Stream, Enjoy, Inspire"
                  className="h-24 w-auto object-contain sm:h-28 md:h-32"
                />
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-5 md:justify-end">
                <Link href="/category/music-videos" className="hover:text-mist transition-colors">Music Videos</Link>
                <Link href="/category/ethiopian-traditional" className="hover:text-mist transition-colors">Cultural</Link>
                <Link href="/category/lyric-videos" className="hover:text-mist transition-colors">Lyric Videos</Link>
                <Link href="/category/visualizers" className="hover:text-mist transition-colors">Visualizers</Link>
                <Link href="/category/animation" className="hover:text-mist transition-colors">Animation</Link>
                <Link href="/videos" className="hover:text-mist transition-colors">All Videos</Link>
                <Link href="/premium" className="hover:text-gold transition-colors">Premium</Link>
                <Link href="/contact" className="hover:text-gold transition-colors">Contact Us</Link>
                <a
                  href={YOUTUBE_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-red-400 transition-colors hover:text-red-300"
                >
                  <span aria-hidden="true">▶</span>
                  <span>YouTube</span>
                </a>
                <Link href="/rights" className="underline hover:text-mist transition-colors">Copyright &amp; takedown</Link>
                <a href="mailto:dashenwave@gmail.com" className="text-gold hover:underline">dashenwave@gmail.com</a>
              </div>
            </div>
            <div className="mx-auto mt-8 w-full max-w-[1600px] border-t border-white/10 px-4 pt-6 text-center text-xs text-dim sm:px-6 lg:px-10 2xl:px-12">
              © 2026 Dashen Wave All rights reserved.
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
