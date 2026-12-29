import React, { useEffect, useState } from 'react';

export interface TocItem {
  id: string;
  label: string;
}

interface OnThisPageTocProps {
  heading: string;
  items: TocItem[];
  footer?: React.ReactNode;
}

export const OnThisPageToc: React.FC<OnThisPageTocProps> = ({
  heading,
  items,
  footer,
}) => {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');

  useEffect(() => {
    setActiveId(items[0]?.id ?? '');
    if (items.length === 0) return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      setActiveId(id);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <aside
      aria-label="本頁目錄"
      className="sticky top-24 hidden h-fit max-h-[calc(100vh-7rem)] w-52 shrink-0 overflow-y-auto pl-6 xl:block"
    >
      <div className="text-[11px] font-medium tracking-wide text-m3-muted">
        On this page
      </div>
      <div className="mt-1.5 text-sm font-semibold text-m3-on-surface">
        {heading}
      </div>

      <ul className="mt-3 space-y-1">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <button
                onClick={() => scrollTo(item.id)}
                className={`block w-full rounded-full px-3.5 py-1.5 text-left text-[13px] leading-snug transition ${
                  isActive
                    ? 'border border-m3-outline bg-m3-surface font-medium text-m3-on-surface'
                    : 'border border-transparent text-m3-on-surface-variant hover:bg-m3-surface-low hover:text-m3-on-surface'
                }`}
              >
                <span className="line-clamp-2">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {footer && (
        <div className="mt-4 border-t border-m3-outline-variant/60 pt-4">
          {footer}
        </div>
      )}
    </aside>
  );
};
