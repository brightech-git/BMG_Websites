import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play } from "lucide-react";
import ProductMediaViewer from "./ProductMediaViewer";
import { ShineBadge } from "@/components/ui";
import { cn } from "@/lib/utils";

const galleryControl = "grid size-10 cursor-pointer place-items-center rounded-full border border-black/[0.06] bg-white/95 text-black shadow-sm backdrop-blur transition-colors hover:bg-primary hover:text-white";

function MediaThumbnails({ media, active, onSelect }) {
    const selected = useRef(null);

    useEffect(() => {
        const button = selected.current;
        const track = button?.parentElement;
        if (!button || !track) return;

        const left = button.offsetLeft;
        const right = left + button.offsetWidth;
        if (left < track.scrollLeft) track.scrollLeft = left;
        else if (right > track.scrollLeft + track.clientWidth) {
            track.scrollLeft = right - track.clientWidth;
        }
    }, [active]);

    return (
        <div aria-label="Product media thumbnails" className="thin-scrollbar relative flex gap-2 overflow-x-auto scroll-smooth p-1">
            {media.map(({ src, type }, index) => (
                <button
                    key={`${type}-${src}-${index}`}
                    ref={index === active ? selected : undefined}
                    type="button"
                    aria-label={`Show ${type} ${index + 1} of ${media.length}`}
                    aria-pressed={index === active}
                    onClick={() => onSelect(index)}
                    className={cn(
                        "grid size-14 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl border-2 bg-white text-black transition-[border-color,opacity] sm:size-16 lg:size-[4.5rem]",
                        index === active ? "border-primary" : "border-transparent opacity-80 hover:opacity-100"
                    )}
                >
                    {type === "image" ? (
                        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                        <Play size={18} aria-hidden="true" />
                    )}
                </button>
            ))}
        </div>
    );
}

export default function ImageGallery({ images = [], videos = [], badges = {}, label = "Product image", actions = null }) {
    const [index, setIndex] = useState(0);
    const [viewerOpen, setViewerOpen] = useState(false);
    const [playing, setPlaying] = useState(false);
    const previewImage = useRef(null);
    const expandButton = useRef(null);
    const media = [
        ...images.map((image) => ({ type: "image", src: image?.img || image })),
        ...videos.map((video) => ({ type: "video", src: video?.video || video })),
    ].filter(({ src }) => typeof src === "string" && src);
    const active = Math.min(index, media.length - 1);
    const current = media[active];

    useEffect(() => {
        if (!playing || viewerOpen || media.length < 2 || current?.type === "video") return;
        const timer = setTimeout(() => setIndex((active + 1) % media.length), 4000);
        return () => clearTimeout(timer);
    }, [active, current?.type, media.length, playing, viewerOpen]);

    if (!current) return null;

    const badgeList = [
        badges.NewArrival && { label: "New arrival", tone: "green" },
        badges.Top_Trending && { label: "Trending", tone: "green" },
        badges.BestDesign && { label: "Best design", tone: "green" },
        badges.discountPercentage > 0 && { label: `${Math.round(badges.discountPercentage)}% off`, tone: "brand" },
    ].filter(Boolean);

    function previous() {
        setIndex((active - 1 + media.length) % media.length);
    }

    function next() {
        setIndex((active + 1) % media.length);
    }

    function movePreview(event) {
        if (event.pointerType !== "mouse" || !previewImage.current) return;

        const rect = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width * 100;
        const y = (event.clientY - rect.top) / rect.height * 100;
        previewImage.current.style.transformOrigin = `${x}% ${y}%`;
        previewImage.current.style.transform = "scale(1.85)";
    }

    function resetPreview() {
        if (previewImage.current) previewImage.current.style.transform = "";
    }

    function openViewer() {
        resetPreview();
        setPlaying(false);
        setViewerOpen(true);
    }

    function closeViewer() {
        setViewerOpen(false);
        requestAnimationFrame(() => expandButton.current?.focus());
    }

    return (
        <div className="w-full min-w-0">
            <div className="group/gallery relative aspect-square overflow-hidden rounded-2xl bg-black/[0.03]">
                {current.type === "image" ? (
                    <button
                        type="button"
                        aria-label="Enlarge product image"
                        onClick={openViewer}
                        onPointerEnter={movePreview}
                        onPointerMove={movePreview}
                        onPointerLeave={resetPreview}
                        className="block h-full w-full cursor-zoom-in overflow-hidden"
                    >
                        <img
                            key={current.src}
                            ref={previewImage}
                            src={current.src}
                            alt={label}
                            draggable={false}
                            className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-150"
                        />
                    </button>
                ) : (
                    <video
                        key={current.src}
                        src={current.src}
                        controls
                        playsInline
                        poster={media.find((item) => item.type === "image")?.src}
                        className="h-full w-full object-contain"
                    />
                )}

                {badgeList.length > 0 && (
                    <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
                        {badgeList.map(({ label: text, tone }) => (
                            <ShineBadge key={text} tone={tone}>{text}</ShineBadge>
                        ))}
                    </div>
                )}

                {/* Wishlist, share and full-screen, stacked on the right like a jeweller's tray */}
                <div className="absolute top-3 right-3 flex flex-col gap-2">
                    {actions}
                    <button
                        ref={expandButton}
                        type="button"
                        aria-label="Open full-screen gallery"
                        aria-haspopup="dialog"
                        onClick={openViewer}
                        className={galleryControl}
                    >
                        <Maximize2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                </div>

                {media.length > 1 && (
                    <>
                        <button
                            type="button"
                            aria-label="Previous media"
                            onClick={previous}
                            className={`${galleryControl} absolute top-1/2 left-3 -translate-y-1/2 lg:opacity-0 lg:group-hover/gallery:opacity-100 lg:focus-visible:opacity-100`}
                        >
                            <ChevronLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            aria-label="Next media"
                            onClick={next}
                            className={`${galleryControl} absolute top-1/2 right-3 -translate-y-1/2 lg:opacity-0 lg:group-hover/gallery:opacity-100 lg:focus-visible:opacity-100`}
                        >
                            <ChevronRight className="size-5" strokeWidth={1.75} aria-hidden="true" />
                        </button>

                        {/* Position dots */}
                        <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5" aria-hidden="true">
                            {media.map((item, dot) => (
                                <span
                                    key={`${item.src}-${dot}`}
                                    className={cn(
                                        "h-1.5 rounded-full transition-all duration-300",
                                        dot === active ? "w-5 bg-black" : "w-1.5 bg-black/25"
                                    )}
                                />
                            ))}
                        </div>

                        {current.type === "image" && (
                            <button
                                type="button"
                                aria-label={playing ? "Pause slideshow" : "Play slideshow"}
                                onClick={() => setPlaying((value) => !value)}
                                className={`${galleryControl} absolute right-3 bottom-3 size-9`}
                            >
                                {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
                            </button>
                        )}
                    </>
                )}
            </div>

            {media.length > 1 && (
                <div className="mt-3">
                    <MediaThumbnails
                        media={media}
                        active={active}
                        onSelect={(nextIndex) => {
                            setPlaying(false);
                            setIndex(nextIndex);
                        }}
                    />
                </div>
            )}

            {viewerOpen && (
                <ProductMediaViewer
                    media={media}
                    current={current}
                    index={active}
                    label={label}
                    onClose={closeViewer}
                    onPrevious={previous}
                    onNext={next}
                    thumbnails={<MediaThumbnails media={media} active={active} onSelect={setIndex} />}
                />
            )}
        </div>
    );
}
