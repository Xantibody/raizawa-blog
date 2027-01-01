import type { FC, ReactNode } from "react";
import { SITE_TITLE } from "../lib/config";
// 書体は 4 つ。役割ごとに分けて、反復とコントラストを書体でも出す（docs/direction.md 第 4 節）
import "@fontsource/zen-antique-soft/400.css";
import "@fontsource/zen-old-mincho/400.css";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "@fontsource/0xproto/400.css";
import "@fontsource/ibm-plex-sans-jp/400.css";
import "../style.css";

const HamburgerIcon: FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    className="inline-block h-6 w-6 stroke-current"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M4 6h16M4 12h16M4 18h16"
    />
  </svg>
);

const DRAWER_ID = "nav-drawer";

const headerScrollScript = `{
  const h = document.getElementById('header-wrapper');
  if (h) {
    let s = false;
    addEventListener('scroll', () => {
      const n = scrollY > 0;
      if (n !== s) { s = n; s ? h.dataset.scrolled = '' : delete h.dataset.scrolled; }
    }, { passive: true });
  }
}`;

// The <html>, <head> and <body> around this come from void.config.ts and each page's head()
const Layout: FC<{ children: ReactNode }> = ({ children }) => (
  <>
    <div className="drawer drawer-end">
      <input id={DRAWER_ID} type="checkbox" className="drawer-toggle" />
      {/* 固定ヘッダーの高さ(h-16 = 4rem)を pt-16 で打ち消している。
          ボタンの大きさ(daisyUI)から決めた値なので φ スケールには乗せない */}
      <div className="drawer-content flex flex-col pt-16">
        <div
          id="header-wrapper"
          className="fixed top-0 left-0 right-0 z-40 transition-opacity duration-300"
        >
          {/* 中身を本文と同じ幅・同じ左端に置く（整列）。
              幅は style.css の .header-inner がページの Container に合わせる */}
          <div className="bg-base-100">
            <div className="header-inner mx-auto max-w-3xl px-phi-4 h-16 flex items-center justify-between">
              <a href="/" className="text-phi-lg font-heading hover:text-primary transition-colors">
                {SITE_TITLE}
              </a>
              <label
                htmlFor={DRAWER_ID}
                aria-label="open sidebar"
                className="btn btn-square btn-ghost"
              >
                <HamburgerIcon />
              </label>
            </div>
          </div>
        </div>
        {children}
      </div>
      <div className="drawer-side z-50">
        <label htmlFor={DRAWER_ID} aria-label="close sidebar" className="drawer-overlay" />
        <ul className="menu bg-base-200 min-h-full w-80 p-phi-4">
          <li>
            <a href="/">ホーム</a>
          </li>
          <li>
            <a href="/posts">ブログ</a>
          </li>
          <li>
            <a href="/category">カテゴリ</a>
          </li>
          <li>
            <a href="/tag">タグ</a>
          </li>
          <li>
            <a href="/search">検索</a>
          </li>
          {/* 同じ配色の別サイト。ブログの中のページではないので最後に置く */}
          <li>
            <a href="https://coffee.r-aizawa.com/">珈琲の記録</a>
          </li>
        </ul>
      </div>
    </div>
    <script dangerouslySetInnerHTML={{ __html: headerScrollScript }} />
  </>
);

export default Layout;
