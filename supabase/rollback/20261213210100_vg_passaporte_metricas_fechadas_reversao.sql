-- Volta da migration 20261213210100_vg_passaporte_metricas_fechadas.sql (KAN-1152).
-- Devolve a função passaporte_metricas_semanais ao acesso público, como era antes, e remove a porta com chave.
-- Depois de rodar, o agente Balaio Passaporte volta a chamar a função antiga com a chave anon.
-- Pode rodar mais de uma vez.

grant execute on function public.passaporte_metricas_semanais(date, date) to anon, authenticated;

drop function if exists public.passaporte_metricas_agente(text, date, date);

drop table if exists public.gostoso_chave_leitura;
