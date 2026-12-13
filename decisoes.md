# Decisões — Vive Gostoso

> Responde: **por que estamos construindo assim?**
> Decisão registrada aqui não se rediscute sem motivo concreto novo. Rediscutindo, escreva o motivo e a data embaixo da original, não apague.

---

## A branch padrão é `master`, não `main`
**Por quê:** herança do início do projeto.
**Consequência:** todo script, workflow e comando precisa usar `master`. Errar isso é o jeito mais fácil de fazer um push sumir.

## Toda migração que cria tabela nova precisa de grants explícitos
**Decisão:** template obrigatório em qualquer migração que crie tabela em `public`:
```sql
grant select on public.<tabela> to anon;
grant select, insert, update, delete on public.<tabela> to authenticated;
grant all on public.<tabela> to service_role;
```
**Por quê:** depois de outubro de 2026 tabela nova não é mais exposta automaticamente, e o supabase-js devolve 42501.
**Ajuste permitido:** tabela interna pode não precisar de `anon`. O resto não se negocia.

## `gostoso_is_admin()` existe para evitar recursão em RLS
**Decisão:** função `sql`, `SECURITY DEFINER`, `search_path = public`, que devolve true quando o `auth.uid()` corrente é admin.
**Por quê:** as policies de `gostoso_profiles` precisariam consultar a própria tabela, o que gera recursão infinita.
**Cuidado que veio junto:** `EXECUTE` revogado de `anon` e `public`, só `authenticated` chama. E toda policy `cmd=ALL` que a invoca precisa de `to authenticated` explícito, senão quebra com 42501 em consulta anônima.

## Elevação de privilégio é bloqueada por trigger, não só por policy
**Decisão:** triggers `SECURITY DEFINER` em `gostoso_profiles` e `gostoso_businesses` impedem que o próprio usuário mude `role`, `auth_user_id`, `plan`, `is_featured`, `is_verified`, `display_order`, `stripe_*` e `plan_expires_at`. Insert força valores seguros. Só admin sobrescreve.
**Por quê:** policy sozinha protege a linha, não protege o campo. Auditoria de maio de 2026.
**Onde:** migrations `20260514_security_audit_2026_05.sql` e `20260514_security_hardening_followup.sql`.

## Edge Function de pagamento valida a origem
**Decisão:** `create-checkout-session` e `create-donation-session` conferem o header `Origin` contra lista fixa: `vivegostoso.com.br`, `www.vivegostoso.com.br` e previews da Vercel.
**Por quê:** impedir que domínio externo dispare cobrança usando a nossa função.

## PIX foi removido
**Decisão:** aceitar cartão e boleto, não PIX.
**Por quê:** não está ativado na conta Stripe.
**Se for reativar:** é decisão comercial, não técnica. Registrar aqui com a data.

## Link de WhatsApp sempre pelo helper
**Decisão:** usar `buildWhatsAppLink` de `src/lib/whatsapp.ts`, formato `wa.me/55DDDNUMERO?text=...`.
**Por quê:** montar URL à mão já produziu link quebrado em produção. O helper é o único caminho.

## Cadastro do público entra desativado
**Decisão:** serviço e vaga entram com `is_active = false` e um humano aprova.
**Por quê:** é guia de cidade pequena. Uma publicação ruim custa reputação e não tem como desfazer na cabeça de quem viu.

## Idioma por URL, não por cookie nem por detecção
**Decisão:** `/en/...` e `/es/...`, com `hreflang`.
**Por quê:** é o único formato que o buscador entende e que permite compartilhar link na língua certa.

## Bucket público, com upload verificado
**Decisão:** `business-photos` e `gostoso` são `public = true`, servindo por CDN sem RLS. As policies amplas de SELECT foram removidas.
**Por quê:** foto de negócio é conteúdo público, e RLS em cima disso só custa desempenho.
**A trava está no upload:** ownership conferido por `storage.foldername(name)[1]` casado com `gostoso_businesses.id`, limite de 5 MB, e mime type restrito a jpeg, png e webp, mais svg no bucket `gostoso`.

## O contador de associados sai, os selos ficam
**Decisão de Victor em 17/09/2026.**
**O que aconteceu:** a página do fundo mostrava "0 negócio associado" ao lado de cartões com selo de associado e de destaque. Zero associado com selo de associado na mesma tela se contradiz.
**Decisão:** tirar o contador e manter os selos. Os selos ficam como cortesia de pré-lançamento.
**Por quê:** o número verdadeiro hoje é zero, e nenhum número inventado entra no lugar. O que sai, sai.
**Consequência:** `fund.raised_month` e `fund.raised_month_plural` não existem mais em nenhum idioma, `FundHero` não recebe contagem e `useAssociadosCount` foi removido. Voltar a mostrar contagem de associados é decisão comercial nova, e se registra aqui com a data.

## Tábua de marés: fonte, estação, praias e cache (27/09/2026)
**Ordem do Victor de 27/09/2026.** Página `/explore/mares` e uma por praia.

**Fonte: PDF da Marinha, plano A.** As Tábuas de Maré do CHM/DHN de 2026 baixam direto de `assets.marinha.mil.br` (a página `www.marinha.mil.br/chm/tabuas-de-mare-6` fica atrás de um desafio Cloudflare, e ninguém resolve desafio por robô). O PDF do Porto de Natal tem camada de texto limpa; a extração é por posição (x, y) e foi conferida em 17 dias espalhados pelo ano, contra uma renderização independente do mesmo PDF (poppler). Plano B (WorldTides, Stormglass) não foi preciso. A edição de 2027 não estava publicada em 27/09/2026.

**Estação: Porto de Natal (COM3DN) para todas as praias, como a ordem pede.** Distâncias em linha reta, das coordenadas do OSM às do cabeçalho de cada PDF:

| Praia | Porto de Natal | Porto de Guamaré |
|---|---|---|
| Cardeiro, Xêpa, Santo Cristo | 86 km | 76 a 77 km |
| Maceió | 87 km | 75 km |
| Tourinhos | 92 km | 68 km |
| Marco (Pedra Grande) | 101 km | 58 km |

Guamaré fica mais perto de todas. Natal ficou por três motivos: é a estação que a ordem define; a tábua de Natal usa 90 componentes harmônicas e a de Guamaré, 24; e Guamaré é um porto de estuário, com a maré deformada pela plataforma rasa. **Cuidado registrado:** em 01/01/2026 a mesma maré chega a Guamaré de 37 a 72 minutos depois de Natal. Gostoso fica entre as duas, então a diferença real na praia pode passar de "alguns minutos". O aviso da página continua o que a ordem pediu; medir a maré no Cardeiro em alguns dias e comparar é o jeito de saber o tamanho do erro.

**Praias.** Entraram as seis que o OpenStreetMap confirma (ids de 27/09/2026): Xêpa (relation 2115892), Cardeiro (2115893), Maceió (2115894), Santo Cristo (2115895), Tourinhos (node 11643248075; o município confirmado por geocodificação reversa) e Praia do Marco (node 13535219738, Pedra Grande). As dicas são as da ordem do Victor, nos três idiomas. Ficaram de fora Praia do Amor, Zé Martins, Minhoto e Malhada: nenhuma existe no OSM, e a única fonte achada para o Minhoto o põe em Guamaré, não em Touros. O texto de `/conheca` põe o Minhoto e a Praia do Amor em Gostoso; isso não foi mexido e fica para conferir.

**Melhor horário.** Cardeiro, Xêpa e Maceió pela maré baixa, Tourinhos pela alta. Santo Cristo e Marco ficam sem janela: a dica diz que a maré muda o spot e o acesso, mas não diz qual maré é a boa, e inventar isso seria pior que não dizer. Janela = faixa de 15% da variação em torno do extremo (cerca de 1h30 para cada lado), cortada em 6h-18h.

**Cache.** O HTML do site inteiro é dinâmico (o nonce de CSP do `proxy.ts` é gerado por requisição), então o `revalidate = 3600` da página não tem efeito hoje. Quem guarda por 1 h é o cache de dados do Next na leitura do Supabase (`fetchComCache` em `src/lib/mares/consulta.ts`). "Hoje" e "agora" são calculados a cada visita em America/Fortaleza. Se um dia a página virar estática, os rótulos "Hoje/Amanhã" precisam passar a ser calculados no cliente.

**Grants.** A migração segue o template obrigatório (inclusive escrita para `authenticated`), mas não há policy de insert, update ou delete: só a service role escreve. Teste em `src/lib/mares/rls-mares.test.ts`, com PGlite.

**Imagem de compartilhamento.** Usa a fonte padrão do `next/og`. Os recortes de Fraunces e Jakarta do projeto não cobrem dígitos e letras do card, e baixar recortes novos do Google Fonts não estava autorizado nesta ordem. Pendência: gerar os recortes e trocar.

## Tábua de marés, rodada 2: Guamaré como principal, Natal como reserva (27/09/2026)
**Ordem do Victor de 27/09/2026.** Reescreve a parte "Estação" da decisão anterior; o resto continua valendo.

**Troca.** As praias de São Miguel do Gostoso e Pedra Grande passam a usar o Porto de Guamaré como estação principal e o Porto de Natal como reserva. **Motivo:** Guamaré fica mais perto de todas elas (58 a 77 km, contra 86 a 101 km de Natal), e a maré de lá chega de 37 a 72 minutos depois da de Natal (medido em 01/01/2026, conferido em teste). Com Natal, a hora na praia podia errar em mais de "alguns minutos".

**Fallback por dia.** Se a principal não tem nenhuma maré num dia, aquele dia inteiro vem da reserva e a tela diz "Hoje com dados do Porto de Natal" (ou o nome do dia). Nunca se misturam as duas estações no mesmo dia. Código: `combinarEstacoes` em `src/lib/mares/semana.ts`. Enquanto Guamaré não estiver no banco, todas essas praias mostram Natal com o aviso.

**Código da estação.** O PDF de Guamaré não traz código (o de Natal traz COM3DN). Gravado como `GUAMARE` em `gostoso_mares.estacao`. A tabela não precisou de migração. Não achei o link direto do PDF de Guamaré em `assets.marinha.mil.br` sem passar pela página da Marinha (que fica atrás de desafio Cloudflare); o importador usa a cópia em `scripts/mares/fontes/guamare-2026.pdf`, trazida na rodada 1, e aponta a página do CHM como URL.

**Conferência.** 15 dias lidos à mão de `pdftotext -layout` do mesmo PDF, nas três páginas, nas duas metades de cada mês, com dias de três marés e uma altura negativa (18/04, -0,02 m). Visto falhando com um valor trocado antes de ser aceito.

**Praias de Touros usam Natal como principal (desvio conservador da ordem).** A ordem pede Guamaré para todas, pelo motivo de ser a mais perto. Nas praias de Touros isso se inverte: Perobas 61 km de Natal e 103 km de Guamaré, Carnaubinha 67 e 98, Farol do Calcanhar 74 e 92, Cajueiro 76 e 90. Segui o motivo da ordem (estação mais perto): Natal principal, Guamaré reserva. Trocar é mudar dois campos por praia em `src/data/praias-mares.ts`; o teste "a principal é a estação mais perto" vai reclamar.

**Aviso de 2027.** O aviso do admin agora sai uma linha por estação, para a edição de 2027 entrar para as duas.

**Praias novas.**
- Praia do Amor (corrigido em 08/10/2026): é de Pipa (Tibau do Sul), não de Gostoso. Saiu da tábua de marés, de `/conheca`, do guia de praias e dos textos do blog em pt, en e es; `/explore/mares/praia-do-amor` redireciona (301) para `/explore/mares`. O texto original de junho (post "8 melhores praias") e o `/conheca` descreviam como sendo de Gostoso a praia de Pipa (falésias coloridas); a entrada na tábua veio em 27/09 e as versões en e es em 08/10 herdaram o erro. Pipa continua citada nos posts de comparação, no contexto certo.
- Minhoto, Zé Martins e Malhada: ficam em São Miguel do Gostoso por decisão do Victor (a Praia do Amor saiu desta lista, ver acima). Nem o conteúdo do site nem fonte aberta dão coordenada delas (o OSM não tem nenhuma das quatro na caixa -5,30 a -5,00 / -35,85 a -35,30), então entram sem lat/lon: sem distância na tela e sem `geo` no JSON-LD. Sem fonte, sem dica.
- Touros, coordenadas anotadas à mão: Perobas (OSM node 7008783807, -5,25216 / -35,39490), Carnaubinha (OSM node 7008783806, -5,21472 / -35,43533), Praia do Cajueiro (OSM way 634307639, natural=beach, -5,15449 / -35,50297), Praia do Farol do Calcanhar (Wikipédia, "Farol do Calcanhar", 5°09′40″ S 35°29′11″ O, e OSM node 1181442129). O município de todas vem do verbete "Touros" da Wikipédia, que lista Perobas, Carnaubinha, Calcanhar e Cajueiro.
- Dados do OSM (ODbL) lidos por uma consulta Overpass por caixa geográfica (natural=beach, place e nomes com "Praia", "Farol" ou "Parrachos"), sem busca por nome em geocodificador e sem dado pessoal em cabeçalho. Nominatim não foi usado.
- **Dica de Perobas**, fonte: a ordem do Victor ("parrachos, passeio de barco que depende da maré baixa") e o guia Mala de Aventuras, https://www.maladeaventuras.com/parrachos-de-perobas/ (os parrachos "só aparecem de verdade durante a maré baixa"). Carnaubinha, Farol do Calcanhar e Cajueiro entram sem dica.
- **Ficaram de fora:** Praia de Carnaúba (nenhum registro achado no OSM nem na Wikipédia) e Praia de Garças (a Wikipédia a lista em Touros, mas o OSM só tem ruas com esse nome; sem coordenada da praia).

**Seletor por município.** Ordem: São Miguel do Gostoso, Touros, Pedra Grande. A lista "Hoje nas praias" segue os mesmos grupos.

**Sitemap.** O gerador passa a ler os slugs de `src/data/praias-mares.ts` (`scripts/mares-slugs.mjs`), em vez da lista repetida à mão.

## Vitrine na home, Explore como índice e pontos no mapa (27/09/2026)
**Ordem do Victor de 27/09/2026.** Branch `feat/vitrine-explore-mapa`.

**Vitrine no lugar da grade de verbos.** A home tinha, logo abaixo da dobra, uma grade com sete verbos (COME, FIQUE...). A vitrine nova cobre os mesmos links e mais (marés, transfer, blog, conheça), então ela ocupa o lugar da grade em vez de somar um segundo bloco com os mesmos destinos. As chaves `home.verbs_*` ficaram nos JSON sem uso. A vitrine é server component (`src/components/home/vitrine.tsx`), passada para a `Home` (client) como prop.

**Abas.** A ordem cita VIVE, mas não existe rota `/vive`: a home faz esse papel e ficou sem cartão. "Eventos" é a aba PARTICIPE (não há lista de eventos fora de `/participe`), um cartão só. CONTRATE existe no menu e entrou. Guarda: `src/lib/explore/vitrine.test.ts` compara com as pastas de `app/[lang]`.

**Número de praias.** O texto do cartão das marés lê `PRAIAS_MARES.length` (14 hoje). Não é número escrito à mão.

**Maré de hoje fora da página de marés.** Home e Explore leem o Cardeiro por `carregarSemana('cardeiro')`, que passa pelo mesmo `fetchComCache` (1 h) da página de marés. O `revalidate` da página continua sem efeito por causa do nonce de CSP. Sem dado, o cartão aparece sem a linha da maré.

**Explore virou índice; o mapa foi para `/explore/mapa`.** Antes `/explore` era só o mapa, com o H1 escondido (`sr-only`) porque o mapa não roda no servidor. Agora `/explore` é uma página de servidor com H1 visível, a tábua com a maré de hoje, as 14 praias (cada uma leva à maré dela) e links para mapa, passeios, conheça, eventos e transfer. `/explore/mapa` tem H1 e introdução visíveis, o mapa e a lista dos pontos em HTML. Menu: "Explore" (praias, marés e mapa), "Mapa" e "Marés" no grupo Descobrir; as Marés já estavam no menu e no rodapé.

**Pontos do mapa, fontes (consultas de 27/09/2026, Overpass por caixa geográfica e nome, User-Agent `vive-gostoso-mapa/1.0`, sem e-mail; Nominatim não usado):**
- Pitaya Exclusive Residence, São Miguel do Gostoso: -5.1348262, -35.5888442, do link do Google Maps publicado na página oficial https://pitayaexclusive.com.br/ (o OSM não tem o condomínio).
- Vila Galé Touros, Touros: OSM way 565827692 (tourism=hotel), centro -5.2269785, -35.4152524.
- Farol do Calcanhar, Touros: OSM node 1181442129 (man_made=lighthouse), -5.1611122, -35.4865404; município e descrição (62 m, visita aos domingos das 14h às 17h) na Wikipédia, "Farol do Calcanhar".
- Praias da tábua com coordenada (10): as mesmas coordenadas e ids já registrados na decisão da tábua (OSM e Wikipédia).
- **Ficaram fora:** Caju Paradise e Cajueiro Boulevard (a página oficial cajuparadise.com.br dá só o endereço, "Cajueiro Boulevard, BR-101 Km 3, Touros", e transformar endereço em coordenada seria geocodificar; o OSM não tem nenhum dos dois). Marco Colonial de Touros (a Wikipédia, verbete "Marco Colonial de Touros", diz que fica na divisa de São Miguel do Gostoso e Pedra Grande, na Praia do Marco, mas não dá coordenada, e o OSM não tem o marco; o "Marco Zero BR 101" do OSM, em Touros, é outra coisa, o marco da rodovia, e não foi usado). A Praia do Marco está no mapa, com a dica do marco histórico. As 4 praias da tábua sem coordenada (Minhoto, Praia do Amor, Zé Martins, Malhada) também ficam fora.
- Farol do Calcanhar aparece duas vezes, como praia (da tábua) e como ponto histórico: as coordenadas ficam a cerca de 10 m uma da outra. Mantido, porque são duas coisas (a praia leva à maré, o farol é o ponto histórico).

**"Como chegar"** abre `google.com/maps/dir/?api=1&destination=lat,lon`: rota pela coordenada, sem busca por nome.

**JSON-LD.** WebSite sem SearchAction: a busca do site é um modal e não há URL de resultado (a SearchAction antiga apontava para `/explore?q=`, que nunca leu o `q`). Home: ItemList da vitrine. Explore: CollectionPage, BreadcrumbList, ItemList. Mapa: BreadcrumbList e ItemList com Beach (praias), TouristAttraction (farol) e Place (empreendimentos), com geo. Marés: Dataset com a Marinha como `creator` e as duas tábuas em `isBasedOn`. Validador local em `src/lib/explore/validar-json-ld.ts`, visto reprovando casos errados.

**Imagem de compartilhamento** da home e do Explore em `app/api/og/[rota]` (rota de API, não `opengraph-image.tsx`, porque o arquivo de metadados vale para as rotas filhas e cobriria o card de cada praia). Fonte padrão do `next/og`, como no card das praias.

**Blog.** Posts ficam no banco; o link para a maré sai na renderização (`praiasCitadas` em `src/lib/explore/praias-citadas.ts`), sem gravar nada. Nomes curtos que são palavra comum ou outro lugar (marco, amor, Maceió, malhada, cajueiro) só contam com o nome inteiro ("Praia do Marco").

**CSP.** `connect-src` ganhou `https://*.tiles.mapbox.com`, que o Mapbox GL usa para buscar tiles. Nenhuma outra origem nova.

**Sitemap.** Páginas fixas saíram do gerador para `scripts/paginas-sitemap.mjs` (o teste importa sem gerar). Entra `/explore/mapa` (0.7); `/explore/mares` sobe para 0.95, acima de todas as fixas menos a home.

## Post da tábua de marés, /bio do Instagram e vitrine (27/09/2026)
**Ordem do Victor de 27/09/2026, Parte A.** Branch `feat/blog-bio-vitrine`. Push, PR, deploy e gravação no banco ficaram com o Victor.

**Post em três idiomas sem migração.** `gostoso_blog_posts` não tem coluna de idioma (esquema lido pelo MCP em 27/09/2026). Cada idioma é uma linha com slug próprio: `tabua-de-mares-sao-miguel-do-gostoso` (pt), `tabla-de-mareas-sao-miguel-do-gostoso` (es), `tide-table-sao-miguel-do-gostoso` (en). O mapa `src/data/blog-traducoes.json` liga as três: `hreflang`, redirecionamento 308 quando o slug é aberto no idioma errado, `inLanguage` no BlogPosting, e lista, relacionados e sitemap mostrando cada versão só no idioma dela. Posts sem grupo continuam como antes (o mesmo texto em pt nas três URLs).

**SQL em duas partes.** `scripts/blog/2026-09-27-tabua-de-mares.sql`: a parte 1 grava as três linhas com `is_published = false` (`where not exists`, idempotente, nenhum post existente tocado); a parte 2, comentada, publica só esses três slugs e deve rodar depois do deploy READY na master. Motivo: o código em produção antes do deploy não conhece o mapa e listaria as três versões no blog em pt.

**Categoria.** A tabela não tem categoria, só `tags`. Tags do post: `marés`, `tábua de marés`, `dicas`, `são miguel do gostoso` (es e en traduzidas). Nenhuma delas cai no `MODULO_POR_TAG`, então o rodapé do post leva ao Explore, o destino mais próximo de "Explore ou Dicas".

**Capa.** Rota `/api/og/blog-mares?lang=xx` (título, curva de maré, design system), sem upload no Storage. Fonte padrão do `next/og`, como as outras.

**Links do texto.** `/explore/mapa` não mostra o Cajueiro Boulevard (ficou fora do mapa por falta de coordenada, decisão anterior): o link do Boulevard foi trocado por `https://www.cajuparadise.com.br/pt`, como a ordem manda. Nas versões es e en, `/es` e `/en` do Caju (as duas responderam 200 em HEAD em 27/09/2026). O link da Gostosense (`/passeios/perobas-de-buggy`) responde 308 para `/pt/turismo/perobas-de-buggy`, que dá 200: mantido como a ordem escreveu. O link da Marinha responde 403 ao HEAD (desafio Cloudflare, já registrado); mantido.

**Links para o post só depois de publicado.** Vitrine, /bio, marés (índice, Cardeiro, Perobas) e Explore consultam `postPublicado` (cache de 1 h). Antes do SQL, nenhum desses links aparece e a URL do post dá 404.

**/bio: Instagram em vez de etiqueta NFC.** A página tinha sido refeita em 06/09/2026 para a tag NFC. A ordem nova a trata como link da bio do Instagram e manda a estrutura. Segui a ordem; o vCard (`contato.vcf`) e o WhatsApp continuam numa linha pequena acima do rodapé, para a etiqueta que já existe não perder o uso. "Cadastre seu negócio" aponta para `/cadastre`, o destino do cabeçalho. O WhatsApp é o único link sem UTM (é externo). A rota continua dinâmica por causa do nonce de CSP; a maré e o post vêm do cache de 1 h. Título e descrição da página ("Contato") não mudaram: pendência para o Victor.

**Vitrine.** Contagem 0 ou 1 usa a frase sem número. As bolinhas só indicam a posição (onze alvos de 44 px não cabem numa tela de 360 px); a navegação é pelas setas ou arrastando. Imagens: as de `public/images` que casam com o cartão; COME, CONTRATE e APOIE ficaram com ícone grande sobre cor suave. Frase limitada a 48 caracteres, com teste, em vez de corte com reticências.

**remove-ai-marks.** O serviço local da skill (`127.0.0.1:8765`) estava fora do ar e a skill proíbe limpeza local. No lugar, o teste `src/lib/blog/post-mares.test.ts` reprova Unicode invisível e travessão no SQL. A reescrita estatística (camada B) não foi feita, porque a ordem pede o texto do post literal. A capa é PNG gerado pelo `next/og` a cada pedido, sem metadado de IA.

## Visibilidade do negócio: leitura pública exige `active` e `is_published` (07/10/2026)
**Decisão:** a política pública de `gostoso_businesses` lê só linha com `active = true` e `is_published = true`. O dono vê os próprios negócios pela política de dono. `is_published` é do dono (publicar e despublicar o próprio negócio); `active` é do admin, e o trigger `gostoso_guard_business_update` o mantém como estava quando quem grava não é admin.
**Consequência:** o admin publica e despublica as duas colunas juntas (`src/lib/negocio-visibilidade.ts`), para a decisão dele valer sobre a do dono. Rascunho não abre em `/negocio/[slug]` nem aparece na busca. Colunas `stripe_*` de `gostoso_businesses` são legíveis só pela service role; coluna nova na tabela precisa de grant explícito para `authenticated` e `anon`. Gravações do público (avaliação, vaga, serviço, transfer, evento) têm tetos de tamanho na política de INSERT (migração `20261007034448`).

## Velocidade: cache de dados em vez de ISR, nonce de CSP mantido (KAN-463, 29/09/2026)
**Ordem do Victor de 29/09/2026 (KAN-463), mesmo metodo da Acalanto (KAN-462).** Branch `perf/kan-463`, saida de `origin/dev` (1f80d4e, mesma arvore da `origin/master` 2fa7229). Push, PR, deploy e medicao no ar ficaram com o Victor.

**O nonce de CSP fica, e o HTML continua dinamico.** O `proxy.ts` gera nonce por requisicao (KAN-347), e a documentacao do Next 16 (`content-security-policy.md`) e clara: com nonce, toda pagina e renderizada por requisicao e ISR fica desligado. As duas saidas para ter HTML em cache foram descartadas:
- Voltar `'unsafe-inline'` ao `script-src` desfaz o achado VGO-09 da auditoria. E afrouxar seguranca, e a ordem nao autoriza.
- CSP por hash com o SRI experimental do Next (`experimental.sri`): cobre os arquivos `.js`, mas nao os scripts inline `self.__next_f.push(...)` que o Next escreve em cada pagina, com conteudo diferente por pagina. Sem `'unsafe-inline'` nem nonce, eles seriam bloqueados e a hidratacao morreria. E experimental. Fica de fora.

**O que entrou no lugar: cache da leitura do banco.** `src/lib/supabase/publico.ts`: cliente anonimo, sem cookie, com `fetch` em `next: { revalidate: 300, tags: ['vitrine'] }`. Todas as leituras de servidor das paginas publicas passam por ele (home, `queries.ts`, `build-queries.ts`, contrate, transfer). Resultado para o visitante anonimo e o mesmo de antes: mesma chave anon, mesma RLS. Quem esta logado passa a ver nas paginas publicas a mesma versao do anonimo (antes o cliente com cookie podia, em tese, trazer linha que so o dono ve; todas as consultas ja filtravam `active`/`is_published`). Guarda: `src/lib/supabase/cache-publico.test.ts` reprova `lib/supabase/server` ou `next/headers` em `app/[lang]` (visto falhando).

**Revalidacao sob demanda.** O cliente do navegador (`src/lib/supabase.ts`) avisa `POST /api/revalidar` depois de gravacao bem-sucedida no REST de quem tem cookie de sessao; a rota confere a sessao no servidor (401 sem ela) e limpa as tags `vitrine` e `gostoso_businesses` com `expire: 0`. Ficou no fetch do cliente, e nao em cada tela, para pegar toda gravacao, inclusive as futuras. Gravacao por fora do site (SQL, painel do Supabase) aparece em ate 5 minutos; mares e post publicado continuam com 1 h, como ja eram.

**Regiao:** `vercel.json` so com `"regions": ["gru1"]`. Sem rotas nem headers: o `vercel.json` com rota catch-all quebrou o build em 06/2026 (2ea047f).

**Imagens.** `SafeCoverImage` manda foto do Storage publico por `/_next/image` (larguras 640 e 1080, poucas de proposito, porque cada combinacao conta como transformacao na Vercel). Se o otimizador falhar, a mesma tag tenta a URL original antes de cair na capa tipografica. Unsplash e `/images` nao mudaram.

**Fonte.** Fraunces e Plus Jakarta Sans passaram a ser servidas pelo proprio site com `next/font/google` (baixadas no build), no lugar da folha do Google Fonts no `<link>` e do `@import` no `globals.css`, que bloqueavam a primeira pintura (0,96 s no Lighthouse de producao) e abriam dois dominios. Mesmas familias, com o eixo `opsz` e os estilos normal e italico; o nome da familia no CSS continua "Fraunces" e "Plus Jakarta Sans". Os tokens `--font-display` e `--font-sans` leem `--font-fraunces` e `--font-jakarta`. O `preload` do next/font nao saiu no HTML neste build com `--webpack` (o `next-font-manifest.json` vem vazio); ficou anotado, o ganho medido veio de tirar a folha externa. Nos testes, `next/font/google` e trocado por `src/test/next-font-google.ts` (alias no `vitest.config.ts`).

**Primeiros cartoes das listas.** A foto do primeiro cartao era o LCP de `/come` no celular e saia com `loading="lazy"`. `BusinessGrid` passa `acimaDaDobra` aos primeiros cartoes (2 na lista, 3 na grade, 4 na galeria), que carregam na hora.

**JavaScript.** Busca global e sino de notificacao com `dynamic(..., { ssr: false })`: so aparecem apos clique ou login. O banner de cookies NAO foi adiado: o Lighthouse mostrou que ele e o LCP da home no celular (aparece depois da hidratacao), e carregar em pedaco separado atrasaria o LCP.

**Rastreadores.** Um caminho so no codigo: `GTMScript` (gtag.js do GTM-KDGMDLHG, que carrega o G-Z915DS14EM), depois do consent default. Nada foi adiado nem removido: nao ha como provar daqui que as conversoes continuam chegando se o carregamento mudar.

**Ficou de fora, com motivo:**
- Banner de cookies no HTML do servidor. Ele e o LCP da home no celular porque so aparece depois da hidratacao (9,5 s no Lighthouse local). Sair no HTML, escondido por um script inline para quem ja respondeu, anteciparia o LCP para perto da primeira pintura. Mexe no fluxo de consentimento (LGPD), entao fica para o Victor decidir.
- Carregar so o idioma da pagina (`src/i18n.ts` importa pt, en e es, cerca de 265 KB de JSON no pacote do cliente). O texto do servidor sai do mesmo i18next; carregar o idioma depois exigiria mudar como o `LocaleSync` troca de lingua, com risco de texto trocado na hidratacao.
- A home busca todos os negocios no navegador (`useBusinesses`) so para filtrar os destaques, que o servidor ja manda. Trocar pelo dado do servidor muda o HTML servido (a secao passaria a sair preenchida), e a ordem pede zero mudanca de comportamento.
- Paginas mais visitadas: a Vercel Web Analytics nao esta ligada no projeto (a API devolveu "Web Analytics not found"). O Lighthouse usou a home, `/explore/mares` (prioridade 0,95 no sitemap, destino da /bio) e `/come` (primeiro modulo do menu).

**QA.** Linha de base de producao, fumaca e comparativo em `qa/velocidade-2026-09/`. Os screenshots (105 MB) ficam fora do git, so na worktree; o `comparar.mjs` precisa deles para o comparativo visual.

## Velocidade: `sizes` das fotos de capa (KAN-463, rodada 2, 02/10/2026)
**Mesma linha do vive-paraty (KAN-462/KAN-463).** O Lighthouse celular de 02/10/2026 manteve a home como a pior pagina (54, LCP 6,3 s, 1,53 MB). O LCP da home no celular continua sendo o banner de cookies (decisao de consentimento, ja registrada acima, fica com o Victor), e o LCP do host de medicao segue inflado por falta de fonte de sistema, entao a correcao foi atras das causas reais, nao do LCP.

**O que a rodada 1 deixou passar.** As fotos do Storage viraram `/_next/image` com srcSet em 640 e 1080 (rodada 1), mas quem nao declarava `sizes` herdava o padrao `100vw` do `SafeCoverImage`. MEDIDO no build local: o cartao \"Chale Gostoso SMG\" da home, exibido a 178 px, pedia a variante de 1080 px e baixava 218 KB; a mesma foto em 640 sai em 85 KB. `BusinessCover` ganhou a prop `sizes` e a home, o cartao de negocio e o bloco \"Agora em Gostoso\" passam a largura real. As larguras 640 e 1080 da rodada 1 nao mudaram: a correcao foi so no `sizes`, sem nova transformacao na Vercel.

**O que ficou de fora, com motivo:** cache do HTML (segue `private, no-store` por causa do nonce de CSP, igual a rodada 1); preload de fonte (o `next/font` com `--webpack` nao emite no HTML, e mexer em preload de fonte derrubou a /explore do vive-paraty em 29/09); o `useBusinesses` da home (247 KB de JSON no navegador para filtrar destaques que o servidor ja manda) muda o HTML servido, entao e decisao de comportamento, nao de velocidade.

## Passaporte Gostoso: grátis, vantagem do próprio parceiro, escondido até o lançamento (26/10/2026)
**Ordem do Victor de 26/10/2026.** Branch `feat/clube-passaporte`.

**Regras de produto.** 100% grátis para turista e negócio: sem dinheiro, Stripe, PIX, app nem cadastro do turista. Cada parceiro define a própria vantagem ao entrar (texto, limite por mês, validade) e muda quando quiser, valendo na hora, sem aprovação nossa. Parceiro "em combinação" aparece no card assim e sem botão Usar. O que o Passaporte gerar com patrocínio e pacotes vira fundo da cidade, com saldo publicado todo mês.

**Código do dia no banco.** `GOSTOSO-NNNN`, derivado de uma semente guardada em `gostoso_club_segredo` (RLS ligada, sem grant) e da data no fuso de Gostoso. Nenhuma variável nova na Vercel. Cada toque em Usar chama `gostoso_club_usar`, que grava uma linha. O código é próprio de cada parceiro e muda todo dia (o do balcão A não vale no B); o dono confere o dele no painel. O mesmo aparelho (id aleatório no navegador, sem dado pessoal) que toca de novo em Usar no mesmo parceiro no mesmo dia recebe o mesmo código e não gera linha nova: fechar a caixa ou recarregar não conta como outro uso.

**Escrita só por função.** Usos, vistas e visitas de plaquinha não aceitam insert direto de ninguém. As funções `SECURITY DEFINER` têm teto de 20 usos por minuto por parceiro e conferem o limite mensal sob trava (`pg_advisory_xact_lock`). A vantagem do parceiro usa grant por coluna: o dono liga e pausa (`no_ar` ou `pausado`) e edita texto, regra, limite e validade; `tipo` e `em_combinacao` são nossos. O dono não apaga a vantagem (apagar levaria o histórico de usos junto; pausar existe). Desvio consciente do template de grants, registrado no cabeçalho da migração. Visitas de plaquinha e vistas são contadores por dia, não uma linha por evento.

**Limite conhecido.** Sem cadastro e sem service role no app, quem chama a função direto com a chave anon pode gastar o limite mensal de um parceiro. Defesas de hoje: um uso por aparelho por parceiro por dia e teto de 20 usos novos por minuto por parceiro. Se houver abuso, o passo seguinte é um Route Handler com service_role e hash de IP, tirando o `execute` de anon.

**Escondido até o lançamento.** `/clube` com `noindex, nofollow`, fora do sitemap, sem link público. Nas páginas `/p/NN` a chamada para o Passaporte depende de `CLUBE_PUBLICO` (`src/lib/clube/config.ts`, hoje `false`). Lançar é trocar essa constante; para entrar na busca, tirar o `noindex` de `app/[lang]/clube/page.tsx` e incluir a rota em `scripts/generate-sitemap.mjs`. Não pus `/clube` no `Disallow` do `robots.ts`: bloquear o rastreio esconderia o `noindex` do buscador.

**`/p/NN` é página do estabelecimento.** `src/lib/plaquinhas.ts` mapeia cada código a um negócio. O QR impresso continua apontando para `/p/NN`. Sem link de avaliação do Google no mapa, o botão some (o banco e o código não têm `place_id`).

**Fora desta entrega, por ordem do coordenador.** Bloco "Indique um negócio" e tabela de compartilhamentos (`gostoso_club_shares`). Fica só o botão "Mandar para um amigo", dentro da `/clube`.

**Não rodado no navegador.** A área do parceiro (exige login e a migração aplicada) e o fluxo Usar contra o banco real. O banco é coberto por 32 testes em PGlite e a leitura da resposta do Usar por teste unitário (`vantagens.test.ts`). O toque em Usar contra o banco real não foi exercitado: a caixa do código foi conferida só no visual, com marcação injetada na página.

## Nada sobe em preview nem em ambiente de desenvolvimento (regra do Victor, 26/10/2026, inegociável)
**Decisão:** branch ou PR empurrado para o GitHub gera deploy de preview na Vercel, e cada deploy pesa no custo mensal dele. A regra é testar tudo localmente (tsc, eslint, vitest, build e dev server no PC, Chrome do Windows) e, deu certo, subir direto para produção. Nenhum push de branch de trabalho, nenhum PR por etapa.
**Como fica com a proteção da master:** a master exige PR, então o merge só sai por um PR, e o PR precisa de uma branch remota. Isso gera o deploy de preview que a regra quer evitar. Enquanto a proteção existir, a entrega é um único push e um único PR por missão, nunca mais de um, e o agente avisa antes quanto isso custa em deploys. Correção depois de empurrar entra só se for indispensável; senão espera a próxima entrega. Tirar o preview de vez é decisão do Victor na Vercel (ignorar o build de branches que não são a master) ou na proteção da master.
**Origem:** o PR 54 (Passaporte Gostoso) foi empurrado como branch e gerou um preview. O Victor chamou atenção no mesmo dia.


## Passaporte: resgate com cadastro no lugar do código do dia (28/10/2026)
**Nova decisão do Victor, 28/10/2026.** O turista informa nome, e-mail e telefone, autoriza o repasse ao negócio e recebe um cupom de uso único. O código do dia deixa de ser o fluxo (a função `gostoso_club_usar` segue no banco, sem execute para anon e authenticated).

**Consentimento.** Caixa desmarcada, texto com o nome do negócio, link para a política. O banco grava por resgate a data e a hora, a versão da política (`2026-10-28`), o texto exato que a pessoa leu e o negócio. Sem IP. Sem consentimento a função recusa, mesmo chamada direto.

**Token e código.** Token de 64 hex (dois UUID v4, 244 bits aleatórios do Postgres) é o segredo do cupom e vai na URL. O código curto (8 letras e números sem 0, O, 1, I, L) é o que o dono digita e só vale dentro do negócio.

**Quem lê o quê.** Anon só chama funções `SECURITY DEFINER`: resgatar, verificar (primeiro nome e status) e cupom do titular (por token). Dono lê os resgates do próprio negócio (política RLS mais grant por coluna, sem `token`, `aparelho` nem o texto do consentimento); admin lê tudo; a chave anon não lê a tabela. O e-mail repetido no mesmo parceiro devolve `ja_tem` sem o token, porque o e-mail não é verificado e devolver o token entregaria o cupom a quem só soubesse o e-mail.

**Proteção dos dados, o que foi e o que não foi feito.** Não há criptografia de coluna: a chave ficaria no mesmo banco e não protegeria contra quem lê o banco. A proteção é RLS, grant por coluna e funções definer, testadas em PGlite (32 testes). A criptografia em repouso do disco do Supabase não foi verificada e nenhuma página afirma "criptografado". Retenção de 12 meses: a função `gostoso_club_limpar_resgates` existe, mas o `pg_cron` não está instalado, então o agendamento é passo manual. O e-mail `privacidade@vivegostoso.com.br` já estava na política e não foi conferido.

**Imagem do cupom.** `next/og` (`ImageResponse`) com as mesmas fontes e cores do Passaporte. QR por `qrcode-generator`. Fontes TTF estáticas em `src/assets/fonts/clube`, lidas com `process.cwd()`; sem a linha em `outputFileTracingIncludes` elas ficam fora do pacote e a imagem quebra só em produção.

**Teste local sem tocar a produção.** O servidor de desenvolvimento lê o banco de produção. O resgate foi testado com um mini PostgREST sobre PGlite (porta 54321) e o `.env` apontando para ele, com um ajuste temporário da CSP que foi revertido. Nada de teste foi escrito no banco real.

**Revisão independente do diff (28/10/2026) e o que mudou.** Corrigido: o servidor agora confere a versão da política (lista fixa na função) e exige que o texto do consentimento cite o negócio e comece com a frase de autorização, então `p_texto` livre deixou de gravar prova falsa; o "um cupom ativo por e-mail" usa uma chave normalizada (sem `+etiqueta`, sem pontos no Gmail); tetos de 5 por minuto e 30 por hora por parceiro (eram 20 por minuto); `mailto:` com `encodeURIComponent`; WhatsApp com o 55 na frente (DDD 55 saía errado); CSV paginado e conferido contra o total; páginas do cupom com `force-dynamic`; campo isca com nome que o autofill ignora; lista recarrega também quando o cupom já estava usado; `replace` com função onde entra nome do turista; view sem privilégio para `authenticated`; service worker em `NetworkOnly` para a lista de resgates, as RPCs e as páginas `/clube/cupom` e `/clube/v`. Os testes de consentimento forjado e de teto por hora foram conferidos com mutante (sem a checagem, o teste falha).

**Riscos que ficam abertos, para o Victor decidir.** (1) Quem chama a função direto com a chave anon ainda pode gastar o limite mensal de um parceiro e cadastrar dados de terceiros: o freio real é o teto por parceiro, que atrasa e não impede. O conserto de fato é um Route Handler com `service_role`, hash de IP e verificação (Turnstile), e tirar o execute de anon; não existe `service_role` no app hoje. (2) E-mail e telefone não são verificados, então o consentimento vale como declaração de quem preencheu; confirmação por e-mail ou WhatsApp (double opt-in) resolveria. (3) O mesmo e-mail pode resgatar de novo depois de usar ou vencer; se não for desejado, limitar por janela. (4) A retenção de 12 meses depende de agendar `gostoso_club_limpar_resgates`. (5) Se uma transferência de negócio trocar o dono, o novo dono passa a ler os resgates antigos. (6) O QR leva o mesmo token do titular, então quem fotografa o QR abre a página do cupom com o nome inteiro.


## Passaporte: endurecimento do resgate antes de abrir ao público (29/10/2026)
**Origem:** ordem do Victor via coordenadora, 29/10/2026. Os riscos 1, 3 e 4 da decisão de 28/10 (acima) ficam tratados como abaixo; os riscos 2, 5 e 6 seguem abertos. Migração `20261029120000_vg_clube_resgate_antiabuso.sql`, só como arquivo: aplicar depois do deploy READY e da frase do Victor. Sem service role, sem chave nova, sem `pg_cron`.

**Tetos novos, dentro de `gostoso_club_resgatar`** (mesma assinatura, o navegador continua chamando pelo PostgREST com a chave pública):
- 15 cupons por hora e 40 por dia por IP, em todos os parceiros. Resposta `muitos`.
- 3 cupons por mês por e-mail (chave normalizada, a mesma do `ja_tem`) e 3 por mês por telefone, por parceiro. Conta cupom de qualquer status, então cancelar não zera. Resposta nova `limite_contato`, com texto próprio nos três idiomas (`clube.erro_limite_contato`); o código antigo da tela recebe o motivo como erro genérico, então a migração pode ser aplicada antes ou depois do deploy.
- Os tetos de antes (por aparelho, 5 por minuto e 30 por hora por parceiro, isca, `ja_tem`) ficam como estavam. Ordem: `ja_tem`, `esgotada`, `limite_contato`, IP, aparelho, minuto, hora.
- Por que 15 e 40: CGNAT das operadoras móveis do Brasil e Wi-Fi de pousada fazem muita gente dividir um IPv4. Os números são constantes dentro da função; mudar é `create or replace`.

**De onde vem o IP (investigado em 29/10/2026).** O PostgREST entrega os cabeçalhos da requisição em `current_setting('request.headers')`, em JSON com chaves minúsculas. A função usa, nesta ordem: `cf-connecting-ip` (posto pela Cloudflare na frente do Supabase), `x-real-ip` e, só como último recurso, o primeiro item de `x-forwarded-for`. Este último o cliente pode forjar; forjar só desliga o teto para quem forja, nunca bloqueia outra pessoa. IPv6 conta pelo bloco /64. Sem cabeçalho legível, o teto por IP não se aplica (valem os demais). A documentação do Supabase lista `cf-connecting-ip` e `x-real-ip` entre os cabeçalhos de requisição dos logs de API. Nos logs de borda deste projeto, na última hora, `cf-connecting-ip` veio em 134 de 134 requisições e `x-real-ip` em 0 (`x-forwarded-for` não é um dos campos que o log guarda, então não deu para ver). **NÃO VERIFICADO em produção:** que o PostgREST entregue `cf-connecting-ip` à função, e o que ele entrega se o cliente mandar o próprio cabeçalho. Isso só se vê depois de aplicar a migração: a consulta de conferência está no cabeçalho do arquivo (dois resgates de redes diferentes, hashes distintos e nenhum nulo). Se todos caírem no mesmo hash, o teto por IP bloquearia a cidade inteira depois de 15 cupons; nesse caso voltar a função anterior (reversão no cabeçalho do arquivo) antes do lançamento.

**O IP não é guardado puro.** Coluna `ip_hash` (sha256 com prefixo fixo). É pseudonimização, não anonimização: quem tem o banco consegue testar endereços. A coluna não entra no grant do `authenticated`, então o parceiro não a lê (teste em PGlite), e some com o resgate (12 meses). A política de privacidade (seção 7, três idiomas) passou a dizer isso. **Isto revisa a frase "Sem IP" da decisão de 28/10:** o consentimento continua sem IP; o resgate agora guarda o hash para limitar abuso.

**Versão da política não foi trocada** (continua `2026-10-28`). Trocar exigiria a migração aceitar a versão nova antes do código novo sair, ou o resgate inteiro falharia em `consentimento` entre o deploy e a migração. Como o Passaporte está escondido e a política de 28/10 nunca valeu para o público, o texto novo entra na mesma versão. Se existir resgate real com o texto antigo (não verificado), a diferença é a frase do hash e a do e-mail não verificado.

**E-mail e telefone não verificados, dito na tela.** Lista do parceiro: aviso acima da lista e "contato não verificado" em cada linha; CSV com a coluna `contato_verificado` valendo `nao` em toda linha.

**Retenção de 12 meses sem `pg_cron`. Plano e escolha.**
- Implementado: `gostoso_club_manutencao()`, prazo fixo de 12 meses, sem parâmetro e sem retorno, `execute` só para `authenticated` e `service_role`. A área do parceiro (`/cadastre/passaporte`) a chama ao abrir. Quem a chama não escolhe prazo nem aprende quantas linhas havia. Se a migração ainda não foi aplicada, o erro é ignorado.
- Rota de cron da Vercel, avaliada e descartada: a rota do Next precisaria apagar linhas de `gostoso_club_vouchers`. Isso exige `service_role` no app (variável nova com acesso total ao banco, que a ordem proíbe) ou abrir uma função de limpeza ao `anon`. A função `gostoso_club_limpar_resgates` continua só do `service_role` e não foi exposta.
- Limite do que foi feito: a limpeza roda quando algum parceiro ou o admin abre a área, não todo dia. No começo isso basta (nada tem 12 meses antes de 05/11/2027), mas a promessa de retenção fica dependendo de login. Para garantia firme: o Victor liga a extensão `pg_cron` no painel do Supabase (Database, Extensions) e agenda `select public.gostoso_club_limpar_resgates(12);` uma vez por dia. É passo dele; não foi feito. Os dois juntos não se atrapalham.

**Caixa `privacidade@vivegostoso.com.br`:** citada na política em `sec5_text` e `sec7_text` nos três idiomas (teste `privacidade-clube.test.ts`). Não dá para saber daqui se a caixa existe e é lida; conferir antes do lançamento. Nenhum texto promete "criptografado" (o mesmo teste reprova a palavra).

**O que o endurecimento não cobre (riscos que ficam, para o Victor decidir).**
1. Tentativas que falham não são contadas: `ja_tem` e `limite_contato` dizem que um e-mail ou telefone já resgatou aquele parceiro, e quem chama a função direto pode usar isso para testar listas de e-mails. Contar falhas exigiria gravar linhas numa tabela de tentativas a cada chamada. Fora desta entrega.
2. Quem troca de IP, de e-mail e de telefone a cada chamada passa; sobra o teto por parceiro (5 por minuto, 30 por hora, limite mensal), que atrasa e não impede. A defesa de verdade continua sendo `service_role` em Route Handler mais Turnstile, e e-mail ou WhatsApp com confirmação (double opt-in). Nenhum dos dois foi feito.
3. A função não verifica que o telefone ou o e-mail são da pessoa.
4. Os cabeçalhos de IP não foram vistos chegando à função em produção (acima).

**Testes.** `src/lib/rls/clube-antiabuso-rls.test.ts` (19 testes em PGlite, com o cabeçalho posto por `set_config('request.headers', ...)`) e os de `clube-resgate-rls.test.ts`, agora rodando as três migrações juntas (o telefone padrão deles passou a ser novo a cada chamada, por causa do teto por telefone). Cada regra foi quebrada de propósito e reprovou: IP por hora e por dia, prioridade do `cf-connecting-ip`, bloco /64, teto de e-mail e de telefone, contar só não cancelados, recorte do mês (e-mail e telefone), grant de `ip_hash` ao `authenticated`, manutenção aberta ao anon, prazo de 24 meses no lugar de 12. O PGlite não prova o que o PostgREST entrega.

## /p/NN: estrutura pronta, mapa vazio de propósito (29/10/2026)
`src/lib/plaquinhas.ts` tem `PLAQUINHAS` vazio porque ninguém passou ainda qual negócio é cada plaquinha nem os links de avaliação do Google. Não foi inventado nada. **Comportamento hoje, lendo o código (`app/[lang]/p/[codigo]/page.tsx`):** `/p/01` a `/p/10` sem linha no mapa, e qualquer código que não seja de dois dígitos, redirecionam (`redirect`, 307) para `https://www.vivegostoso.com.br/`, sem 404 e sem contar visita. Com linha no mapa mas slug que não existe, está inativo ou não publicado em `gostoso_businesses`, o resultado é o mesmo: home. Com linha, slug publicado e sem `avaliar` nem `placeId`: a página do estabelecimento abre sem o botão "Avaliar no Google". A página é `noindex`. A chamada do Passaporte só aparece com `CLUBE_PUBLICO = true`. **As plaquinhas verticais já chegaram: hoje o QR delas cai na home.**

**O que falta, exatamente, para o Victor completar** (uma linha em `PLAQUINHAS` por plaquinha, formato `'01': { slug: 'slug-do-negocio', avaliar: 'https://g.page/r/.../review' }`):
1. Para cada código de `01` a `10`: o negócio onde aquela plaquinha está, como slug em `gostoso_businesses`. O negócio precisa estar `active` e `is_published`; senão o QR cai na home. Um negócio por plaquinha (o teste reprova repetição).
2. Para cada negócio: o link de avaliação do Google (`https://g.page/r/<id>/review`, `https://search.google.com/local/writereview?placeid=...`, `maps.app.goo.gl` ou `g.co`, sempre https) **ou** o `place_id` (começa com `ChIJ`). Sem isso o botão some, e a razão de ser da plaquinha é a avaliação. O `place_id` não existe no banco; sai da ficha do negócio no Google Business Profile ou da ferramenta Place ID Finder do Google.
3. Conferir depois de publicar: abrir cada `/p/NN` no celular. Os testes (`plaquinhas.test.ts`) garantem formato e repetição, não que o slug exista.
4. Se houver plaquinhas além de `10`: o código aceita qualquer código de dois dígitos, mas o teste do mapa limita a `01` a `10`; ampliar o teste junto.

## Receita para ligar o Passaporte em 05/11/2026 (preparada em 04/11 na branch `feat/clube-abertura`, itens a, b, c e e; o item d já estava no ar)
**Data:** o lançamento é **05/11/2026 (quinta)**, quando chegam as plaquinhas horizontais e os adesivos (as verticais já chegaram). A data de segunda 02/11 foi um engano do Victor, corrigido por ele. Tudo abaixo sai junto, num único push na manhã de 05/11. Em 04/11 a virada foi preparada localmente (sem push) em `feat/clube-abertura`: flag ligada, `/clube` indexável com canonical e hreflang, rota no sitemap, faixa trocada por texto de clube no ar, e a constante `LANCAMENTO_PREVISTO` removida.

**Antes de ligar (conferir nesta ordem):**
1. Deploy do endurecimento READY e migração `20261029120000_vg_clube_resgate_antiabuso.sql` aplicada (depende de `20261026120000` e `20261028100000`; conferir com `list_migrations`). Rodar a consulta de conferência do cabeçalho do arquivo e ver hashes distintos.
2. `PLAQUINHAS` preenchido (seção acima), ao menos para as plaquinhas que já estão nos balcões.
3. Caixa `privacidade@vivegostoso.com.br` existe e alguém lê.
4. Pelo menos um parceiro `no_ar` com vantagem confirmada; com a lista vazia a `/clube` diz "Nenhuma vantagem no ar agora".

**(a) `src/lib/clube/config.ts`:** trocar `export const CLUBE_PUBLICO = false` por `export const CLUBE_PUBLICO = true`; apagar a constante `LANCAMENTO_PREVISTO` e atualizar o comentário do arquivo (a flag liga a chamada em `/p/NN`; a `/clube` indexável é o item b, e o sitemap é o item c; o comentário antigo cita `scripts/generate-sitemap.mjs`, mas a lista fica em `scripts/paginas-sitemap.mjs`).

**(b) `app/[lang]/clube/page.tsx`, tirar o noindex e dar canonical e hreflang.** Importar `type Idioma` de `@/lib/bio/dicionario` e trocar `generateMetadata` por:
```ts
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  const t = dicionario(lang).clube
  const atual: Idioma = ehIdioma(lang) ? lang : 'pt'
  const url = (l: Idioma) => `${VIVE.site}${prefixo(l)}/clube`
  return {
    title: { absolute: t.page_title },
    description: t.page_description,
    alternates: {
      canonical: url(atual),
      languages: { 'pt-BR': url('pt'), en: url('en'), es: url('es'), 'x-default': url('pt') },
    },
    openGraph: { title: t.page_title, description: t.page_description, url: url(atual), siteName: VIVE.nome },
  }
}
```
Não mexer no `noindex` de `app/[lang]/clube/cupom/[token]/page.tsx`, de `clube/v/[token]/page.tsx` nem de `p/[codigo]/page.tsx`: são páginas pessoais (token na URL) ou de balcão e continuam fora do índice. Atualizar o comentário do topo do arquivo, que diz "escondida até o lançamento".

**(c) `scripts/paginas-sitemap.mjs`:** incluir depois de `/transparencia`: `{ path: '/clube', freq: 'weekly', priority: '0.6' },`. O `public/sitemap.xml` é gerado no `prebuild` a partir dessa lista (com hreflang pt, en e es), e `src/lib/explore/sitemap-paginas.test.ts` a importa; acrescentar nesse teste `expect(caminhos).toContain('/clube')`. A prioridade 0,6 fica abaixo da da tábua de marés (0,95), que o teste exige maior que todas.

**(d) Passaporte em destaque na `/bio`. JÁ FEITO no PR 62 (29/10/2026), não repetir.** O botão do clube entra na `/bio` por `linksDaBio(..., { clube: CLUBE_PUBLICO })` (`src/lib/bio/links-bio.ts`), ou seja, aparece sozinho quando a flag liga; o texto abaixo é o plano original, mantido só como registro e já superado pelo código:
- `src/lib/bio/links-bio.ts`: incluir `'passaporte'` em `IdBloco`; em `destinos`, logo depois de `['mares', ...]`, a linha `['passaporte', `${p}/clube`]`. O `comUtm` já dá `utm_source=instagram&utm_medium=bio`. Atualizar `links-bio.test.ts` (ordem `mares, passaporte, mapa, ...`, caminho `${p}/clube`, todos com UTM).
- `app/[lang]/bio/page.tsx`: importar `Ticket` de `lucide-react`; em `ICONES` pôr `passaporte: Ticket`; em `TOM`, `passaporte: 'bg-[#E05A3A]/14 text-[#9E3A22]'`; o cartão usa o mesmo markup dos demais (`destinos.map`), e o selo "Novo" reaproveita o padrão do `blog_novo` com `t.passaporte_novo`.
- Textos, em `src/locales/{pt,en,es}.json` dentro de `bio`: `cartoes.passaporte.titulo`, `cartoes.passaporte.linha` e `passaporte_novo`:
  - pt: `"titulo": "Passaporte Gostoso"`, `"linha": "Cupons grátis nos parceiros da cidade"`, `"passaporte_novo": "Novo"`
  - en: `"titulo": "Gostoso Passport"`, `"linha": "Free coupons at the town's partners"`, `"passaporte_novo": "New"`
  - es: `"titulo": "Pasaporte Gostoso"`, `"linha": "Cupones gratis en los socios del pueblo"`, `"passaporte_novo": "Nuevo"`
- Estado em 29/10/2026 (lido, só leitura): o perfil `instagram.com/vivegostoso` mostra na bio o link `www.vivegostoso.com.br/bio`. Como o Instagram embrulha o link, o destino exato do clique não foi lido; o texto exibido é a `/bio`. Nada foi alterado no Instagram, e não precisa: com o item na `/bio`, o link da bio já leva a ele. A `/bio` de hoje (lida no ar) tem Maré, Mapa, Onde comer, Onde ficar, Passeios, Eventos, post do blog, Cadastre e os canais de ofertas do Telegram e do WhatsApp; não tem o Passaporte.

**(e) Troca da faixa de data por texto de clube já no ar**, em `app/[lang]/clube/page.tsx`: apagar o import de `LANCAMENTO_PREVISTO`, a constante `dataDoLancamento` e trocar `<span>{t.lancamento.replace('{data}', dataDoLancamento)}</span>` por `<span>{t.lancamento}</span>`. Trocar o valor de `clube.lancamento` nos três idiomas (o ícone `CalendarDays` pode ficar ou virar `Ticket`):
- pt: `"lancamento": "O Passaporte já está no ar. Os cupons valem nos parceiros da lista abaixo."`
- en: `"lancamento": "The Passport is live. Coupons work at the partners listed below."`
- es: `"lancamento": "El Pasaporte ya está activo. Los cupones valen en los socios de la lista de abajo."`
O texto não promete data nem diz que as plaquinhas "chegam". Se o Victor quiser citar plaquinhas, o fato de 29/10/2026 é: verticais já chegaram; horizontais e adesivos chegam em 05/11. Rodar `humanizer` e `remove-ai-marks` nesses textos antes de ligar (não rodados nesta entrega, porque o texto não vai ao ar agora).

**Depois de ligar:** `npx tsc --noEmit`, `npx eslint .`, `npx vitest run`, `npm run build`; conferir `/clube` (sem `noindex` no HTML servido, canonical e hreflang), `/sitemap.xml` com `/clube`, `/bio` com o item, `/p/NN` mapeado com a chamada do Passaporte; um resgate de teste de ponta a ponta; e que o hash de IP não é nulo.

## Passaporte, rodada de 30/10/2026: selo do clube, 1ª leva, filtro e foto do banner
**Ordem do Victor de 30/10/2026, via coordenação.** Branch `feat/clube-selo`, um commit por tema. Push, PR, merge e deploy ficam com o Victor. O lançamento público continua em 05/11/2026: `CLUBE_PUBLICO` segue `false`, `/clube` segue com noindex e fora do sitemap.

**Selo do clube só existe depois do lançamento.** A regra de quais selos um negócio mostra mora em `src/lib/selos.ts` (registro ordenado: prata, ouro, clube; o negócio acumula). A condição do clube lê `CLUBE_PUBLICO` dentro da própria regra, então nenhum cartão, página ou slide mostra o selo antes de a flag ligar. Além disso, com a flag desligada o layout nem consulta o banco, e a lista de ids nunca chega ao HTML. Selo novo no futuro = uma linha no registro, uma entrada de metal e miolo em `components/business/selo.tsx` e uma chave `selo.*` nos três idiomas.

**Quem tem o selo, sem migração.** Negócio com vantagem `no_ar` e não vencida (`valido_ate` nulo ou de hoje em diante, dia de Gostoso). O anon lê `gostoso_club_partners` pela política existente `club_partners_public_read` (negócio ativo e publicado), então uma única leitura (`status = no_ar`) no layout, pelo cliente público com cache de 5 minutos (`src/lib/clube/parceiros-no-ar.ts`), alimenta o contexto `ClubeProvider`. Nenhuma consulta por cartão. A consulta exata do site é testada contra a política real em PGlite (`src/lib/rls/clube-selo-rls.test.ts`). Descartado: função ou visão nova (a política já resolve) e coluna `is_club` em `gostoso_businesses` (duplicaria o estado do parceiro).

**Desenho.** Mesma rosácea de 12 ondas do prata e do ouro, metal verde esmeralda (cor do Passaporte) e miolo de bilhete com picote e dois recortes laterais; o prata leva visto, o ouro estrela, o clube bilhete, então quem não distingue cor distingue pelo desenho. Rótulo `selo.clube`: "Parceiro do Passaporte Gostoso", "Gostoso Passport partner", "Socio del Pasaporte Gostoso". No carrossel da home os selos passaram a sair da mesma regra (o slide "Verificado" continua sem repetir o prata).

**1ª leva: 20 estabelecimentos, não 20 cupons.** Correção do Victor: os 20 são estabelecimentos parceiros (cada um recebe plaquinha). A conta é 20 menos os negócios com vantagem `no_ar` (hoje 7 de 20, restam 13), por negócio e não por linha. O 20 mora só em `LEVA_ESTABELECIMENTOS` (`src/lib/clube/config.ts`). SEM teto técnico: o número só informa, nada no banco nem no código impede o 21º de entrar; com 20 ou mais aparece o texto de leva completa, sem número negativo. O texto nunca diz "20 vagas" solto: "1ª leva: 20 estabelecimentos", "7 de 20 estabelecimentos no ar", "Restam 13 vagas de estabelecimento", e uma nota "o número conta estabelecimentos parceiros, não cupons". Sem o banco (lista de reserva dos fundadores) a contagem some, porque a conta seria falsa.

**Filtro de categoria.** Chips "Todos" mais as categorias (`category_id` do guia) dos parceiros no ar, filtro no cliente, mesma ordem dos cartões, `aria-pressed`, foco visível, estado vazio. `gostoso_club_vantagens()` não devolve `category_id` e mexer nela pede migração; a categoria vem de uma leitura do anon em `gostoso_businesses` com `gostoso_categories` (cache de 5 minutos, `src/lib/clube/categorias-vantagem.ts`). O guia mostra `category.name` cru em português nos três idiomas (não existia tradução); as 16 categorias ganharam nome em pt, en e es em `clube.categorias.<slug>`, com o nome do banco como reserva. **Dado a conferir:** a Casa Reduto Artesanato está na categoria "Serviços Locais" no banco (o cartão diz "Artesanato" porque `tipo` vence a categoria), então o chip dela é "Serviços locais", e não "Artesanato". Trocar a categoria dela no cadastro é decisão do Victor.

**Foto do banner da /clube (`por-do-sol.jpg`): causa e o que falta.** Medido em 30/10/2026, build local:
- O arquivo é um retrato de 1200 x 1600 px, 149 KB, sem EXIF, JPEG de qualidade em torno de 78. Não é "só compressão": a fonte tem pouca resolução para um banner de largura total.
- O `sizes="100vw"` está certo e o `priority` já existe. O `next/image` entrega no máximo 1200 px de largura (pedidos de 1920 e 3840 voltam a mesma imagem de 1200 x 1600, 91 KB em WebP q75), porque o otimizador não amplia.
- Na tela de 1526 px de largura, 1,25 de densidade (1907 px de dispositivo), o navegador amplia a foto 1,59 vez; em densidade 1 seria 1,28 vez, em densidade 2 seria 2,56 vezes.
- O `object-fit: cover` de um retrato num banner largo mostra só 37% da altura da foto, então a ampliação incide sobre uma faixa horizontal de cerca de 1200 x 560 px.
- Há uma segunda perda: JPEG q78 reencodado em WebP q75 pelo otimizador. Subir a qualidade não devolve detalhe que a fonte não tem.
- Em celular (390 px) a foto é reduzida (fator 0,44), e não há defeito.
**Causa:** resolução da fonte somada à orientação (retrato em banner paisagem); a compressão é secundária. **Não foi trocada.** Buscado sem achar foto melhor: Drive do Victor (pasta Vive Gostoso e buscas por "sol", "sunset", "pôr do sol": só estampas e artes de post), Downloads e Balaio-Memoria, `public/images` e `public/blog` do repositório (nenhuma passa de 1600 px, quase todas são capas de 1200 x 630), bucket `business-photos` (as únicas fotos grandes são da Pousada Oasis dos Ventos, de piscina, quarto e fachada, nenhuma de pôr do sol), capas do blog (18 no Storage, e nenhum objeto do Storage fora os da Oasis passa de 600 KB, então nenhuma tem 2400 px de largura; dimensões não abertas, é inferência pelo tamanho; 3 são do Unsplash, banco de imagem, fora da regra). O Instagram não foi consultado: exige login e as imagens de lá têm no máximo 1080 px, abaixo do mínimo.
**Origem da foto atual (a conferir):** o commit `1cfcd7c` (PR 47) diz que são "quatro fotos do Google da Damy". O relatório de setembro de 2026 registra "foto só com autorização do negócio: não usamos foto do Google Maps, porque quase sempre foi tirada por cliente". Se for isso, o banner da capa do clube usa uma foto de autoria incerta; é mais uma razão para trocá-la.
**O que pedir ao Victor:** o arquivo original do pôr do sol de São Miguel do Gostoso, em paisagem, com pelo menos 2400 px de largura, de autoria do Vive Gostoso, da Balaio ou de alguém que autorize o uso (do celular de quem fotografou, sem passar pelo WhatsApp nem pelo Instagram, que reduzem). Com o arquivo: JPEG progressivo q82, lado maior até 2400, sem EXIF, trocar `public/negocios/biscoitos-damy/por-do-sol.jpg` (ou um arquivo novo em `public/clube/`, para o banner não depender da pasta do Damy, que também aparece na galeria dele) e conferir o `srcset` em 1280 e 390 px.

## Novo aceite do clube sem perfil (30/10/2026)
**Regra do Victor de 30/10/2026.** Quando um negócio aceita o Passaporte e ainda não tem perfil no site, o perfil nasce já verificado (`is_verified = true`), publicado (`is_published = true`) e ativo (`active = true`), com fotos reais, SEM depender de conta de dono (`profile_id` nulo, gerido pela Balaio). Nada foi criado agora: não há aceite pendente e nenhum dado de negócio foi gravado no banco real. A rotina está pronta e testada, e só roda com autorização do Victor.

**Onde está.** SQL modelo em `scripts/cadastros/modelo-novo-aceite-clube-sem-perfil.sql` (copiar para um arquivo datado, trocar o bloco `dados`, rodar). Teste em `src/lib/rls/novo-aceite-clube.test.ts` (PGlite, com as migrações reais), que roda o próprio modelo: cria o perfil e a vantagem, roda duas vezes sem duplicar, recusa o slug de outro negócio, recusa categoria inexistente, só completa a vantagem quando o perfil já existe com o mesmo slug e nome, e funciona como service role.

**Esquema lido do banco real (somente leitura, `information_schema` e `pg_constraint`, 30/10/2026).** `gostoso_businesses`: obrigatórios sem valor padrão são `name` e `slug`; com padrão, `id`, `is_published` (falso), `services`, `business_type` (`local`), `imagens_licenciadas`, `photos`, `plan` (`free`), `active` (verdadeiro). `slug` é único (`gostoso_businesses_slug_key`); `plan` aceita `free`, `associado`, `destaque`; `business_type` aceita `local` e `service_company`; `category_id` tem chave estrangeira para `gostoso_categories`. O gatilho `gostoso_guard_business_insert` liga `is_verified` quando `auth.uid()` é nulo (SQL do painel, service role) ou quando quem insere é admin; para dono e visitante ele zera `plan`, `is_featured`, `is_verified` e afins. O modelo também escreve `is_verified = true`, para a intenção ficar no arquivo. `gostoso_club_partners`: `business_id` único, `beneficio` de 3 a 140 caracteres, `regra` até 200, `status` em `em_combinacao`, `no_ar` ou `pausado`. Formato dos dados, copiado de um perfil existente: `instagram` sem arroba, `whatsapp` só com dígitos e o 55, `opening_hours` com as chaves `dom, seg, ter, qua, qui, sex, sab` e `{open, close, closed}`, `photos` com URLs públicas do bucket, `horario_fonte` (ex.: `google_maps_18_10`) e `horario_conferido_em`.

**Por que o `id` nasce antes e o perfil só entra com as fotos.** A pasta no bucket é `<id>/`, então o `id` é gerado antes (`select gen_random_uuid();`), as fotos sobem e só então o `insert` roda já com `cover_url` e `photos`. Assim o perfil nunca fica publicado sem foto, e rodar de novo com o mesmo `id` não duplica nada.

**Conferir antes de rodar (lista).**
1. Nome e endereço contra a ficha do Google Maps do negócio (grafia, bairro ou praia, número). O nome do modelo é o nome exato, porque o modelo usa o nome para saber se um slug já existente é o mesmo negócio.
2. Duplicata: `select id, name, slug, active, is_published from public.gostoso_businesses where slug = '<slug>' or name ilike '%<parte do nome>%' or instagram ilike '<instagram>' or whatsapp = '<whatsapp>';`. Dois registros para a mesma casa já geraram "cópia sem página canônica" no Google (ver os redirecionamentos 301 em `next.config.ts`). Se já existe, não é caso deste modelo: é só criar a vantagem.
3. Categoria: o `slug` de `gostoso_categories` que melhor descreve o negócio (a Casa Reduto ficou em "Serviços Locais" e o cartão diz "Artesanato"; o filtro da `/clube` usa a categoria, então escolha a certa).
4. Instagram e WhatsApp: perfil existe e o número responde. Sem inventar: campo sem fonte fica nulo.
5. Horário: só com fonte e data (`horario_fonte`, `horario_conferido_em`). Sem fonte, `opening_hours` fica nulo, e o site mostra o cartão sem horário.
6. A vantagem: texto do próprio negócio, curto, sem número que não foi combinado. `em_combinacao` aparece na `/clube` como "em breve" e não conta na 1ª leva; `no_ar` aparece, conta na 1ª leva e dá o selo (depois de `CLUBE_PUBLICO` ligado).
7. Foto: real, do negócio ou com a autorização dele, sem rosto de pessoa em destaque, sem logo de terceiros e sem foto do Google Maps (quase sempre é de cliente).

**Fotos.** Origem: o Instagram do negócio ou o pedido direto ao dono, com a autorização dele por escrito (WhatsApp serve), e o original em alta, não a cópia reduzida de rede social. Preparo: JPEG progressivo q82, lado maior até 2400 px, sem EXIF, até 5 MB (limite do bucket), de 3 a 6 fotos; a melhor, sem pessoas, vira a capa. Nome: `<id>/<timestamp em ms>-<slug>-NN.jpg` (NN com dois dígitos, 01 a 06) no bucket `business-photos`, como os lotes anteriores (`1793222705981-cafe-com-biscoitos-damy-01.jpg`). O upload com a chave de um usuário não passa, porque a política de upload exige dono do negócio e este ainda não existe; vai como service role, passo que o Victor roda ou autoriza. Conferir que cada arquivo abre pela URL pública antes do `insert`. `cover_url` é o primeiro arquivo e `photos` é a lista toda, nessa ordem (o modelo monta isso).

**Rodar.** Só depois da frase do Victor. O modelo é um comando único; devolve uma linha (negócio e status da vantagem) quando grava, e zero linhas quando o slug é de outro negócio, a categoria não existe ou nada faltava gravar.

**Checar depois.** A consulta de leitura no fim do modelo: `is_verified`, `is_published` e `active` verdadeiros, `profile_id` nulo, capa e fotos presentes, vantagem com o status combinado. Depois abrir `/negocio/<slug>` (o cache de 5 minutos pode atrasar a primeira aparição) e, se `no_ar`, a `/clube`; conferir que a foto abre e que o contador da 1ª leva subiu um.

**Reversão.** No cabeçalho do modelo: apagar a vantagem e o perfil pelo slug, e a pasta `<id>/` do bucket.

**Não faz:** criar conta de dono, publicar texto de blog, tocar em plano ou destaque, nem aceitar o negócio por ele (o aceite é do dono, antes disto).

## Páginas das plaquinhas `/p/NN` (04/11/2026)
**Pedido do Victor, via coordenação.** As plaquinhas chegaram: 10 horizontais e 10 verticais, 10 códigos de QR (`/p/01` a `/p/10`); o mesmo código vai em uma horizontal e uma vertical, as duas para o mesmo lugar. Mapa decidido: 01 Gostoso Expedições, 02 Pousada Parcel do Gostoso, 03 Casa Reduto, 04 Seridó Praia, 05 Casa Gostoso Mar, 06 Café com Biscoitos Damy, 07 Pousada Oasis dos Ventos, 08 O Pico Surf Skate Shop; 09 e 10 reservados. Publicado junto com a abertura do clube, no mesmo PR (`feat/clube-abertura`).

**Link de avaliação do Google.** Cada lugar usa `placeId` (o `search.google.com/local/writereview?placeid=` é montado em `linkDeAvaliacao`). O `place_id` (começa com `ChIJ`) foi calculado a partir do id da ficha no Google Maps (o par `0x...:0x...` do endereço da ficha: protobuf `0a 12 09 <8 bytes> 11 <8 bytes>` em base64 url, validado contra um place_id conhecido) e **conferido um a um abrindo o link de avaliação no Chrome**: o Google abriu o lugar certo nos oito. Nada foi postado. Seridó Praia: o Victor confirmou em 04/11 que o nome certo do negócio é "O Jardim do Seridó", o mesmo da ficha do Google (Av. Enseada das Baleias, 340). A página mostra esse nome (`nome` em `plaquinhas.ts`) e usa o Instagram `@ojardimdoserido` (perfil conferido: restaurante em São Miguel do Gostoso). **Pendência no banco, não aplicada:** existem duas linhas publicadas, `Seridó Praia` (`d0fc0552-b955-4c0e-970d-8c2271c35aff`, endereço 340, 3 fotos, a vantagem do clube) e `O Jardim do Seridó` (`0cdbad85-a7b1-476e-b524-10b0b52c149c`, endereço 1533, Instagram preenchido, sem foto); nada mais aponta para elas além da vantagem do clube na primeira.

**Instagram.** Vale o do banco (`gostoso_businesses.instagram`, com ou sem arroba). Gostoso Expedições não tem no banco; `@gostosoexpedicoes` fica em `plaquinhas.ts` (o link da bio do perfil, bit.ly/gostosoexpedicoes, é o mesmo do site da ficha do Maps). Seridó Praia: `@ojardimdoserido`, confirmado pelo Victor em 04/11 (mesmo negócio).

**O Pico.** A capa que estava no banco era uma imagem gerada por IA (marca de estrela do Gemini no canto), então a página usou o pôr do sol até a loja mandar fotos reais. Em 04/11 a loja mandou fotos pelo WhatsApp (conversa de 02/11); 6 foram baixadas (só as imagens), comprimidas em JPEG 82 sem EXIF (as originais já vinham em 900 x 1600 ou 1200 x 1600, retrato, sem ampliar), enviadas ao Storage em `e2611905-.../1793798215963..68-o-pico-surf-skate-shop-01..06.jpg` e gravadas em `photos`, com a fachada com a placa como `cover_url`. A opção `fotoGenerica` do mapa continua existindo para qualquer lugar que precise dela. A imagem de IA antiga (`1790675905666-O PICO B2.jpg`) segue no Storage, sem uso.

**09, Flor de Caju (04/11/2026).** As plaquinhas 09 foram um presente para a Flor de Caju Café & Livros (`flor-de-caju`, verificada, Av. dos Arrecifes, 1185). Google `ChIJm8qC1zQNtAcRjMEUYljgzUw` (conferido: abre "Flor de Caju Café & Livros", endereço 1185) e Instagram `@flordecajucafe` (perfil conferido, mesmo endereço; o banco não tem Instagram dela, o do mapa vale). Ela não é parceira do clube: a página não mostra cupom nem selo, só um convite discreto "Faça parte do Passaporte Gostoso" que leva à `/clube`. Se ela entrar (linha `no_ar` em `gostoso_club_partners`), a página passa a mostrar a vantagem, o resgate e o selo sozinha, sem mexer no código. Uma vantagem `em_combinacao` também mostra só o convite.

**Reservados.** O 10 abre uma página do Vive Gostoso (texto, botão do Passaporte, caminhos do guia) e conta visita. Ao dar um negócio a ele: mover de `RESERVADAS` para `PLAQUINHAS`. Código fora do mapa e das reservadas (11 em diante, ou inválido) segue indo para a home. O Victor mandou fazer mais 30 plaquinhas horizontais em 04/11: quando os códigos forem decididos, cada um precisa entrar em `PLAQUINHAS` ou `RESERVADAS` antes de impressos, senão abrem a home.

**Resgate na própria página.** O botão abre o mesmo formulário da `/clube` (`FormResgate`), com a plaquinha como origem. A `/clube` não muda.

**Modo escuro.** Só nesta página (`TemaClube escuroAuto`, classe `clube--escuro-auto`), seguindo o aparelho. O resto do clube continua no tema claro do passaporte. A capa fica sempre com texto creme sobre a foto.

## Gostoso Buggy, nono parceiro e `/p/10` (05/11/2026)
**Pedido do Victor.** O Gostoso Buggy fechou o acordo (10% de desconto no Pix para quem vier pelo Passaporte) e entra no lugar da plaquinha 10, que estava reservada, porque o 09 ficou com a Flor de Caju. O negocio e o registro `gostoso-buggy` (`9620b36c-4a66-474c-99eb-0974a58dc287`, Av. dos Arrecifes, 730, o mesmo convidado em 26/10 pelo WhatsApp 84 98750-8558). Google `ChIJ23kqQNUNtAcRkqdHCye6eTM` (conferido: abre "Gostoso Buggy, Av. dos Arrecifes, 730"). Instagram: o do banco, `gostosobuggy`, nao existe; o perfil real e `@gostosobuggyturismo` ("Gostoso Buggy | Passeios", site gostosobuggy.com.br). O `plaquinhas.ts` ja usa o certo; o banco e corrigido no script de 05/11. A vantagem e gravada em `gostoso_club_partners` so depois do merge (regra de deploy), com `scripts/cadastros/2026-11-05-gostoso-buggy-clube.sql`. As fotos sao as 2 do Maps ja no banco (reais, sem IA). `RESERVADAS` fica vazia; a pagina generica continua no codigo para codigos novos (as 30 plaquinhas horizontais a mais).

## Varios negocios na mesma plaquinha e a Lokos por Kite (05/11/2026)
**Pedido do Victor.** A dona da Oasis dos Ventos mandou o negocio de kite do marido para entrar no Vive Gostoso como estabelecimento verificado; ele fica no mesmo lugar da pousada, que tambem oferece o kite. Vale tambem para outros donos de duas coisas, entao ficou generico: cada codigo de plaquinha tem um negocio principal e, se precisar, `extras`.

**Pagina.** Primeiro o principal, como sempre. Rolando, "Tambem neste lugar" com um cartao por extra: foto, Avaliar no Google (so se houver `placeId` ou `avaliar`), Instagram, perfil no guia e, so com vantagem `no_ar`, o cupom com o resgate e o selo. No bloco principal ha um aviso ("Aqui tambem: ...") que leva a secao. Depois vem o caminho do guia e do Passaporte. Extra que nao esta publicado no banco some sem erro: a plaquinha ja esta colada e nunca pode quebrar por causa de um extra. A URL do codigo nao muda. Nada de convite ao Passaporte para extras.

**Lokos por Kite.** Nao ha ficha dela no Google (busca no Maps em 05/11): sem `placeId`, sem botao de avaliar. Instagram `@lokosporkite` (perfil conferido: "Aulas de Kitesurf em Touros e Sao Miguel do Gostoso, na pousada @oasisdosventos"). Categoria `kite-windsurf`, endereco o da Oasis. Sem vantagem do clube e sem texto de vantagem inventado. Cadastro em `scripts/cadastros/2026-11-05-lokos-por-kite.sql`, so depois do merge; as 5 fotos reais (do Instagram do proprio negocio, sem IA) vao antes ao Storage na pasta do id fixo do script.

## Casa Surya, 11º parceiro e `/p/11` (07/11/2026)
**Pedido do Victor.** A Satya (Casa Surya) fechou o acordo pelo WhatsApp: 10% de desconto na primeira aula de yoga no Estúdio Casa Surya, valendo no mês anunciado (renovado mês a mês), com 5 usos por mês. Entra no lugar da plaquinha 11. Negócio novo, id fixo `15238397-df9e-422c-858b-56a5ccb0ed10`, slug `casa-surya`, categoria Saúde e Bem-estar, Rua Ubaia Doce, 04. O estúdio e a pousada Casa Surya são o mesmo endereço, Instagram (`@casasurya.smg`) e telefone; no Google só existe a ficha da pousada, e é ela que o `placeId` abre.

**Validade por `valido_ate`.** `limite_mensal = 5` o resgate aplica (conta os resgates desde o início do mês). A validade do cupom é de 30 dias a partir do resgate, limitada por `valido_ate`, e o código não tem "validade no mês do resgate". Para cumprir o acordo, a linha da vantagem nasce com `valido_ate = 2026-11-30` e a regra diz "até o fim do mês". Um cupom pego em 28/11 vale até 30/11. A vantagem sai do ar sozinha em 01/12 (lista e resgate exigem `valido_ate >= hoje`). É preciso RENOVAR em 30/11 (`update gostoso_club_partners set valido_ate = '2026-12-31' ...`) e assim todo mês; sem renovar, a Casa Surya some do Passaporte sem erro.

**Fotos fora do Storage.** O painel do Supabase não pôde ser usado (a criação de pasta no bucket de produção foi barrada), então as 5 fotos reais (Instagram do estúdio e do escritório Casita Arquitetura, sem IA, sem metadado, até 1080 px, todas abaixo de 400 KB) vão no site em `public/parceiros/casa-surya/`. No banco entram como caminho relativo (`/parceiros/casa-surya/casa-surya-0N.jpg`), igual ao Biscoitos da Damy (`/negocios/...`): a CSP (`img-src 'self'`), o cupom (`cupom-foto.ts` só lê o Storage do projeto ou caminho do próprio site) e as previews aceitam sem mudar código. URL absoluta no banco seria recusada pelo cupom. O matcher do `proxy.ts` já deixa `.jpg` de fora do next-intl. Autorização de uso das fotos ainda não pedida à Satya.

**Combinado.** Em cerca de 3 semanas (~28/11) o Victor visita o estúdio para filmar e deixar a plaquinha de avaliação do Google; as plaquinhas da leva acabaram, a reposição é em cerca de 1 mês. Cadastro em `scripts/cadastros/2026-11-07-casa-surya-clube.sql`, só depois do merge.

## Home, perfis e app (08/11/2026): claro por padrao, sem carrossel de topo, sem pop-up
**Decisao (Victor, 08/11):** o modo claro e o principal; o topo da home e fixo (cartao do Passaporte + trilho de atalhos), nao um carrossel, e nada de pop-up. Os novos tem faixa propria; o carrossel so mostra destaque e verificado.
**Por que:** o objetivo e o clube visivel, mais tempo no site, celular com cara de app e painel unico do parceiro. Carrossel de topo escondia o clube e os novos; faixa que rola sozinha e sem link nao leva a lugar nenhum.
**Como aplicar:** foto de cartao da vitrine tem de ser de Gostoso (Storage dos parceiros ou repo), nunca banco de imagem generico; o teste `vitrine-imagens.test.ts` segura arquivo existente e sem repeticao. A barra inferior do celular nao aparece onde ha barra propria (perfil do negocio) ou area logada. Icone do app sai da logo original `public/brand/logo-quadrado.png`; o `dist/logos/pwa` do design system e de uma logo antiga e nao deve ser usado.

## Gostoso Surf School, 11º parceiro do clube (11/11/2026, KAN-846)
**Pedido.** O Grok registrou o acordo (WhatsApp do Vive, 10/11): 10% nas aulas e no aluguel de pranchas de surf e SUP, promoção de verão de dezembro a março, para todos os níveis; aluguel só para quem já sabe surfar ou remar (a escola confere pelo WhatsApp); sem aula experimental. Negócio novo, id fixo `1d6b687c-cc25-4617-a0fa-068908048f74`, slug `gostoso-surf-school`, categoria Passeios (o guia não tem categoria de esporte aquático; Expedições e Buggy, as outras atividades do clube, estão nela).

**Validade e texto.** `valido_ate = 2027-03-31`. A vantagem entra no ar já, e a regra diz "de dezembro a março", porque o banco não tem data de início: cupom pego antes de 1º de dezembro mostra a janela. Se o Victor preferir que só apareça em 1º de dezembro, é deixar o status `em_combinacao` e virar para `no_ar` naquele dia. O texto final da vantagem ainda é do Victor (o ticket o deixa pendente); este é o do combinado.

**O que não existe.** Sem ficha no Google nem página da escola (busca em 11/11): endereço, lat/lng, horário, Instagram, site e preço ficam vazios, e `is_verified` fica falso. A capa é a tipográfica (`cover_url` nulo) com a logo (`logo_url`) por cima. Fotos reais virão da visita de mídia combinada no ticket. A logo, recebida em 10/11 às 11h37, fica no site (`public/parceiros/gostoso-surf-school/`), não no Storage, como as fotos da Casa Surya.

## Agendamento prévio no Passaporte, Casa Surya (KAN-882, 14/11/2026)
**Pedido.** A Satya (Casa Surya) só atende a primeira aula com hora marcada. O cupom e a página precisam dizer isso, com o WhatsApp dela, e o campo tem de servir a outros parceiros (escola de kite, de surf).
**Decisão.** Três colunas em `gostoso_club_partners` em vez de texto livre na regra: `requer_agendamento` (liga o aviso), `agendamento_contato` (só dígitos, 10 a 15; vazio = WhatsApp do negócio) e `agendamento_com` (nome de quem agenda; vazio = nome do negócio). Estruturado porque o aviso aparece em seis lugares (cartão, `/p/NN`, perfil, página e imagem do cupom, verificação) e o botão do WhatsApp precisa de número limpo. O contato nunca é do titular: é o do parceiro, público.
**Compatibilidade.** A migração é aditiva e as três funções mantêm o que devolviam; o código novo trata campo ausente como "não exige". O painel do parceiro lê `select('*')` (uma lista de colunas quebraria o painel se o deploy chegasse antes da migração) e só grava os campos novos quando a pessoa liga o aviso ou já o tinha ligado.
**Limite e validade, o que a revisão achou.** O `limite_mensal` conta cupons resgatados no mês (`gostoso_club_vouchers`, status diferente de cancelado), não aulas dadas: cinco pessoas que resgatam e não agendam esgotam o mês. É o comportamento de todos os parceiros e não foi mudado. A validade vem de `valido_ate` (Casa Surya: 30/11/2026) e continua exigindo renovação todo fim de mês (`update gostoso_club_partners set valido_ate = ...`). A regra do cartão deixou de repetir "até o fim do mês" e "cinco por mês", que a tela já mostra por conta própria.
**Acesso da Satya ao painel.** A Casa Surya foi cadastrada sem dono (`profile_id` nulo), então ainda não existe login dela. O caminho do site é ela criar conta em `/cadastre`, abrir `/cadastre/claim/casa-surya` e o Victor aprovar em `/cadastre/admin/claims`. Nenhuma conta foi criada em nome dela.

## Fotos do painel: envio sem upsert e nome seguro (KAN-883, 15/11/2026)
**Decisao:** o painel do negocio envia fotos sem `upsert` e com o nome do arquivo reduzido a minusculas, digitos e hifen (`nomeSeguroDeFoto`). Nenhuma politica nova no banco.
**Por que nao criar um SELECT para o dono:** o bucket e publico e a leitura passa pelo CDN (ver "Bucket publico, com upload verificado"); um SELECT em `storage.objects` so serviria ao upsert, que nunca fez falta porque o caminho ja leva carimbo de tempo e indice. Mudar o banco tambem quebraria a regra de nao tocar a producao antes do push final.
**Caminhos:** capa `<id>/<carimbo>-<nome>.jpg`, galeria `<id>/<carimbo>-<i>-<nome>.jpg`, servico `<id>/services/<n>/<carimbo>-<i>.jpg`, anuncio e cadastros sem negocio `u/<uid>/<carimbo>-<i>.jpg` (esse ja funcionava).
**Limite conhecido:** o dono nao consegue apagar o arquivo do Storage pelo app (so tira a URL do negocio), entao o arquivo fica orfao no bucket.

## Perguntar ao cliente se usou o voucher (KAN-896, 16/11/2026)
**Pedido.** Os parceiros nao fazem login nem dao baixa, entao os resgates ficam "valido" sem `usado_em`. O Victor decidiu (cartao Item 126): perguntar ao cliente um dia depois; "sim" grava `usado_em` e `usado_via = 'cliente'`. Sem PIN de parceiro.
**Consentimento proprio.** O consentimento de 28/10 autoriza so repassar nome, e-mail e telefone ao parceiro "para que ele me procure". Nao autoriza o Vive Gostoso a escrever. Por isso a pergunta tem uma segunda caixa, opcional e desmarcada, gravada a parte (`pergunta_aceita_em`, `pergunta_versao`, `pergunta_texto`, `pergunta_idioma`). Quem nao marcou nunca entra na fila, e os resgates antigos ficam fora ate decisao do Victor.
**Canal.** E-mail por SMTP com `nodemailer` (MIT): nao ha servico pago novo nem conta nova em nome do Victor, so credenciais SMTP da caixa que ja existe. WhatsApp ficou de fora: envio automatico por numero comum arrisca banimento e a API oficial e paga.
**A resposta so vale no toque.** O link do e-mail abre uma pagina com dois botoes; gravar ao abrir o link deixaria leitores de e-mail e previews marcarem cupom como usado. O token do e-mail (`resposta_token`) e distinto do token do cupom, que abre o nome inteiro e a imagem; as funcoes aceitam os dois, para o aviso da pagina do cupom funcionar sem consentimento (a pessoa esta agindo).
**Sim e definitivo, nao nao.** "Nao" so registra a resposta e o cupom segue valido ate vencer; a pessoa pode voltar ao link e dizer "Usei". Se o parceiro ja deu baixa, fica a baixa dele (`usado_via` e `usado_em` intactos) e so a resposta e registrada.
**Fila sem repeticao.** `gostoso_club_pergunta_reservar` marca `pergunta_enviada_em` na reserva (uma pergunta por pessoa, no maximo) e `_falhou` devolve a linha, ate 3 tentativas. Entra quem foi resgatado em dia civil anterior (hora de Gostoso), ha pelo menos 12 horas e no maximo 7 dias. A rota so envia das 9h as 20h de Gostoso.
**Desligada por padrao.** Sem `CLUBE_PERGUNTA_ATIVA=1` e sem as credenciais a rota nao faz nada; mensagem a terceiros so liga depois do texto aprovado pelo Victor.
**Numeros.** `gostoso_club_uso_painel(partner)` (dono ou admin) e a visao `gostoso_club_uso_mensal` (so servico, sem dado pessoal) separam usado pelo parceiro, usado pelo cliente, perguntas enviadas e respostas. O painel do parceiro continua usando `usados_mes`, que ja inclui as respostas.
**Limite conhecido.** E-mail e telefone nao sao verificados (ver decisao de 28/10): a pergunta pode ir a um e-mail digitado por outra pessoa. Mitiga: uma mensagem so, que diz por que chegou e nao pede dado nenhum.

## 17/11/2026: painel web do dono para gerenciar pedidos (KAN-907)
**Pedido do Victor (cartao Item 194, 17/11):** construir ja o painel web do dono do negocio, sem esperar as conversas com os donos (o conselho recomendava 5 conversas antes; a decisao e dele). Entra como aba **Pedidos** do painel do parceiro (`/cadastre/painel?aba=pedidos`), com tres secoes: Pedidos, Cardapio e Horario e tempo. A web serve a quem esta sentado no balcao; o app serve a quem esta na rua e o alerta de pedido novo continua no app e no WhatsApp.
**Sem migracao e sem regra nova.** Pedido, loja e cardapio sao as tabelas e funcoes do Super App que ja estao em producao (`vg_app_pedidos`, `vg_app_loja`, `vg_app_cardapio`, `vg_app_pedido_avancar`, `vg_app_pedido_recusar`, `vg_app_despacho_resumo`), todas protegidas por `gostoso_club_sou_dono(business_id)`. O dono do site (negocio reivindicado e aprovado, `gostoso_businesses.profile_id`) e o mesmo dono do app: nao precisa de perfil `vg_app_perfis`. Preco, taxa, passos permitidos e acesso continuam no banco; a tela so mostra e pede. Os ensaios do banco no repositorio do app (`qa/ensaio-despacho.mjs`, 71 verificacoes, e `qa/ensaio-servicos.mjs`, 101) cobrem o dono certo e o intruso.
**UPDATE e DELETE negados pela RLS nao dao erro, dao zero linhas.** Por isso toda escrita direta em tabela (`vg_app_loja`, `vg_app_cardapio`) pede `select` de volta e trata lista vazia como "sem acesso" (`src/lib/pedidos/api.ts`). Sem isso a tela diria "Salvo" para uma gravacao que nao aconteceu.
**Alarme de pedido novo.** A aba fica montada desde o inicio do painel (as outras so montam na primeira visita) e le os pedidos a cada 5 s, inclusive com a aba em segundo plano. So pedido "recebido" que nao estava na leitura anterior toca o alarme; na primeira leitura nada toca. Som por Web Audio e tela acesa por Wake Lock, ligados por um toque da pessoa (o navegador exige gesto); titulo da aba mostra "(2) ..." com a fila. Se o aparelho nao suportar, o aviso segue na tela.
**Escopo cortado de proposito.** Nada de notificacao push web, de edicao de foto do item, de opcoes de item, de taxa de entrega e de ligar a entrega: quem liga a entrega ou a mesa de um negocio e a Vive. Sem linha em `vg_app_loja` (ou com entrega e mesa desligadas) a tela explica em vez de mostrar uma lista vazia que parece quebrada, e o cardapio continua editavel.
**Pedidos de varios negocios.** Quem tem mais de um negocio ve e recebe alarme so do negocio escolhido no seletor do painel; os outros nao tocam. Limite conhecido.
**Como testar sem escrever no banco de producao.** O servidor local do site le o Supabase de producao (ver `mistakes.md`), entao a conferencia no navegador foi feita contra um Supabase falso em memoria (so o que a aba usa), com o site compilado (`next build` e `next start`). A CSP (`connect-src`) so aceita o Supabase de producao e a propria origem; o falso precisa responder na mesma origem do site (um proxy na frente do Next).
**Revisao independente (17/11) e o que mudou por causa dela.** Corrigidos: alarme que ficava mudo com a tela dizendo "ligado" quando a pessoa clicava duas vezes (geracao no `ligar`/`desligar` e botao travado enquanto liga), Wake Lock que ficava preso, audio suspenso pelo Safari depois de a tela apagar (acorda antes de tocar), erro de leitura da loja aparecendo como "pedidos nao liberados", contagem do aviso que perdia chegadas, fase do despacho piscando, status HTTP que o supabase-js nao poe no erro, preco invalido sem mensagem. O alarme repete a cada 60 s enquanto houver pedido novo esperando. "Vendido hoje" soma os itens (subtotal), nao o total: a taxa de entrega e de quem entrega.
**Limites conhecidos.** (1) Com o painel em outra aba o Chrome limita os timers (cerca de 1 por minuto depois de alguns minutos): o alarme pode atrasar ate cerca de 1 minuto; nao medido. (2) O painel monta a aba Pedidos para todo parceiro (restaurante ou nao), com 1 ou 2 leituras; o polling so roda se a loja recebe pedidos. (3) Cada gravacao do painel (incl. cada RPC de pedido) avisa `/api/revalidar` (`fetchQueAvisa`): custo de cache das paginas publicas. (4) Sem push web: o alerta depende da pagina aberta; o app e o WhatsApp seguem como alerta principal. (5) O dono nao tem acao sobre pedido de entrega ja pronto (e do entregador, por regra do banco).

## 17/11/2026: a equipe aprova a vantagem do Passaporte antes de ir ao ar (KAN-917, Item 294)
**Decisão do Victor (via coordenação, 17/11):** a equipe aprova a oferta do negócio antes de ir ao ar **e** o lojista confirma o uso do voucher. Isto reverte a regra de 26/10 ("vale na hora, sem aprovação").
**Como ficou.** O banco decide, o cliente só pede: o trigger `gostoso_club_partners_aprovacao` roda para `authenticated` e `anon`; `service_role`, funções SECURITY DEFINER e migrações passam direto. Dono nunca grava `no_ar` sozinho com texto novo: o pedido vira `em_analise`. Ligar só vale se o hash do texto (`gostoso_club_hash_conteudo`: benefício, regra e os três campos de agendamento) for igual ao aprovado. Limite mensal e validade ficam **fora** do hash de propósito: só restringem o uso e o dono precisa renovar sem esperar a equipe. As colunas da equipe não têm grant para o dono. Quem decide é admin ou aprovador (`gostoso_pode_aprovar()`): **Item 305, 17/11:** a Iza não vira admin (que moderaria tudo) e entra na tabela `gostoso_aprovadores`, que só decide vantagens; a tabela não tem grant e só o service_role a escreve. Recusa exige motivo de 5 a 300 letras. A Iza abre `/cadastre/admin/clube` direto (não vê o menu do admin).
**Por que o trigger e não só a política.** A política de insert e update avalia o status DEPOIS dos triggers BEFORE; por isso as políticas aceitam `em_analise` e o trigger troca `no_ar` por `em_analise` antes da checagem. Testado no PGlite com um mutante (trigger desligado): 9 dos 18 casos falham.
**Limites conhecidos.** (1) O dono não é avisado quando a equipe decide (sem push nem e-mail ainda); ele vê o estado na tela do Passaporte. (2) Em produção só 1 perfil tem `role = 'admin'` (conferido em 17/11, só contagem); a Iza precisa ser inserida em `gostoso_aprovadores` pelo service_role, com a frase do Victor na thread. (3) Vantagem `em_combinacao` (casas que combinamos à mão) segue nossa e não passa pela fila. (4) A aprovação cobre o texto; o desconto cumprido no balcão continua sendo do parceiro.
**Aviso ao dono (Item 306, 17/11).** Por WhatsApp, pelo número do Vive Gostoso, respeitando o limite diário de envios. Esta entrega só guarda o aviso numa fila no banco e entrega os pendentes ao robo dentro do limite; **o robo que envia não existe** e o valor do limite diário do Vive não está registrado em lugar nenhum que eu tenha lido (o limite é parâmetro de `gostoso_aviso_proximos`). Quem enviar deve usar a rampa já decidida para o IHB como referência, não como regra. Dono sem WhatsApp válido nasce `sem_numero` e não vai para o robo. Um aviso pendente por vantagem e tipo; falhou não tenta de novo sozinho.
## 17/11/2026: frase do Instituto Vive junto da mensalidade (Itens 232 e 245)
**Decisao do Victor (Item 232):** "Pagando o app voce ajuda o Instituto Vive" entra nos Termos do site (secao de pagamento) e no app (aviso de beta e tela do Clube), com o aviso de que e pagamento pelo uso do app, nao doacao, e que nao gera recibo de doacao. **Item 245 pendente:** pergunta se troca por uma redacao mais segura enquanto o Instituto nao existe como entidade ("O Vive e feito pela Balaio Digital. Parte do que o app arrecada sera destinada ao Instituto Vive, que esta em constituicao."). Por isso o texto mora num lugar so (`src/lib/instituto-texto.ts`, e `src/lib/institutoTexto.ts` no app), com as duas redacoes e uma constante `VARIANTE`. **Item 245 respondido (17/11, 16:14 UTC):** o Victor manteve a redacao do 232, com o aviso; `VARIANTE` fica em `pagamento-232` e a outra redacao continua pronta no arquivo. O texto sai no proximo push do Vive Gostoso, junto com o Next 16.4.6.
**Regra do texto:** nao prometer doacao nem recibo; nao dizer "associacao" nem "sem fins lucrativos" ate a entidade existir (o modelo legal esta com a thread do Instituto). O dinheiro entra na conta da Balaio pelo Asaas.

## Plaquinha 04 passa do Jardim do Seridó para o Hibyscus; plaquinhas são emprestadas (28/11/2026, KAN-1022)
**Pedido do Victor.** Das plaquinhas que ficaram com ele (01, 03, 04 e 10), uma vira do Hibyscus, como a 09 foi da Flor de Caju. Escolhida a 04: é a única das quatro sem nenhuma visita em `gostoso_plaquinha_visitas`, nunca foi entregue (em campo só 05 a 09) e é restaurante, como o Hibyscus. O Seridó continua parceiro do Passaporte e em `/negocio/serido-praia`; só perde o código.

**Como foi feito.** Uma linha em `PLAQUINHAS` ('04': slug `hibyscus-restaurante`, Instagram `hibyscusrestaurante_`) e nada no banco. O `place_id` (`ChIJxxu7IIUNtAcR0ewzZoKLZ44`) foi montado do id da ficha no Google Maps (`0x7b40d8520bb1bc7:0x8e678b826633ecd1`, R. das Ostras, 289) com o mesmo método de 04/11 (ida e volta conferida contra um place_id conhecido) e conferido abrindo o link de avaliação no Chrome: o Google abre "Hibyscus & Restaurante | Gastronomia & Drinks", R. das Ostras, 289. O Hibyscus recusou o Passaporte em 26/10: a página mostra só o convite discreto "Faça parte do Passaporte Gostoso" (igual à Flor de Caju); se ele entrar, a vantagem aparece sozinha.

**Regra do Victor: as plaquinhas são emprestadas.** Plaquinha que não está em uso é recolhida e realocada em outro estabelecimento. A da Pousada Parcel (02) nunca foi colocada e pode ser recolhida em breve; quando for realocada, o código 02 passa para o novo negócio do mesmo jeito (uma linha em `PLAQUINHAS`).

## Capa própria do post "sem carro": rota /api/og/blog-sem-carro (09/12/2026)
**Decisão do Victor (caminho B).** A capa do post sai por rota própria, no padrão da tábua de marés, sem upload no Storage: `/api/og/blog-sem-carro?lang=pt|es|en`, 1200x630, fonte padrão do `next/og`. Moldura comum das capas de post em `capaDePost`; textos em `src/lib/blog/capa-sem-carro.ts`. Desenho: trilha pontilhada com quatro paradas e o ponto coral (a curva de maré é só da tábua). Títulos em es e en escritos nesta entrega (o rascunho do SQL só tinha o pt); revisar junto com o texto do post antes de gravar en e es.
**Ordem obrigatória:** deploy READY na master, depois o INSERT. Antes do deploy a rota responde 404 e a capa do post quebra.

## Guia de IA no limite do provedor e id de evento inválido (13/12/2026, KAN-1149)

- O 429 do Command Code em 13/12 era o limite semanal do plano, que é o mesmo usado fora do site. Retentar não resolve cota, então o guia só tenta de novo quando o `retry-after` é de até 3 s (ou ausente), uma vez. Caso contrário responde 503 `ocupado` com mensagem em português e o widget mostra "Tentar de novo" e "Falar no WhatsApp". Chave e plano não foram trocados.
- `/en/evento/null` e `/es/evento/null`: nenhuma página publicada gera esse link (816 URLs do sitemap e a agenda conferidas). `getEventForPage` agora devolve 404 para id que não é UUID, sem consultar o banco.
