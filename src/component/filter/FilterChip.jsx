import { X } from "lucide-react";

export const FilterChip = ({ label, onRemove }) => (
    <span className="inline-flex h-8 items-center gap-1 rounded-full border border-primary/30 bg-primary-subtle pr-1 pl-3 text-xs font-medium text-black">
        <span className="capitalize">{label}</span>
        <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${label}`}
            className="grid size-6 cursor-pointer place-items-center rounded-full text-black transition-colors hover:bg-primary hover:text-white"
        >
            <X className="size-3.5" aria-hidden="true" />
        </button>
    </span>
);
