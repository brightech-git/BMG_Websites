import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessageCircleQuestion, Phone, Search, X } from "lucide-react";
import { Accordion, PremiumIcon } from "@/components/ui";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const card = "rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]";
const LANGUAGE_LABELS = { en: "English", ta: "தமிழ்" };

const slug = (title) => title.toLowerCase().replace(/[^a-z0-9஀-௿]+/g, "-");
const hasAnswer = (item) => (Array.isArray(item.answer) ? item.answer.some(Boolean) : Boolean(String(item.answer ?? "").trim()));
const answerText = (item) => (Array.isArray(item.answer) ? item.answer.join(" ") : String(item.answer ?? ""));

function Answer({ answer }) {
  if (Array.isArray(answer)) {
    return (
      <ul className="m-0 grid list-none gap-1.5 p-0">
        {answer.filter(Boolean).map((line) => (
          <li key={line} className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className="m-0 whitespace-pre-line">{answer}</p>;
}

const FAQ = ({ languages, content }) => {
  const [language, setLanguage] = useState(languages[0]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  // Questions with no answer yet (e.g. store timings) are left out.
  const sections = useMemo(
    () =>
      (content[language] || [])
        .map((section) => ({ ...section, key: slug(section.title), items: section.items.filter(hasAnswer) }))
        .filter((section) => section.items.length > 0),
    [content, language]
  );

  const total = sections.reduce((sum, section) => sum + section.items.length, 0);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return sections
      .filter((section) => category === "all" || section.key === category)
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) => !needle || item.question.toLowerCase().includes(needle) || answerText(item).toLowerCase().includes(needle)
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, [sections, category, query]);

  const shown = visible.reduce((sum, section) => sum + section.items.length, 0);

  function changeLanguage(next) {
    setLanguage(next);
    setCategory("all");
  }

  return (
    <div className="bg-primary-subtle/40 px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto flex max-w-4xl flex-col gap-8">
        <header className="text-center">
          <PremiumIcon icon={MessageCircleQuestion} size="lg" className="mx-auto" />
          <h1 className="m-0 mt-4 text-2xl font-semibold text-black sm:text-3xl">Frequently asked questions</h1>
          <p className="m-0 mt-2 text-sm font-normal text-black sm:text-base">
            Quick answers about our silver, delivery, payments and returns.
          </p>
        </header>

        <div className={cn(card, "space-y-4 p-4 sm:p-5")}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search questions</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-black/45" strokeWidth={1.75} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search questions"
                className="h-10 w-full rounded-full border border-black/10 bg-white pr-10 pl-10 text-sm font-normal text-black shadow-[inset_0_1px_2px_rgb(0_0_0/0.04)] outline-none placeholder:text-black/40 focus:border-primary focus:ring-3 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-black hover:bg-primary-subtle"
                >
                  <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </label>

            {languages.length > 1 && (
              <div role="group" aria-label="Language" className="inline-flex shrink-0 self-start rounded-full bg-black/[0.05] p-1 sm:self-auto">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    aria-pressed={language === lang}
                    onClick={() => changeLanguage(lang)}
                    className={cn(
                      "h-8 cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-all duration-200",
                      language === lang ? "bg-white text-black shadow-[0_1px_3px_rgb(0_0_0/0.12)]" : "bg-transparent text-black/60 hover:text-black"
                    )}
                  >
                    {LANGUAGE_LABELS[lang] ?? lang.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="thin-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by topic">
            {[{ key: "all", title: "All topics", items: { length: total } }, ...sections].map(({ key, title, items }) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(key)}
                  className={cn(
                    "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-all duration-200",
                    active
                      ? "bg-[linear-gradient(145deg,color-mix(in_srgb,var(--color-primary)_75%,white),var(--color-primary))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_6px_14px_-8px_var(--color-primary)]"
                      : "bg-white text-black ring-1 ring-black/10 hover:ring-primary"
                  )}
                >
                  <span className="capitalize">{title.toLowerCase()}</span>
                  <span className={cn("rounded-full px-1.5 text-[0.625rem]", active ? "bg-white/25" : "bg-primary-subtle")}>{items.length}</span>
                </button>
              );
            })}
          </div>
          {query.trim() && (
            <p className="m-0 text-xs font-normal text-black" aria-live="polite">
              {shown} {shown === 1 ? "result" : "results"} for “{query.trim()}”
            </p>
          )}
        </div>

        {visible.length > 0 ? (
          <div className="space-y-6">
            {visible.map((section) => (
              <section key={`${language}-${section.key}`} aria-labelledby={`faq-${section.key}`}>
                <h2 id={`faq-${section.key}`} className="m-0 mb-2.5 px-1 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
                  {section.title}
                </h2>
                <Accordion
                  className={cn(card, "divide-black/[0.06] border px-5")}
                  items={section.items.map((item, index) => ({
                    value: `${section.key}-${index}`,
                    title: item.question,
                    content: <Answer answer={item.answer} />,
                  }))}
                />
              </section>
            ))}
          </div>
        ) : (
          <div className={cn(card, "px-6 py-10 text-center")}>
            <p className="m-0 text-sm font-semibold text-black">No questions match</p>
            <p className="m-0 mt-1 text-xs font-normal text-black">Try another word or pick a different topic.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className={cn(buttonVariants({ variant: "outline", size: "sm", glass: true }), "mt-4")}
            >
              Clear search
            </button>
          </div>
        )}

        <section className="relative overflow-hidden rounded-card bg-[linear-gradient(135deg,#111_0%,#1d1d1d_55%,color-mix(in_srgb,var(--color-primary)_55%,#111)_130%)] px-6 py-8 sm:px-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-10 size-72 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-primary)_35%,transparent),transparent_70%)]"
          />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="m-0 text-base font-semibold text-white">Still have a question?</h2>
              <p className="m-0 mt-1 text-sm font-normal text-white">Our team replies on phone and WhatsApp.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="tel:7094670946" className={cn(buttonVariants({ variant: "glass", glass: true }), "text-white no-underline")}>
                <Phone aria-hidden="true" />
                70946 70946
              </a>
              <Link to="/contact" className={cn(buttonVariants({ glass: true }), "no-underline")}>
                Contact us
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default FAQ;
