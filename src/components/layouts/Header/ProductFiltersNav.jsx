"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";

const buildLink = (link) => {
    if (!link) return "/";
    return link.startsWith("/") ? link : `/${link}`;
};

const NavSkeleton = () => (
    <nav className="relative flex items-center p-2 gap-1">
        {[80, 110, 90, 130, 100, 95].map((w, i) => (
            <div
                key={i}
                className="mx-2 h-4 rounded-full bg-orange-100 animate-pulse"
                style={{ width: `${w}px` }}
            />
        ))}
    </nav>
);

// Recursive flyout: level 0 drops below its anchor, deeper levels open to the right.
// The anchor's rect is measured in the hover handler, so the position is known on first paint.
const MENU_W = 300;
function menuPosition(rect, level) {
    if (!rect) return { top: 0, left: 0 };
    const vw = window.innerWidth;
    if (level === 0) return { top: rect.bottom, left: Math.max(8, Math.min(rect.left, vw - MENU_W - 12)) };
    return { top: rect.top, left: rect.right + MENU_W <= vw ? rect.right : Math.max(8, rect.left - MENU_W) };
}

const DropdownLevel = ({ items, go, level, anchorRect }) => {
    const [hovered, setHovered] = useState(null); // { idx, rect }
    const hoverTimer = useRef(null);
    const position = menuPosition(anchorRect, level);

    useEffect(() => () => clearTimeout(hoverTimer.current), []);

    const scheduleHover = (idx, el) => {
        clearTimeout(hoverTimer.current);
        hoverTimer.current = setTimeout(() => setHovered({ idx, rect: el.getBoundingClientRect() }), 80);
    };
    const cancelHover = () => clearTimeout(hoverTimer.current);

    // Portal to <body>: the sticky header uses a CSS transform, which would make
    // `position: fixed` relative to the header instead of the viewport.
    return createPortal(
        <div
            data-nav-dropdown=""
            className="fixed z-[1000] thin-scrollbar bg-white rounded-xl border border-orange-100 shadow-lg py-2"
            style={{
                minWidth: 240,
                maxWidth: 300,
                maxHeight: "70vh",
                overflowY: "auto",
                top: `${position.top}px`,
                left: `${position.left}px`,
            }}
            onMouseLeave={() => setHovered(null)}
        >
            {items.map((item, idx) => {
                const hasChildren = item.subLayers?.length > 0;
                const isHovered = hovered?.idx === idx;

                return (
                    <div
                        key={item.id}
                        className="relative"
                        onMouseEnter={(e) => hasChildren && scheduleHover(idx, e.currentTarget)}
                        onMouseLeave={cancelHover}
                    >
                        <button
                            onClick={() => go(buildLink(item.link))}
                            className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-[12px] sm:text-[14px] font-medium text-left transition-colors duration-150 bg-transparent border-none cursor-pointer ${
                                isHovered ? "bg-orange-50 text-orange-700" : "text-stone-700 hover:bg-stone-50 hover:text-orange-700"
                            }`}
                        >
                            <span>{item.label}</span>
                            {hasChildren && (
                                <ChevronRight
                                    size={13}
                                    className={`flex-shrink-0 transition-colors ${isHovered ? "text-orange-500" : "text-stone-400"}`}
                                />
                            )}
                        </button>

                        {isHovered && hasChildren && (
                            <DropdownLevel
                                items={item.subLayers}
                                go={go}
                                level={level + 1}
                                anchorRect={hovered.rect}
                            />
                        )}
                    </div>
                );
            })}
        </div>,
        document.body
    );
};

export const ProductFiltersNav = ({ headers = [], isLoading = false }) => {
    const navigate = useNavigate();
    const [active, setActive] = useState(null); // { idx, rect }
    const activeIndex = active?.idx ?? null;
    const navRef = useRef(null);

    useEffect(() => {
        const onOutside = (e) => {
            if (!navRef.current?.contains(e.target) && !e.target.closest?.("[data-nav-dropdown]")) {
                setActive(null);
            }
        };
        // Menus are positioned once on open, so close them when the page scrolls.
        const onScroll = () => setActive(null);
        document.addEventListener("mousedown", onOutside);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            document.removeEventListener("mousedown", onOutside);
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    const go = (path) => {
        setActive(null);
        navigate(path);
    };

    if (isLoading) return <NavSkeleton />;

    return (
        <nav ref={navRef} className="relative flex flex-wrap items-center justify-center gap-y-1 p-2">
            {headers.map((header, hIdx) => {
                const isOpen = activeIndex === hIdx;
                const hasDropdown = header.subLayers?.length > 0;

                return (
                    <div
                        key={header.id}
                        className="relative flex items-stretch flex-shrink-0"
                        onMouseEnter={(e) => hasDropdown && setActive({ idx: hIdx, rect: e.currentTarget.getBoundingClientRect() })}
                        onMouseLeave={() => setActive(null)}
                    >
                        <button
                            onClick={() => go(buildLink(header.link))}
                            className="relative flex items-center gap-1 px-4 py-1.5 rounded-lg hover:bg-orange-50 text-[12px] sm:text-[14px] font-medium tracking-wide whitespace-nowrap text-stone-700 hover:text-orange-700 transition-colors duration-200 bg-transparent border-none cursor-pointer group"
                        >
                            {header.label}
                            {hasDropdown && (
                                <ChevronDown
                                    size={13}
                                    className={`transition-transform duration-200 flex-shrink-0 ${isOpen ? "rotate-180" : ""}`}
                                />
                            )}
                            <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-orange-600 rounded-full scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-center" />
                        </button>

                        {hasDropdown && isOpen && (
                            <DropdownLevel
                                items={header.subLayers}
                                go={go}
                                level={0}
                                anchorRect={active.rect}
                            />
                        )}
                    </div>
                );
            })}
        </nav>
    );
};

export default ProductFiltersNav;
