import React from 'react';

export default function OngcLogo({ size = 'md' }) {
  const dims = size === 'lg' ? 'w-16 h-16' : 'w-10 h-10';
  const textSize = size === 'lg' ? 'text-[10px]' : 'text-[7px]';

  return (
    <div
      className={`${dims} bg-[#a61c28] rounded-md flex flex-col items-center justify-center p-1 shadow-md select-none shrink-0 border border-white/20`}
      title="Oil and Natural Gas Corporation Ltd."
    >
      <span className={`${textSize} text-white font-bold leading-none tracking-tight mb-0.5`}>
        ओएनजीसी
      </span>
      <svg
        viewBox="0 0 40 32"
        className="w-3/5 h-3/5 text-white fill-current"
        aria-hidden="true"
      >
        <circle cx="20" cy="14" r="10" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M20 4 C16 10, 16 16, 20 22 C24 16, 24 10, 20 4 Z" />
        <path d="M10 18 L30 18" stroke="currentColor" strokeWidth="2" />
        <path d="M13 22 L27 22" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className={`${textSize} text-white font-extrabold leading-none tracking-widest mt-0.5`}>
        ONGC
      </span>
    </div>
  );
}
