-- Volta de 2026-12-24-traducoes-bate-volta-criancas.sql (KAN-1249). NAO APLICADO.
-- Volta completa = este arquivo E o revert do commit que pos os dois grupos em src/data/blog-traducoes.json
-- (senao /en e /es dos dois posts em portugues continuam redirecionando para enderecos que passam a dar 404).
-- ORDEM: rodar o passo 1 ANTES de publicar o revert. Com o codigo revertido e as linhas ainda publicadas,
-- o site nao conhece os grupos e lista as versoes em en e es no blog em portugues.
-- Os posts em portugues nao sao tocados: a ida nao mexe neles.

-- Passo 1: tirar do ar as quatro versoes (nada e apagado).
update public.gostoso_blog_posts set is_published = false
 where slug in ('day-trips-from-sao-miguel-do-gostoso','excursiones-de-un-dia-desde-sao-miguel-do-gostoso',
                'sao-miguel-do-gostoso-with-kids','sao-miguel-do-gostoso-con-ninos');

-- Passo 2, opcional (descomentar): remover as quatro linhas criadas pela ida. So sai a linha cujo texto
-- ainda e o da ida; o que alguem editou depois fica. O texto continua guardado no arquivo da ida.

-- delete from public.gostoso_blog_posts
--  where is_published = false
--    and (slug, md5(replace(content, chr(13), ''))) in (
--      ('day-trips-from-sao-miguel-do-gostoso', 'd4a5b8f2aeda9fdfc680e2d6aefd83e5'),
--      ('excursiones-de-un-dia-desde-sao-miguel-do-gostoso', '0faac9c9be6bdbb1e7ec6d0449c23df4'),
--      ('sao-miguel-do-gostoso-with-kids', '726b33aa008039e8a06e3ea2e0eb35e1'),
--      ('sao-miguel-do-gostoso-con-ninos', 'a12919834f4729e22a4420314c796883'));
