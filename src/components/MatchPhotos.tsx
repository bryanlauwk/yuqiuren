import { useState } from 'react';
import { useSessionPhotos } from '@/hooks/useSessionPhotos';
import { PhotoLightbox } from '@/components/PhotoLightbox';
import { useLanguage } from '@/contexts/LanguageContext';

export function MatchPhotos({ sessionId, dateLabel }: { sessionId: string; dateLabel: string }) {
  const { photos, isPending, error, refetch } = useSessionPhotos(sessionId);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const [index, setIndex] = useState<number | null>(null);
  if (error) return <button type="button" className="min-h-11 text-sm text-destructive" onClick={() => refetch()}>{zh ? '照片加载失败，重试' : 'Photos unavailable. Retry'}</button>;
  if (isPending || !photos.length) return null;
  return <>
    <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory" aria-label={zh ? '比赛照片' : 'Match photos'}>
      {photos.map((photo, i) => <button type="button" key={photo.id} className="w-full shrink-0 snap-center overflow-hidden rounded-lg bg-muted relative" onClick={() => setIndex(i)} aria-label={zh ? `查看 ${dateLabel} 照片 ${i + 1}` : `View ${dateLabel} photo ${i + 1}`}>
        <img src={photo.photo_url} alt={`${dateLabel} · ${i + 1}`} loading="lazy" className="cs-photo aspect-[4/3]" />
        {photos.length > 1 && <span className="absolute bottom-3 right-3 rounded bg-background/90 px-2 py-1 text-xs font-semibold">{i + 1} / {photos.length}</span>}
      </button>)}
    </div>
    <PhotoLightbox open={index !== null} onClose={() => setIndex(null)} images={photos.map(p => ({ src: p.photo_url, alt: dateLabel }))} currentIndex={index ?? 0} onIndexChange={setIndex} />
  </>;
}
