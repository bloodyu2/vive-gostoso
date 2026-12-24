-- Volta de 2026-12-24-capa-sem-carro-v3.sql (KAN-1251). NAO APLICADO.
-- Devolve o cover_url dos tres posts para a rota de codigo /api/og/blog-sem-carro (que nao foi removida).
-- So volta a linha que ainda aponta para o PNG v3; capa editada a mao depois fica como esta.
-- Os PNGs em public/blog-capas podem ficar no repositorio: nada os usa depois da volta.

update public.gostoso_blog_posts
   set cover_url = 'https://www.vivegostoso.com.br/api/og/blog-sem-carro?lang=pt'
 where slug = 'sao-miguel-do-gostoso-sem-carro'
   and cover_url = 'https://www.vivegostoso.com.br/blog-capas/sem-carro-pt.png';

update public.gostoso_blog_posts
   set cover_url = 'https://www.vivegostoso.com.br/api/og/blog-sem-carro?lang=en'
 where slug = 'sao-miguel-do-gostoso-without-a-car'
   and cover_url = 'https://www.vivegostoso.com.br/blog-capas/sem-carro-en.png';

update public.gostoso_blog_posts
   set cover_url = 'https://www.vivegostoso.com.br/api/og/blog-sem-carro?lang=es'
 where slug = 'sao-miguel-do-gostoso-sin-coche'
   and cover_url = 'https://www.vivegostoso.com.br/blog-capas/sem-carro-es.png';
