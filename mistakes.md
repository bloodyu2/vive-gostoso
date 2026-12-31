# Erros: Vive Gostoso

> Responde: **que erro não pode acontecer de novo?**
> Registrar antes de seguir sempre que algo falhar. Formato: data, o que aconteceu, e a regra que fica.

---

## 2026-12-24: `| tail` antes de `&&` escondeu teste vermelho e o commit saiu
**O que aconteceu:** `npx vitest run | tail -5 && ... git commit` commitou com `2 failed | 1152 passed`, porque o código de saída era o do `tail`. A rodada seguinte, sem mudança, passou 1193/1193; os nomes das falhas se perderam.
**Regra:** suíte vai para arquivo de log e o `exit` do próprio vitest decide; nunca encadear commit depois de um pipe.

## 2026-11-17: conferir tela no navegador com Supabase falso: CSP, porta e service worker
**O que aconteceu:** ao testar a aba Pedidos (KAN-907) sem tocar no banco de producao, o login do navegador nao saia. Tres causas seguidas: (1) a CSP (`connect-src`) so aceita `self` e o Supabase de producao, entao um Supabase falso em `127.0.0.1:54399` foi bloqueado; (2) um `next start` antigo ficou escutando em `[::]:3100` depois de o processo ser parado, e `localhost` abria ele (IPv6 primeiro) no lugar do servidor novo; (3) o `NEXT_PUBLIC_SUPABASE_URL` e gravado no bundle na hora do build, entao trocar a variavel exige `next build` de novo.
**Regra:** para conferir tela contra um servico falso, subir o falso na MESMA origem do site (proxy na frente do Next, `NEXT_PUBLIC_SUPABASE_URL` igual a origem do site e rebuild), olhar `netstat -ano` antes de culpar o codigo e desregistrar o service worker (PWA) do navegador de teste. `npm run build` chama `scripts/generate-sitemap.mjs` (precisa do Supabase real): para conferir so a compilacao, `npx next build`. O `next build` local parou duas vezes com um aviso de seguranca do Next (SecurityFatalError, exit 1) e passou na repeticao; `npm audit` confirma advisory moderado em 16.3.0 a 16.4.4 (GHSA-mfr8-8qww-v76h).

## 2026-11-17: UPDATE e DELETE negados pela RLS devolvem zero linhas, nao erro
**O que aconteceu:** o PostgREST responde 200 com lista vazia quando a RLS nega um UPDATE ou DELETE. Uma tela que so olha `error` mostra "Salvo" para uma gravacao que nao aconteceu.
**Regra:** escrita direta em tabela pede `select(...)` de volta e trata lista vazia como negado (`conferirLinhas` em `src/lib/pedidos/api.ts`, com teste que derruba o mutante). Para escrita sensivel preferir funcao RPC, que levanta `42501` de verdade.

## 2026-11-16: teste de regra de tempo que passa sem provar a regra
**O que aconteceu:** na fila da pergunta (KAN-896) a regra "pelo menos 12 horas" estava coberta por um teste verde, mas ao quebrar a regra de proposito o teste continuava verde: com o relogio real, a regra do dia civil anterior barrava o mesmo caso. Duas regras de tempo que se sobrepoem escondem uma a outra.
**Regra:** regra que depende do relogio tem o relogio como parametro (`p_agora`) e o teste fixa horas em que so uma das regras decide (23h de um dia, 09h do outro). Todo teste de regra e quebrado de proposito antes de ser aceito.
**Tambem:** nao ligar `node_modules` entre worktrees (ja estava registrado em 2026-09-24; foi desfeito antes de qualquer remocao). Cada worktree roda o proprio `npm ci`.

## 2026-11-15: upload com `upsert: true` volta 403 para o dono (conta nova nao envia foto)
**O que aconteceu:** o painel do negocio (capa, galeria e fotos de servico) enviava ao bucket `business-photos` com `upsert: true`. No Storage, upsert exige INSERT, SELECT e UPDATE, e o dono so tem INSERT, UPDATE e DELETE nesse bucket (o SELECT de dono saiu de proposito, o bucket e publico). Resultado medido com conta de teste: o mesmo envio, na mesma pasta, deu 200 sem `x-upsert` e 403 "new row violates row-level security policy" com `x-upsert: true`; a tela mostrava "Voce nao tem permissao para editar este negocio". Antes de testar com a conta real, tres sessoes olharam so as politicas no banco, que estavam certas para o dono, e a simulacao em SQL passou, porque ela nao reproduz o caminho do upsert da API.
**Regra:** envio ao Storage so com INSERT: sem `upsert`, caminho com carimbo de tempo e indice. Bug de upload se reproduz pela API do Storage com a sessao do usuario (cookie `sb-...-auth-token`), nao por SQL simulando o papel. `src/lib/envio-de-foto.test.ts` reprova `upsert: true` em `Perfil.tsx` e `photo-uploader.tsx`. Segundo defeito do mesmo caminho: a chave levava o nome original do arquivo, e acento, colchete ou emoji voltam 400 InvalidKey; o nome passa por `nomeSeguroDeFoto` (`src/lib/image-upload.ts`).
**Tambem:** DELETE pela API do Storage com a sessao do dono devolve 200 e lista vazia (nada apagado), porque apagar exige ver o objeto (SELECT). Foto de teste so sai com chave de servico.
**Build local:** com `NODE_ENV` do ambiente do agente o `next build` quebra em `/_global-error` ("reading 'useContext'"); `NODE_ENV=production npx next build --webpack` passa.

## 2026-11-08: elemento fixo novo na borda de baixo tem de conferir quem mais mora la
**O que aconteceu:** a barra de app do celular (PR #72) entrou colada embaixo, na mesma camada (z-50) do aviso de cookies, que vem depois no DOM. Quem ainda nao tinha respondido o aviso via a barra coberta e nenhum botao respondia ao toque. O QA do PR so olhou captura de tela e rota, nao o toque, e a captura ja vinha com o aviso fechado.
**Regra:** todo elemento `fixed` novo se confere com `document.elementFromPoint` no centro de cada controle, com o navegador SEM localStorage (visitante novo, aviso de cookies aberto), em 390 px com toque. Fixos que dividem a borda (barra, aviso, ShareFab, WhatsApp) se empilham de proposito, nunca por acaso de ordem no DOM.

## 2026-11-08: foto "que existe no deploy" nao e foto que o visitante ve
**O que aconteceu:** o teste `vitrine-imagens` so conferia que o arquivo existia e ficava no arquivo certo. Em lista horizontal no celular a foto `lazy` nao carrega fora da tela e o `BlurFade` deixava o cartao transparente; Mares e Apoie nem tinham foto e Participe usava foto de banco de imagem (confete).
**Regra:** foto de cartao em carrossel horizontal e `eager`; a conferencia de imagem e `naturalWidth > 0` com o carrossel rolado de ponta a ponta, nao so o arquivo no disco. Nunca foto de banco de imagem: so de Gostoso, e `public/images/events/*` e `public/images/blog/*` (varias de banco de imagem) nao servem de origem.

## 2026-11-08: arquivo estatico de public/ fora do matcher do proxy vira 404
**O que aconteceu:** o matcher do `proxy.ts` listava `sw.js` mas nao `swe-worker-*.js`, `workbox-*.js` nem o `googleXXXX.html` do Search Console; o next-intl os reescrevia para `/pt/...` e davam 404 (o `sw.js` ainda lista o swe-worker no precache).
**Regra:** arquivo novo na raiz de `public/` entra no matcher do proxy ou e conferido com `curl -I` na raiz em producao. `src/lib/proxy-matcher.test.ts` cobre os atuais.

## 2026-10-28: `scrollbar-none` nunca funcionou, por causa de camada
**O que aconteceu:** o `globals.css` tinha `* { scrollbar-width: thin }` fora de qualquer `@layer`. Regra sem camada ganha de qualquer utilidade do Tailwind v4 (que mora em `@layer utilities`), então `scrollbar-none` (e `[scrollbar-width:none]`) não escondiam nada. O comentário do arquivo já dizia que "o scrollbar continuava aparecendo onde o código achava que tinha escondido". Achado medindo `getComputedStyle(...).scrollbarWidth` (`thin`) no carrossel novo da home.
**Regra:** CSS global de elemento (`*`, `body`, `a`) entra em `@layer base`. Utilidade que "não pega" se confere pelo valor computado no navegador, não pela classe no HTML.

## 2026-10-28: upload no Storage pelo painel cai na raiz se a pasta não for criada a tempo
**O que aconteceu:** ao subir fotos em lote pelo painel do Supabase (criar pasta com o id do negócio e enviar), em 3 de 40 tentativas a pasta não abriu e o arquivo foi para a raiz do bucket. Duas vezes foi o primeiro arquivo logo após carregar a página.
**Regra:** esperar a página carregar (5 a 6 s), conferir `location.search` com `?path=<id>` antes de enviar e, no fim, rodar `select name from storage.objects where bucket_id = 'business-photos' and name not like '%/%'` para achar solto na raiz. Não renomear por SQL em `storage.objects` (a chave física não acompanha); apagar o arquivo errado e reenviar.

## 2026-10-28: o servidor de desenvolvimento lê e escreve no banco de produção
**O que aconteceu:** o `.env.local` aponta para o Supabase de produção. Testar o formulário de resgate com `npm run dev` criaria resgates e consentimentos reais.
**Regra:** fluxo que escreve no banco não se testa contra o servidor local com o `.env` normal. Subir o banco de teste local (PGlite com a migração, mini PostgREST) e trocar as variáveis só no processo do teste. Conferir o endereço do Supabase na aba de rede antes de apertar o botão.

## 2026-10-26: rota nova em app/[lang] não chega se o proxy tiver desvio para o prefixo
**O que aconteceu:** ao trocar o link curto das plaquinhas (`/p/NN`, antes um route handler fora de `[lang]`) por uma página em `app/[lang]/p/[codigo]`, o `/p/01` dava 404 em português e funcionava em `/en/p/01`. O `proxy.ts` tinha um desvio `pathname.startsWith('/p/')` (PR 51) que pulava o next-intl: sem o rewrite para `/pt/p/01`, o Next casava `p` como idioma. Procurei no layout e em `generateStaticParams` antes de olhar o proxy.
**Regra:** rota nova sob `app/[lang]` que responde sem prefixo precisa passar pelo next-intl. Antes de depurar a página, conferir o cabeçalho `x-middleware-rewrite` da resposta (`curl -D -`): se ele não existe, o desvio está no `proxy.ts`.

## 2026-10-07: o código da Edge Function no repositório não é o que está no ar
**O que aconteceu:** `supabase/functions/*` é implantado pelo Supabase, não pela Vercel. Um push na `master` não publica função nenhuma. A versão de `create-checkout-session` implantada tinha ficado cinco meses atrás da do repositório (sem a checagem de dono do negócio), e a do webhook também.
**Regra:** depois de alterar qualquer arquivo em `supabase/functions/`, reimplantar a função e conferir o conteúdo implantado contra o arquivo (a API do Supabase devolve o código). Pagamento é onde essa diferença custa mais.

## 2026-09-24: node_modules ligado entre worktree e checkout principal
**O que aconteceu:** no PR #23, o `node_modules` da worktree foi ligado (link) ao `node_modules` do checkout principal para rodar os testes. Ao remover a worktree com `git worktree remove --force`, o git seguiu o link e apagou parte do `node_modules` principal. Foi reinstalado com `npm ci` e nada foi perdido no repositório.
**Regra:** em worktree, rodar `npm ci` próprio, nunca ligar ao `node_modules` de outro checkout. Remover a worktree sem `--force`; se não sair limpo, investigar o motivo antes de forçar.

## 2026-09-23: Push direto na master é proibido
**O que aconteceu:** a regra nasceu do commit `b0c961f` no balaio-digital em 23/09/2026: outro agente empurrou direto na `main` de lá, sem PR e sem preview, e foi a produção.
**Regra:** Push direto na master é proibido, inclusive para agentes. Todo trabalho entra por PR com preview verde. Agente trabalha em worktree próprio, nunca no checkout principal.
**Observação:** o GitHub agora bloqueia: branch protection na master exige PR, check Vercel verde, vale para admins, sem force push e sem apagar a branch (ativado em 23/09/2026).

## 2026-09-27: e-mail do Victor no User-Agent de consulta ao Nominatim
**O que aconteceu:** ao conferir praias no OpenStreetMap, uma consulta ao Nominatim saiu com o e-mail do Victor no cabeçalho User-Agent (a política do Nominatim pede contato). Foram 7 requisições. As seguintes saíram só com o nome do projeto.
**Regra:** dado pessoal do Victor não vai em cabeçalho, URL ou corpo de serviço de terceiro sem ele pedir. Para o Nominatim, identificar o projeto (`vive-gostoso-mares/1.0`) basta.

## 2026-10-30: verificar no navegador com `next dev` mostra a pagina sem JavaScript
**O que aconteceu:** ao conferir o filtro da /clube com `next dev`, os botoes nao respondiam. A CSP do `proxy.ts` nao aceita `eval` (o relatorio `/api/csp-report` mostrou `blocked-uri: eval`), entao o bundle de desenvolvimento nunca hidrata; o HTML do servidor aparece e parece pronto. Alem disso o Turbopack do `next dev` nao resolve `next/font/google` neste projeto (o build usa `--webpack`).
**Regra:** conferir interacao de tela so com `npm run build` e `npx next start -p 3100` (com `NEXT_PUBLIC_SUPABASE_URL` e a chave publica anon no ambiente do processo). Antes de acreditar que um clique "nao funciona", conferir se houve hidratacao (`Object.keys(elemento)` com chave `__react`). Para 390 px reais no Chrome do Windows: proxy local que tira `x-frame-options` e a CSP, moldura com iframe de 390 px na mesma origem; a captura de tela so sai se a janela for redimensionada logo antes (`resize_window`), senao o CDP trava em 30 s.

## 2026-10-30: teste de varredura estourava 5 s com os testes de PGlite juntos
**O que aconteceu:** `numeros-de-produto.test.ts` le todos os arquivos de `src` e passou do prazo padrao do vitest quando rodou junto dos testes de PGlite (passava sozinho).
**Regra:** teste que varre o repositorio ou sobe PGlite declara o proprio prazo (`60_000` no `beforeAll`, `30_000` na varredura). Falha so no conjunto completo e sinal de prazo, nao de regra.

## 2026-11-26: contador por parceiro alimentado com a lista inteira da pagina (KAN-998)
**O que aconteceu:** a /clube chamava `gostoso_club_registrar_vistas` uma vez por visita com os ids de todos os parceiros. A funcao do banco estava certa (soma 1 por id), o chamador e que mandava a lista toda. De 26/10 a 26/11 todo parceiro ficou com o mesmo n por dia, e o painel do dono mostrava esse numero como "vezes que viram a vantagem". Os testes do banco passavam porque so testavam a funcao, nunca o chamador.
**Regra:** contador por entidade so e alimentado com a entidade que o usuario de fato viu ou tocou. Todo contador novo leva um teste do chamador com tres entidades e uma so vista, e um conferidor no banco que compara o n entre entidades (todas iguais no mesmo dia e sinal de defeito).

## 2026-12-31: gesto de rolagem do CDP não move nada e parece defeito da tela (KAN-1296)
**O que aconteceu:** `Input.synthesizeScrollGesture` com toque não moveu nem a rolagem vertical da página no Chrome do Windows, e a caixa que rola foi lida como quebrada.
**Regra:** para provar rolagem por toque, arrastar com `Input.dispatchTouchEvent` (início, vários movimentos, fim) e conferir o medidor no ar antes do conserto, onde ele tem que reprovar.
