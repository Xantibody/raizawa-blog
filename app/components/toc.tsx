import type { FC, ReactNode } from "react";
import type { TocItem } from "../lib/toc";

const MIN_TOC_ITEMS = 2;
const H2_LEVEL = 2;
const H3_LEVEL = 3;
const H3_INDENT = "pl-phi-4";
const H4_INDENT = "pl-phi-6";

const scrollspyScript = `{
  const tocLinks = document.querySelectorAll('.toc-link');
  const headings = document.querySelectorAll('article h2[id], article h3[id], article h4[id]');
  if (tocLinks.length === 0 || headings.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        tocLinks.forEach(link => link.classList.remove('active'));
        const activeLink = document.querySelector('.toc-link[href="#' + entry.target.id + '"]');
        if (activeLink) activeLink.classList.add('active');
      }
    }
  }, { rootMargin: (window.matchMedia('(min-width: 1024px)').matches ? '0px' : '-5rem') + ' 0px -80% 0px' });

  headings.forEach(h => observer.observe(h));
}`;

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
        <div className="drawer-content">
          <MobileToc items={items} />
          {children}
        </div>
        <div className="drawer-side z-30">
          <label
            htmlFor={TOC_DRAWER_ID}
            aria-label="close table of contents"
            className="drawer-overlay"
          />
          <div className="bg-base-200 min-h-full w-60 p-phi-4">
            <h2 className="font-bold mb-phi-3 text-sm">目次</h2>
            <TocList items={items} />
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: scrollspyScript }} />
    </>
  );
};

export { shouldShowToc, TocLayout };
