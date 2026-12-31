-- KAN-1251: capa "sem carro" v3 (foto de Rafael Pazini, Unsplash) nos tres idiomas. NAO APLICADO.
-- ORDEM: aplicar so DEPOIS do deploy de producao READY com os tres PNGs em /blog-capas
-- (conferir o md5 de cada URL antes). Aplicado antes, o blog aponta para um arquivo que ainda nao existe.
-- Cada linha so muda se ainda tiver a capa antiga (rota /api/og/blog-sem-carro): capa editada a mao depois fica como esta.
-- A rota /api/og/blog-sem-carro continua no codigo; a volta (arquivo -volta.sql) so reaponta o cover_url para ela.
-- md5 dos PNGs: pt a40fb3e2b9dbe8baef683ac48b2be448, en 8501ed4734533e2833ea3dd94c1d5e99, es 7b645f6f73455dcf67eb60984ad58d3c.

update public.gostoso_blog_posts
   set cover_url = 'https://www.vivegostoso.com.br/blog-capas/sem-carro-pt.png'
 where slug = 'sao-miguel-do-gostoso-sem-carro'
   and cover_url = 'https://www.vivegostoso.com.br/api/og/blog-sem-carro?lang=pt';

update public.gostoso_blog_posts
   set cover_url = 'https://www.vivegostoso.com.br/blog-capas/sem-carro-en.png'
 where slug = 'sao-miguel-do-gostoso-without-a-car'
   and cover_url = 'https://www.vivegostoso.com.br/api/og/blog-sem-carro?lang=en';

update public.gostoso_blog_posts
   set cover_url = 'https://www.vivegostoso.com.br/blog-capas/sem-carro-es.png'
 where slug = 'sao-miguel-do-gostoso-sin-coche'
   and cover_url = 'https://www.vivegostoso.com.br/api/og/blog-sem-carro?lang=es';

-- Conferencia: deve listar 3 linhas com o PNG novo.
-- select slug, cover_url from public.gostoso_blog_posts where slug in ('sao-miguel-do-gostoso-sem-carro','sao-miguel-do-gostoso-without-a-car','sao-miguel-do-gostoso-sin-coche');
