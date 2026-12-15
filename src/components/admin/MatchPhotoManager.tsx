import { useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { toast } from 'sonner';
import { useSessionPhotos } from '@/hooks/useSessionPhotos';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';

export function MatchPhotoManager({ sessionId }: { sessionId: string }) {
  const { photos, upload, remove, error, refetch } = useSessionPhotos(sessionId);
  const input = useRef<HTMLInputElement>(null);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const busy = upload.isPending || remove.isPending;
  return <div className="space-y-2">
    <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" aria-label={zh ? '选择比赛照片' : 'Choose match photos'} onChange={async e => {
      const files = Array.from(e.target.files ?? []);
      if (!files.length) return;
      try { const count = await upload.mutateAsync({ id: sessionId, files }); toast.success(zh ? `已上传 ${count} 张照片` : `${count} photos uploaded`); }
      catch (err) { toast.error(err instanceof Error ? err.message : 'Photo upload failed'); }
      finally { if (input.current) input.current.value = ''; }
    }} />
    <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}><Camera className="h-4 w-4 mr-2" />{upload.isPending ? (zh ? '正在上传…' : 'Uploading…') : (zh ? '添加照片' : 'Add photos')}</Button>
    {error && <button type="button" className="text-destructive text-sm min-h-11" onClick={() => refetch()}>{zh ? '照片加载失败，重试' : 'Photos unavailable. Retry'}</button>}
    <div className="flex gap-2 overflow-x-auto">{photos.map((p, i) => <div key={p.id} className="relative shrink-0">
      <img src={p.photo_url} alt={`${zh ? '比赛照片' : 'Match photo'} ${i + 1}`} className="w-28 h-24 object-cover rounded" />
      <button type="button" disabled={busy} className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center rounded bg-background/90 text-destructive" aria-label={zh ? `删除照片 ${i + 1}` : `Remove photo ${i + 1}`} onClick={async () => {
        if (!confirm(zh ? '删除这张照片？' : 'Remove this photo?')) return;
        try { await remove.mutateAsync(p); toast.success(zh ? '照片已删除' : 'Photo removed'); } catch (err) { toast.error(err instanceof Error ? err.message : 'Could not remove photo'); }
      }}><X className="h-4 w-4" /></button>
    </div>)}</div>
  </div>;
}
