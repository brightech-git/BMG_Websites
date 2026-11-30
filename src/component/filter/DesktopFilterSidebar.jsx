import { useState } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Desktop filters: a sticky sidebar of collapsible sections, with
 * "Clear all" in the heading. Sections that already have a selection
 * start open so shoppers can see what is applied.
 */
export function DesktopFilterSidebar({
    loading,
    allFilterSections,
    getSectionLabel,
    getSectionSelectionCount,
    renderFilterContent,
    getActiveFilterCount,
    clearAll,
}) {
    // Shopper's own open/closed choices; untouched sections follow their selection.
    const [overrides, setOverrides] = useState({});
    const activeCount = getActiveFilterCount();

    const isSectionOpen = (key) => overrides[key] ?? getSectionSelectionCount(key) > 0;
    const toggle = (key) => setOverrides((prev) => ({ ...prev, [key]: !isSectionOpen(key) }));

    return (
        <aside
            aria-label="Product filters"
            className="thin-scrollbar sticky top-4 max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-card border border-black/[0.06] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
        >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-black/[0.06] bg-white px-3 py-2">
                <h2 className="m-0 flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-black uppercase">
                    <SlidersHorizontal className="size-3 text-primary" strokeWidth={1.75} aria-hidden="true" />
                    Filters
                    {activeCount > 0 && (
                        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[0.6875rem] font-semibold tracking-normal text-white">
                            {activeCount}
                        </span>
                    )}
                </h2>
                <button
                    type="button"
                    onClick={clearAll}
                    disabled={activeCount === 0}
                    className="cursor-pointer rounded-md px-1.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary-subtle disabled:cursor-default disabled:text-black/30 disabled:hover:bg-transparent"
                >
                    Clear all
                </button>
            </div>

            {loading && allFilterSections.length === 0 ? (
                <div className="space-y-4 px-5 py-5" aria-label="Loading filters">
                    {[70, 50, 60, 45, 65].map((w) => (
                        <div key={w} className="h-4 rounded-full bg-primary-subtle motion-safe:animate-pulse" style={{ width: `${w}%` }} />
                    ))}
                </div>
            ) : (
                <ul className="m-0 list-none p-0">
                    {allFilterSections.map((key) => {
                        const isOpen = isSectionOpen(key);
                        const count = getSectionSelectionCount(key);
                        const panelId = `filter-panel-${String(key).replace(/\W+/g, "-")}`;
                        return (
                            <li key={key} className="border-b border-black/[0.06] last:border-b-0">
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    aria-controls={panelId}
                                    onClick={() => toggle(key)}
                                    className="flex w-full cursor-pointer items-center gap-2 bg-transparent px-3 py-3 text-left text-xs font-medium text-black transition-colors hover:bg-primary-subtle/50"
                                >
                                    <span className="flex-1 capitalize">{getSectionLabel(key)}</span>
                                    {count > 0 && (
                                        <span className="rounded-full bg-primary-subtle px-2 py-0.5 text-[0.6875rem] font-semibold text-black">
                                            {count}
                                        </span>
                                    )}
                                    <ChevronDown
                                        className={cn("size-3 text-black transition-transform duration-200", isOpen && "rotate-180")}
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                </button>
                                {isOpen && (
                                    <div id={panelId} className="px-2 pb-2">
                                        {renderFilterContent(key)}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </aside>
    );
}
