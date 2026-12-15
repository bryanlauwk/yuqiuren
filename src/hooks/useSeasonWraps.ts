import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { SeasonSummary } from '@/lib/season-wrap';

export function useSeasonWraps() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['season-wraps'], queryFn: async () => {
    const { data, error } = await supabase.from('season_summaries').select('*').order('year', { ascending: false });
    if (error) throw error;
    return data as unknown as SeasonSummary[];
  } });
  const selections = useQuery({ queryKey: ['season-wrap-selections'], queryFn: async () => {
    const { data, error } = await supabase.from('season_wraps').select('*').order('year', { ascending: false });
    if (error) throw error;
    return data;
  } });
  const invalidate = async () => {
    await Promise.all([client.invalidateQueries({ queryKey: ['season-wraps'] }), client.invalidateQueries({ queryKey: ['season-wrap-selections'] })]);
  };
  const save = useMutation({ mutationFn: async ({ year, finalId }: { year: number; finalId: string }) => {
    const { error } = await supabase.from('season_wraps').upsert({ year, final_session_id: finalId });
    if (error) throw error;
  }, onSuccess: invalidate });
  const reopen = useMutation({ mutationFn: async (year: number) => {
    const { error } = await supabase.from('season_wraps').delete().eq('year', year);
    if (error) throw error;
  }, onSuccess: invalidate });
  return { ...query, summaries: query.data ?? [], selections: selections.data ?? [], selectionsError: selections.error, save, reopen };
}
