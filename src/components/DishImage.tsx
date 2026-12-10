import { useEffect, useState } from 'react';
import { normalizeDishImageUrl } from '../demoData';
import { MenuItem, Station } from '../types';
import { stationMeta } from '../lib/stations';

interface DishImageProps {
  item: Pick<MenuItem, 'name' | 'image' | 'imageAlt' | 'category' | 'code'>;
  sizes: string;
  className?: string;
  rounded?: string;
  variant: 'tile' | 'thumb' | 'hero';
  priority?: 'high' | 'auto';
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CB';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function DishImage({
  item,
  sizes,
  className = '',
  rounded = '',
  variant,
  priority = 'auto',
}: DishImageProps) {
  const [errored, setErrored] = useState(false);

  const imageSrc = normalizeDishImageUrl(item.image);
  useEffect(() => {
    setErrored(false);
  }, [imageSrc]);
  const showFallback = !imageSrc || errored;

  if (!showFallback && imageSrc) {
    const stem = imageSrc.replace(/\.jpg$/i, '');
    const srcSet = `${stem}-400.jpg 400w, ${imageSrc} 800w`;
    return (
      <div className={`bg-[#EFE8DE] overflow-hidden ${rounded} ${className}`}>
        <img
          src={imageSrc}
          srcSet={srcSet}
          sizes={sizes}
          width={800}
          height={533}
          alt={item.imageAlt || item.name}
          referrerPolicy="no-referrer"
          loading={priority === 'high' ? 'eager' : 'lazy'}
          fetchPriority={priority === 'high' ? 'high' : undefined}
          decoding="async"
          onError={() => setErrored(true)}
          className="w-full h-full object-cover block"
          style={{ objectPosition: '50% 50%' }}
        />
      </div>
    );
  }

  if (variant === 'thumb') {
    return (
      <div
        role="img"
        aria-label={`${item.name}, no photo`}
        className={`bg-[#EFE8DE] flex items-center justify-center overflow-hidden select-none ${rounded} ${className}`}
      >
        <span className="font-serif font-semibold text-[16px] leading-none text-[#211814]">
          {getInitials(item.name)}
        </span>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${item.name}, no photo`}
      className={`bg-[#EFE8DE] flex flex-col items-center justify-center text-center p-3 overflow-hidden select-none ${rounded} ${className}`}
    >
      <span className="w-6 h-[2px] bg-[#7A262E] shrink-0" />
      <span className="mt-2 font-serif font-semibold italic text-[17px] leading-[21px] text-[#211814] line-clamp-3">
        {item.name}
      </span>
      <span className="mt-1.5 font-sans font-semibold text-[10px] leading-none tracking-[0.08em] uppercase text-[#64564E]">
        {item.category}
      </span>
    </div>
  );
}

export function StationChip({ station }: { station: Station }) {
  const meta = stationMeta(station);
  const Icon = meta.icon;
  return (
    <span
      className="absolute top-2 left-2 z-10 h-[22px] px-2 rounded-md border border-[#E3DAD0] inline-flex items-center gap-1 text-[11px] font-semibold text-[#211814] pointer-events-none"
      style={{ backgroundColor: 'rgba(255, 255, 255, 0.94)' }}
    >
      <Icon className="w-3 h-3 text-[#7A262E]" />
      <span>{meta.label}</span>
    </span>
  );
}
