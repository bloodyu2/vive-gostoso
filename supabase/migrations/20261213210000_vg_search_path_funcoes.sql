-- Fixa o search_path das três funções que o advisor do Supabase aponta como function_search_path_mutable
-- (KAN-1152, 13/12/2026). Só muda a configuração da função: corpo, dono e permissões ficam como estão.
-- Atenção para migrations futuras: "create or replace function" apaga este SET; repetir na declaração.
-- Para reverter: alter function <assinatura> reset search_path;

alter function public.vg_app_motivo_valido(text) set search_path = public, pg_temp;
alter function public.vg_app_versao_menor(text, text) set search_path = public, pg_temp;
alter function public.vg_t2_toca_atualizado() set search_path = public, pg_temp;
