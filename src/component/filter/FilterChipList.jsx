import { FilterChip } from "./FilterChip";

export const FilterChipList = ({ filters, onClearAll, showClearAll = true }) => (
    <div className="flex flex-wrap items-center gap-2">
        {filters.map((filter) => (
            <FilterChip key={filter.label} {...filter} />
        ))}
        {showClearAll && filters.length > 0 && (
            <button
                type="button"
                onClick={onClearAll}
                className="h-8 cursor-pointer rounded-full px-3 text-xs font-semibold text-primary underline-offset-4 transition-colors hover:underline"
            >
                Clear all
            </button>
        )}
    </div>
);
