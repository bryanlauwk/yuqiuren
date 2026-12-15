import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { validatePhotoFiles } from '@/lib/match-photos';

export function useSessionPhotos(sessionId?: string) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['session-photos', sessionId ?? 'all'],
    queryFn: async () => {
      const photos: Tables<'session_photos'>[] = [];
      while (true) {
        let request = supabase.from('session_photos').select('*').order('created_at').order('id').range(photos.length, photos.length + 499);
        if (sessionId) request = request.eq('session_id', sessionId);
        const { data, error } = await request;
        if (error) throw error;
        if (!data.length) break;
        photos.push(...data);
      }
      return photos;
    },
  });
  const refresh = () => client.invalidateQueries({ queryKey: ['session-photos'] });
  const upload = useMutation({
    mutationFn: async ({ id, files }: { id: string; files: File[] }) => {
      validatePhotoFiles(files);
      let added = 0;
      for (const file of files) {
        const path = `${id}/${crypto.randomUUID()}.${file.name.split('.').pop()?.toLowerCase() || 'jpg'}`;
        const { error } = await supabase.storage.from('session-photos').upload(path, file);
        if (error) throw new Error(`${added}/${files.length} photos uploaded. ${error.message}`);
        const { data: { publicUrl } } = supabase.storage.from('session-photos').getPublicUrl(path);
        const { error: saveError } = await supabase.from('session_photos').insert({ session_id: id, photo_url: publicUrl, storage_path: path });
        if (saveError) {
          await supabase.storage.from('session-photos').remove([path]);
          throw new Error(`${added}/${files.length} photos uploaded. ${saveError.message}`);
        }
        added++;
      }
      return added;
    },
    onSettled: refresh,
  });
  const remove = useMutation({
    mutationFn: async (photo: Tables<'session_photos'>) => {
      // Keep the legacy cover from resurfacing after a photo is removed.
      const { error: coverError } = await supabase.from('tournament_sessions').update({ group_photo_url: null }).eq('id', photo.session_id).eq('group_photo_url', photo.photo_url);
      if (coverError) throw coverError;
      const { error } = await supabase.from('session_photos').delete().eq('id', photo.id);
      if (error) throw error;
      // Remove new uploads only: legacy URLs may be shared or externally hosted.
      if (photo.storage_path) {
        const { error: storageError } = await supabase.storage.from('session-photos').remove([photo.storage_path]);
        if (storageError) throw new Error('Photo removed from gallery, but its stored file could not be removed.');
      }
    },
    onSettled: refresh,
  });
  return { ...query, photos: query.data ?? [], upload, remove };
}
