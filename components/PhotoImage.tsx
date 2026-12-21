'use client';

import { useEffect, useRef, useState } from 'react';

// Free Pexels stock photos, mapped to the existing local artwork by topic.
// Local artwork remains available when an external connection is unavailable.
const photoIds: Record<string, number> = {
  portfolioSocial: 5053846,
  portfolioVisibility: 5466280,
  portfolioAds: 6120209,
  portfolioFunnel: 7710147,
};

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
};

export default function PhotoImage({src, alt, width, height, className}: Props) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const key = src.split('/').pop()?.replace('.svg', '') ?? '';
  const id = photoIds[key];
  const size = key === 'hero' || key.startsWith('portfolio') ? 960 : 320;
  const remote = id ? 'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg?auto=compress&cs=tinysrgb&w=' + size : src;
  const imageSrc = failedSrc === remote ? src : remote;
  useEffect(() => {
    const image = imageRef.current;
    if (imageSrc !== src && image?.complete && image.naturalWidth === 0) setFailedSrc(remote);
  }, [imageSrc, src, remote]);
  return (
    // Native img enables direct stock CDN delivery and local fallback on failure.
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={imageRef} src={imageSrc} alt={alt} width={width} height={height}
      className={className} loading={key === 'hero' || key === 'login' ? 'eager' : 'lazy'}
      decoding="async" referrerPolicy="no-referrer"
      onError={() => { if (imageSrc !== src) setFailedSrc(remote); }}
    />
  );
}


