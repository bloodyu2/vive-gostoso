-- Métricas do Passaporte deixam de ser públicas (KAN-1152, 13/12/2026).
-- passaporte_metricas_semanais (KAN-1078) devolve contagens por negócio e era executável por anon e authenticated, ou
-- seja, por qualquer pessoa com a chave pública do site. Nenhum código do repositório a chama.
--
-- QUEM USA: o agente Balaio Passaporte (OpenBot), com a chave anon. Por isso há uma segunda porta,
-- passaporte_metricas_agente, que exige uma chave própria. A chave NÃO está aqui: o banco guarda só o sha256 dela, e a
-- tabela nasce vazia (a porta fica fechada para todos até o registro). Registro, fora do repositório:
-- A chave é gerada no PC (32 bytes aleatórios) e fica em arquivo fora de repositório, do cérebro e de conversa. Ela
-- nunca entra em SQL: o sha256 dela é calculado no PC e só o sha256 vai ao banco.
--   insert into public.gostoso_chave_leitura (nome, hash) values ('passaporte', '<sha256 em hex, calculado no PC>')
--   on conflict (nome) do update set hash = excluded.hash;
-- Volta: supabase/rollback/20261213210100_vg_passaporte_metricas_fechadas_reversao.sql

create table if not exists public.gostoso_chave_leitura (
  nome text primary key,
  hash text not null check (hash ~ '^[0-9a-f]{64}$')
);
alter table public.gostoso_chave_leitura enable row level security;
revoke all on table public.gostoso_chave_leitura from public, anon, authenticated;

create or replace function public.passaporte_metricas_agente(p_chave text, p_desde date default null, p_ate date default null)
returns table (
  semana_inicio date, semana_fim date, negocio_slug text, negocio_nome text, parceiro_do_clube boolean,
  status_clube text, vantagem_tipo text, validade date, limite_mensal integer, vantagem_no_ar_na_semana boolean,
  plaquinha_codigo text, plaquinha_em_campo boolean, vouchers_emitidos integer, vouchers_cancelados integer,
  vouchers_usados integer, taxa_uso_pct numeric, usos_registrados_na_semana integer, visitas_qr integer
)
language plpgsql stable security definer set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.gostoso_chave_leitura c
    where c.nome = 'passaporte' and c.hash = encode(sha256(convert_to(coalesce(p_chave, ''), 'UTF8')), 'hex')
  ) then
    raise exception 'chave de leitura inválida' using errcode = '42501';
  end if;
  return query select * from public.passaporte_metricas_semanais(p_desde, p_ate);
end $$;

revoke all on function public.passaporte_metricas_agente(text, date, date) from public, authenticated;
grant execute on function public.passaporte_metricas_agente(text, date, date) to anon, service_role;

revoke execute on function public.passaporte_metricas_semanais(date, date) from public, anon, authenticated;
