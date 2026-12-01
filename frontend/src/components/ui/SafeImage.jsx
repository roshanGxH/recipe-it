import React, { useState, useEffect } from 'react';
import { IoRestaurantOutline } from 'react-icons/io5';

const DEFAULT_FALLBACK =
  'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&q=80&w=900';

const SafeImage = ({ src, alt, className = '', fallbackSrc = DEFAULT_FALLBACK }) => {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
  const [hasFailedAll, setHasFailedAll] = useState(false);

  useEffect(() => {
    setImgSrc(src || fallbackSrc);
    setHasFailedAll(false);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    } else {
      setHasFailedAll(true);
    }
  };

  if (hasFailedAll) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surfaceMuted text-secondary/40 ${className}`}
        aria-label={alt}
      >
        <IoRestaurantOutline className="w-10 h-10 mb-1.5" />
        <span className="text-[11px] font-medium tracking-wide uppercase">Recipe-It</span>
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={handleError}
      className={className}
    />
  );
};

export default SafeImage;
