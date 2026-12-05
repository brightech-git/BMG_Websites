import React, { useState } from "react";
import { useCategoryBanner } from "../../features/home/hooks/banner/useCategoryBanner";
import fallbackImage from "../../assets/images/clouds-back.jpg";
import "./BreadStyles.css";

function BannerImage({ src, alt }) {
    const [loaded, setLoaded] = useState(false);

    return (
        <img
            src={src}
            alt={alt}
            className={`banner-image ${loaded ? "loaded" : "loading"}`}
            ref={(image) => {
                if (image?.complete && image.naturalWidth > 0 && !loaded) {
                    setLoaded(true);
                }
            }}
            onLoad={() => setLoaded(true)}
            onError={(event) => {
                if (event.currentTarget.src !== new URL(fallbackImage, window.location.href).href) {
                    event.currentTarget.src = fallbackImage;
                }
                setLoaded(true);
            }}
            loading="lazy"
        />
    );
}

const Breadcrumbs = ({ itemId, subItemId, filterId, pages }) => {
    const { data: bannerData, isError } = useCategoryBanner({
        itemId,
        subItemId,
        filterIds: filterId,
        pages,
    });
    const banners = bannerData?.results || [];

    const renderFallbackBanner = () => (
        <div className="banner-wrapper">
            <img
                src={fallbackImage}
                alt="Fallback Banner"
                className="banner-image loaded"
                loading="lazy"
            />
            <div className="banner-content-overlay">
                <h1 className="banner-title">
                    {pages || itemId || "Category"}
                </h1>
                <p className="banner-description">
                    Explore our collection
                </p>
            </div>
        </div>
    );

    return (
        <section className="banner-section" aria-label="Category banner">
            <div className="banner-image-container">
                {isError || banners.length === 0 ? (
                    renderFallbackBanner()
                ) : (
                    banners.map((item, index) => {
                        const imageSrc = item?.image
                            ? `https://app.bmgjewellers.com${item.image}`
                            : fallbackImage;


                        return (
                            <div key={item.id || index} className="banner-wrapper">
                                <BannerImage
                                    key={imageSrc}
                                    src={imageSrc}
                                    alt={item?.title || "Category Banner"}
                                />
                            </div>
                        );
                    })
                )}
            </div>
        </section>
    );
};

export default Breadcrumbs;