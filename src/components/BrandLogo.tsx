import React, { useState } from 'react';
import { LOGO_URL } from '../data/initialData';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-10 h-10 rounded' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${className} bg-light-primary-container text-light-on-primary-container flex items-center justify-center border border-light-outline-variant shrink-0`}
        aria-label="Logo Misbahunnur"
      >
        <span className="material-symbols-outlined text-[22px]">menu_book</span>
      </div>
    );
  }

  return (
    <img
      src={LOGO_URL}
      alt="Logo Pesantren Tahfizh Al-Qur'an Misbahunnur"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-cover border border-light-outline-variant bg-light-surface shrink-0`}
    />
  );
};
