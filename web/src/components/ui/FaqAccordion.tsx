import React, { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqAccordionProps {
  items: FaqItem[];
  title?: string;
}

/**
 * Question and answer list.
 *
 * Each calculator repeated this markup; the buttons here expose
 * aria-expanded and aria-controls so the state is announced.
 */
export const FaqAccordion: React.FC<FaqAccordionProps> = ({
  items,
  title = "Frequently asked questions",
}) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const baseId = useId();

  useEffect(() => {
    if (items.length === 0) return;
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-faq-jsonld", baseId);
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [items, baseId]);

  return (
    <div className="space-y-4 rounded-card border border-border bg-card p-5 shadow-sm sm:p-6">
      <h3 className="text-base font-bold text-body">{title}</h3>

      <ul className="divide-y divide-border">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `${baseId}-panel-${idx}`;

          return (
            <li key={item.q} className="py-3">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-body transition-colors hover:text-primary dark:hover:text-indigo-400"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <p id={panelId} className="mt-2.5 pr-8 text-sm leading-relaxed text-muted">
                  {item.a}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
