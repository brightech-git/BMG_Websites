import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { useFilteredProducts } from "../../hooks/product/useFilterProducts";
import { useNotification } from "../../../../context/notification/NotificationContext";
import { formatNumber } from "../../../../utils/index.js";
import ProductCard from "../productCard/ProductCard";
import ProductFilterBar from "./ProductFilterBar";
import { Button } from "@/components/ui";

const PAGE_SIZE = 20;
const gridClass = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4";

function LoadingGrid() {
    return (
        <div className={gridClass} aria-label="Loading products">
            {Array.from({ length: 8 }, (_, index) => (
                <div
                    key={index}
                    aria-hidden="true"
                    className="overflow-hidden rounded-card border border-black/[0.06] bg-white motion-safe:animate-pulse"
                >
                    <div className="aspect-square bg-primary-subtle" />
                    <div className="space-y-3 p-3">
                        <div className="h-4 w-3/4 rounded-full bg-primary-subtle" />
                        <div className="h-4 w-1/2 rounded-full bg-primary-subtle/60" />
                        <div className="h-9 rounded-control bg-primary-subtle/60" />
                    </div>
                </div>
            ))}
        </div>
    );
}

function ResultsMessage({ onRetry }) {
    const Icon = onRetry ? AlertCircle : Search;
    return (
        <div className="rounded-card border border-black/[0.06] bg-white px-4 py-14 text-center">
            <span className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-primary-subtle text-primary">
                <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <h2 className="m-0 text-lg font-semibold text-black">
                {onRetry ? "Couldn’t load products" : "No products found"}
            </h2>
            <p className="m-0 mt-1 text-sm font-light text-black">
                {onRetry ? "Please check your connection and try again." : "Try removing a filter or searching for something else."}
            </p>
            {onRetry && (
                <Button className="mt-5" onClick={onRetry}>Try again</Button>
            )}
        </div>
    );
}

export default function Content({ ItemName }) {
    const [searchParams] = useSearchParams();
    const queryFilters = useMemo(
        () => Object.fromEntries(searchParams),
        [searchParams]
    );
    const { askNotification } = useNotification();
    const sentinelRef = useRef(null);
    const {
        data,
        isPending,
        isError,
        isFetching,
        isFetchNextPageError,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
        refetch,
    } = useFilteredProducts(queryFilters, PAGE_SIZE);

    const products = useMemo(() => {
        const seen = new Set();
        return (data?.pages ?? []).flatMap((page) => page.data).filter((item) => {
            if (seen.has(item.TAGKEY)) return false;
            seen.add(item.TAGKEY);
            return true;
        });
    }, [data]);

    const totalItems = data?.pages[0]?.totalProducts ?? products.length;

    useEffect(() => {
        askNotification("Welcome to BMG Jewellers", "Stay updated with important updates.");
    }, []);

    useEffect(() => {
        const sentinel = sentinelRef.current;
        if (!sentinel || !hasNextPage || isFetching || isFetchNextPageError) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                observer.unobserve(sentinel);
                void fetchNextPage({ cancelRefetch: false });
            },
            { rootMargin: "200px" }
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [
        data,
        fetchNextPage,
        hasNextPage,
        isFetching,
        isFetchNextPageError,
    ]);

    const grid = (
        <div aria-busy={isPending}>
            {isPending ? (
                <LoadingGrid />
            ) : products.length === 0 ? (
                <ResultsMessage onRetry={isError ? refetch : undefined} />
            ) : (
                <>
                    <div className={gridClass}>
                        {products.map((item) => (
                            <ProductCard key={item.TAGKEY} item={item} />
                        ))}
                    </div>
                    {hasNextPage && <div ref={sentinelRef} className="h-px" aria-hidden="true" />}
                    <div className="mt-8 flex flex-col items-center gap-3">
                        <p className="m-0 text-xs font-light text-black" role="status">
                            Showing {formatNumber(products.length, 0)} of {formatNumber(totalItems, 0)}
                        </p>
                        <div className="h-1 w-40 overflow-hidden rounded-full bg-black/10" aria-hidden="true">
                            <div
                                className="h-full rounded-full bg-primary transition-[width] duration-500"
                                style={{ width: `${Math.min(100, (products.length / Math.max(totalItems, 1)) * 100)}%` }}
                            />
                        </div>
                        {isFetchingNextPage ? (
                            <p className="m-0 flex items-center gap-2 text-sm text-black" role="status">
                                <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                                Loading more…
                            </p>
                        ) : hasNextPage && (
                            <Button variant="outline" disabled={isFetching} onClick={() => fetchNextPage({ cancelRefetch: false })}>
                                {isFetchNextPageError ? "Retry loading more" : "Load more"}
                            </Button>
                        )}
                    </div>
                </>
            )}
        </div>
    );

    return (
        <section className="min-h-screen bg-primary-subtle/40 px-3 py-4">
            <div className="mx-auto max-w-[95rem]">
                <ProductFilterBar ItemName={ItemName} totalResults={totalItems} resultsLoading={isPending}>
                    {grid}
                </ProductFilterBar>
            </div>
        </section>
    );
}
