import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ProductCard from "../../features/catalog/components/productCard/ProductCard";
import { useRelatedProducts } from "../../features/catalog/hooks/product/useFilterProducts";
import "./recently-viewed.css";

export default function ShopRelated({ product }) {
    const trackRef = useRef(null);
    const headingId = useId();
    const [edges, setEdges] = useState({ previous: false, next: false });
    const assignedFilters = product.AllFilterIds ?? product.FilterIds ?? product.Filters ?? [];
    const values = Array.isArray(assignedFilters)
        ? assignedFilters
        : String(assignedFilters).split(",");
    const filterIds = [...new Set(values.map((entry) => Number(
        typeof entry === "object" && entry !== null ? entry.id : entry
    )).filter((id) => Number.isInteger(id) && id > 0))].sort((first, second) => first - second).join(",");
    const { data = [], isLoading, isError, refetch } = useRelatedProducts(filterIds);
    const products = data.filter((item) => String(item.TAGKEY) !== String(product.TAGKEY));

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        function updateEdges() {
            setEdges({
                previous: track.scrollLeft > 1,
                next: track.scrollWidth - track.clientWidth - track.scrollLeft > 1,
            });
        }
        const observer = new ResizeObserver(updateEdges);
        observer.observe(track);
        track.addEventListener("scroll", updateEdges, { passive: true });
        updateEdges();

        return () => {
            observer.disconnect();
            track.removeEventListener("scroll", updateEdges);
        };
    }, [products.length]);

    function scroll(direction) {
        const track = trackRef.current;
        if (!track) return;
        track.scrollBy({
            left: direction * track.clientWidth,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
    }

    if (!filterIds || (!isLoading && !isError && products.length === 0)) return null;

    return (
        <section aria-labelledby={headingId} aria-busy={isLoading} className="viewed-shell !bg-white">
            <div className="viewed-heading">
                <h2 id={headingId} className="m-0 text-base font-bold sm:text-lg">You may also like</h2>
                {(edges.previous || edges.next) && (
                    <div className="viewed-controls">
                        <button type="button" aria-label="Previous related products" disabled={!edges.previous} onClick={() => scroll(-1)}>
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <button type="button" aria-label="Next related products" disabled={!edges.next} onClick={() => scroll(1)}>
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>

            {isLoading ? (
                <div aria-label="Loading related products" className="viewed-track viewed-loading">
                    {Array.from({ length: 4 }, (_, index) => <div key={index} className="viewed-skeleton" aria-hidden="true" />)}
                </div>
            ) : isError ? (
                <button type="button" onClick={() => refetch()} className="min-h-11 text-sm text-primary underline">
                    Couldn’t load related products. Try again
                </button>
            ) : (
                <ul ref={trackRef} tabIndex={0} aria-label="Related products" className="viewed-track">
                    {products.map((item) => (
                        <li key={item.TAGKEY} className="viewed-item">
                            <ProductCard item={item} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
