import pageMotionScript from "virtual:page-motion";
import type { FC, ReactNode } from "react";
import { BookOpen, Coffee, Menu, Search, Shapes, Tag } from "lucide-react";
import { Marked } from "../components/marked";
import { COFFEE_URL, SITE_TITLE } from "../lib/config";
// 書体は 4 つ。役割ごとに分けて、反復とコントラストを書体でも出す（docs/direction.md 第 4 節）
import "@fontsource/zen-antique-soft/400.css";
import "@fontsource/zen-old-mincho/400.css";
import "@fontsource/zen-kaku-gothic-new/400.css";
import "@fontsource/0xproto/400.css";
import "@fontsource/ibm-plex-sans-jp/400.css";
import "../style.css";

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

const MENU = [
  { Mark: BookOpen, href: "/posts", label: "記事" },
  { Mark: Shapes, href: "/category", label: "カテゴリ" },
  { Mark: Tag, href: "/tag", label: "タグ" },
  { Mark: Search, href: "/search", label: "検索" },
];

// The <html>, <head> and <body> around this come from void.config.ts and each page's head()
const Layout: FC<{ children: ReactNode }> = ({ children }) => (
  <>
    {/* ページの間の動き。描く前に読まれるように、いちばん上に置く */}
    <script dangerouslySetInnerHTML={{ __html: pageMotionScript }} />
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
              {/* トップでは隠す。本文に大きく出す名前と 2 つ並ぶのを避ける（style.css の data-home） */}
              <a
                href="/"
                className="site-name text-phi-lg font-heading hover:text-primary transition-colors"
              >
                {SITE_TITLE}
              </a>
              {/* ボタンの内側の余白(12px)を打ち消して、線の右端を本文の右端にそろえる（整列） */}
              <label
                htmlFor={DRAWER_ID}
                aria-label="open sidebar"
                className="btn btn-square btn-ghost -mr-3"
              >
                <Menu className="mark text-phi-xl" />
              </label>
            </div>
          </div>
        </div>
        {children}
      </div>
      <div className="drawer-side z-50">
        <label htmlFor={DRAWER_ID} aria-label="close sidebar" className="drawer-overlay" />
        <ul className="menu bg-base-200 min-h-full w-80 p-phi-4">
          {MENU.map(({ Mark, href, label }) => (
            <li key={href}>
              <a href={href} className="text-phi-base">
                <Marked mark={<Mark className="mark text-phi-lg" />}>{label}</Marked>
              </a>
            </li>
          ))}
          {/* 同じ配色の別サイト。ブログの中のページではないので、間をあけて最後に置く（近接） */}
          <li className="mt-phi-5">
            <a href={COFFEE_URL} className="text-phi-base">
              <Marked mark={<Coffee className="mark text-phi-lg" />}>珈琲の記録</Marked>
            </a>
          </li>
        </ul>
      </div>
    </div>
    <script dangerouslySetInnerHTML={{ __html: headerScrollScript }} />
  </>
);

export default Layout;
