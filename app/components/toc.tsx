import type { FC, ReactNode } from "react";
import type { TocItem } from "../lib/toc";
import { scrollspyScript } from "./toc-scrollspy";

const MIN_TOC_ITEMS = 2;
const H2_LEVEL = 2;
const H3_LEVEL = 3;
const H3_INDENT = "pl-phi-4";
const H4_INDENT = "pl-phi-6";

const shouldShowToc = (items: TocItem[]): boolean => items.length >= MIN_TOC_ITEMS;

const indentClass = (level: number): string => {
  if (level === H3_LEVEL) {
    return H3_INDENT;
  }
  if (level > H3_LEVEL) {
    return H4_INDENT;
  }
  return "";
};

const TocList: FC<{ items: TocItem[] }> = ({ items }) => (
  <nav>
    <ul className="menu menu-sm">
      {items
        .filter((item) => item.level >= H2_LEVEL)
        .map((item) => (
          <li className={indentClass(item.level)} key={item.id}>
            <a href={`#${item.id}`} className="toc-link">
              {item.text}
            </a>
          </li>
        ))}
    </ul>
  </nav>
);

// 目次は補助動線。本文より弱く見せたいので影ではなく罫線で囲む。
const MobileToc: FC<{ items: TocItem[] }> = ({ items }) => (
  <details className="collapse collapse-arrow bg-base-100 border border-base-300 rounded-lg mb-phi-5 lg:hidden">
    <summary className="collapse-title font-bold">目次</summary>
    <div className="collapse-content">
      <TocList items={items} />
    </div>
  </details>
);

const TOC_DRAWER_ID = "toc-drawer";

const TocLayout: FC<{ items: TocItem[]; children: ReactNode }> = ({ items, children }) => {
  if (!shouldShowToc(items)) {
    return <>{children}</>;
  }
  return (
    <>
      <div className="drawer drawer-end lg:drawer-open">
        <input id={TOC_DRAWER_ID} type="checkbox" className="drawer-toggle" />
        {/* 目次の線と本文の間をあける。詰めるとリンクカードの枠が目次の線とくっつく（近接） */}
        <div className="drawer-content lg:pr-phi-5">
          <MobileToc items={items} />
          {children}
        </div>
        <div className="drawer-side z-30">
          <label
            htmlFor={TOC_DRAWER_ID}
            aria-label="close table of contents"
            className="drawer-overlay"
          />
          {/* 面を重ねず、本文との境目は線 1 本にする。lg 未満ではドロワーとして本文の上に
              重なるので、そのときだけ地の色で塗る */}
          <div className="bg-base-100 lg:bg-transparent border-l border-base-300 min-h-full w-60 p-phi-4">
            <h2 className="font-bold mb-phi-3 text-phi-xs">目次</h2>
            <TocList items={items} />
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: scrollspyScript }} />
    </>
  );
};

export { shouldShowToc, TocLayout };
