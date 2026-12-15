CREATE TABLE public.session_photos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES public.tournament_sessions(id) ON DELETE CASCADE, photo_url text NOT NULL, storage_path text, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX session_photos_session_idx ON public.session_photos(session_id, created_at, id);
GRANT SELECT ON public.session_photos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.session_photos TO authenticated;
GRANT ALL ON public.session_photos TO service_role;
ALTER TABLE public.session_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public photo read" ON public.session_photos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin photo insert" ON public.session_photos FOR INSERT TO authenticated WITH CHECK ((select private.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin photo update" ON public.session_photos FOR UPDATE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select private.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin photo delete" ON public.session_photos FOR DELETE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin')));
INSERT INTO public.session_photos(session_id, photo_url) SELECT id,group_photo_url FROM public.tournament_sessions WHERE group_photo_url IS NOT NULL;
CREATE TABLE public.season_wraps (year integer PRIMARY KEY, final_session_id uuid NOT NULL REFERENCES public.tournament_sessions(id) ON DELETE CASCADE);
CREATE INDEX season_wraps_final_idx ON public.season_wraps(final_session_id);
GRANT SELECT ON public.season_wraps TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.season_wraps TO authenticated;
GRANT ALL ON public.season_wraps TO service_role;
ALTER TABLE public.season_wraps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public wrap read" ON public.season_wraps FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin wrap insert" ON public.season_wraps FOR INSERT TO authenticated WITH CHECK ((select private.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin wrap update" ON public.season_wraps FOR UPDATE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select private.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admin wrap delete" ON public.season_wraps FOR DELETE TO authenticated USING ((select private.has_role((select auth.uid()), 'admin')));
CREATE FUNCTION public.validate_season_wrap() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF NOT EXISTS (SELECT 1 FROM public.tournament_sessions WHERE id=NEW.final_session_id AND extract(year from session_date)=NEW.year) THEN RAISE EXCEPTION 'Final match must belong to selected year'; END IF; IF NOT EXISTS (SELECT 1 FROM public.session_results WHERE session_id=NEW.final_session_id) THEN RAISE EXCEPTION 'Record final match results before wrapping the year'; END IF; RETURN NEW; END $$;
CREATE TRIGGER validate_season_wrap BEFORE INSERT OR UPDATE ON public.season_wraps FOR EACH ROW EXECUTE FUNCTION public.validate_season_wrap();
CREATE VIEW public.season_summaries WITH (security_invoker=true) AS
WITH calendar AS (SELECT w.year,s.id,s.session_date,row_number() over(partition by w.year order by s.session_date,s.created_at,s.id) n FROM public.season_wraps w JOIN public.tournament_sessions f ON f.id=w.final_session_id JOIN public.tournament_sessions s ON extract(year from s.session_date)=w.year AND s.session_date<=f.session_date), wins AS (SELECT c.year,r.player_id,c.n,c.n-row_number() over(partition by c.year,r.player_id order by c.n) grp FROM calendar c JOIN public.session_results r ON r.session_id=c.id WHERE r.result_type='champion'), runs AS (SELECT year,player_id,grp,count(*) len FROM wins GROUP BY year,player_id,grp), streaks AS (SELECT year,player_id,max(len) longest_streak FROM runs GROUP BY year,player_id), stats AS (SELECT c.year,p.id player_id,p.name,p.avatar_url,sum(r.total_points) points,count(distinct c.id) played,count(*) filter(where r.result_type='champion') titles,coalesce(st.longest_streak,0) longest_streak FROM calendar c JOIN public.session_results r ON r.session_id=c.id JOIN public.players p ON p.id=r.player_id LEFT JOIN streaks st ON st.year=c.year AND st.player_id=p.id GROUP BY c.year,p.id,p.name,p.avatar_url,st.longest_streak)
SELECT w.year,f.session_date final_date,(SELECT count(*) FROM calendar c WHERE c.year=w.year) matches,coalesce((SELECT jsonb_agg(to_jsonb(s) ORDER BY s.points DESC,s.titles DESC,s.played ASC,s.name) FROM stats s WHERE s.year=w.year),'[]'::jsonb) players FROM public.season_wraps w JOIN public.tournament_sessions f ON f.id=w.final_session_id;
GRANT SELECT ON public.season_summaries TO anon,authenticated,service_role;