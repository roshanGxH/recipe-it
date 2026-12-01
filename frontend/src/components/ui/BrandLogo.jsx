import React from 'react';
import { Link } from 'react-router-dom';

const SIZES = {
  sm: 'h-9 w-auto',
  md: 'h-11 w-auto',
  lg: 'h-14 w-auto',
};

const BrandLogo = ({
  to = '/',
  size = 'md',
  variant = 'dark',
  onClick,
}) => {
  const heightClass = SIZES[size] || SIZES.md;

  const content =
    variant === 'light' ? (
      <span className="inline-flex items-center bg-white/95 px-3.5 py-1.5 rounded-2xl shadow-sm group select-none">
        <img
          src="/logo.png"
          alt="Brand logo"
          className={`${heightClass} object-contain transition-transform duration-200 group-hover:scale-[1.03]`}
        />
      </span>
    ) : (
      <span className="inline-flex items-center group select-none">
        <img
          src="/logo.png"
          alt="Brand logo"
          className={`${heightClass} object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-[1.03]`}
        />
      </span>
    );

  if (!to) return content;

  return (
    <Link to={to} onClick={onClick} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
};

export default BrandLogo;
