import React from 'react';

interface BrandLogoProps {
  variant?: 'compact' | 'hero';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'compact',
  className = '',
}) => {
  if (variant === 'hero') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <img
          src="/logo-titans.jpeg"
          alt="Emblema Titans Flag Football"
          className="h-32 w-32 select-none object-contain mix-blend-lighten brightness-110 contrast-110 sm:h-40 sm:w-40"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden ${className}`}
    >
      <img
        src="/logo-titans.jpeg"
        alt="Titans Flag Football"
        className="h-full w-full origin-top scale-[1.52] select-none object-cover object-[50%_10%] mix-blend-lighten brightness-110 contrast-110"
      />
    </div>
  );
};
