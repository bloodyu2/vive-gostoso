-- Versoes em en e es dos posts "bate-volta" e "com criancas" (24/12/2026, KAN-1249).
-- Traducao do texto em portugues que estava no ar em 24/12/2026 (ja com o ajuste do KAN-1240).
--
-- NAO APLICADO. Revisao e publicacao sao do Balaio Dev. Volta: 2026-12-24-traducoes-bate-volta-criancas-volta.sql
--
-- Ordem para publicar:
--   PARTE 1 grava as quatro linhas NAO publicadas (invisiveis no site; pode rodar a qualquer momento).
--   Deploy do codigo com o novo src/data/blog-traducoes.json e as capas em en e es; esperar READY na master.
--   PARTE 2 publica, logo depois do READY. Antes disso o site no ar nao conhece o grupo e mostraria as
--     versoes en e es na lista em portugues. Entre o deploy e a parte 2, /en e /es dos dois posts dao 404,
--     entao nao abrir esses enderecos antes (o 404 fica em cache por ate 5 minutos). Pelo mesmo motivo,
--     nesse intervalo o hreflang dos posts em portugues e o sitemap do build ja apontam para essas URLs.
--   Redeploy do mesmo commit para o sitemap.xml ganhar as quatro URLs (ele e gerado no build).
-- Capa, autor e data de publicacao seguem o post em portugues (capa com ?lang=en ou es).
-- Idempotente: a parte 1 nao grava slug que ja existe; a parte 2 so publica linha ainda nao publicada.

-- ===================== PARTE 1: gravar as versoes en e es NAO publicadas =====================

begin;

-- Para tudo se o texto em portugues mudou depois da traducao.
do $$
begin
  if (select count(*) from public.gostoso_blog_posts
      where (slug = 'bate-volta-sao-miguel-do-gostoso' and md5(content) = '365c6f38005a00b127a6640dcd2003bf')
         or (slug = 'sao-miguel-do-gostoso-com-criancas' and md5(content) = 'e02f0c6ac868718e2deb6209c75e349c')) <> 2 then
    raise exception 'O texto em portugues mudou desde a traducao de 24/12/2026: revisar en e es antes de gravar.';
  end if;
end $$;

insert into public.gostoso_blog_posts
  (slug, title, excerpt, content, cover_url, author, tags, is_published, published_at, faq_jsonld)
select n.slug, n.title, n.excerpt, n.content, n.cover_url, pt.author, n.tags, false, pt.published_at, null
from (values
(
  'bate-volta-sao-miguel-do-gostoso',
  'day-trips-from-sao-miguel-do-gostoso',
  'Day trips from São Miguel do Gostoso: Galinhos, Tourinhos and Touros',
  'Galinhos by buggy, sunset at Tourinhos, Touros and the Parrachos de Perobas reefs: what to confirm before leaving São Miguel do Gostoso.',
  $vg$
<p>If you are staying a few days in São Miguel do Gostoso, you will probably want to get out of town and make the trip count. The outings mentioned most often are Galinhos, Tourinhos, Touros and the Parrachos de Perobas.</p>
<h2>Quick answer</h2>
<ul>
<li><strong>Galinhos:</strong> a buggy ride, about an hour from São Miguel do Gostoso.</li>
<li><strong>Tourinhos:</strong> sunset over a cluster of rocks.</li>
<li><strong>Touros:</strong> the kilometer zero marker of the BR-101 highway and the Calcanhar Lighthouse.</li>
</ul>
<h2>Galinhos: by buggy over the sand</h2>
<ul>
<li>Galinhos is about an hour from São Miguel do Gostoso, and a buggy ride there is one of the options.</li>
<li>Some agencies sell packages to Galinhos. The price varies with the distance, the length of the tour and the number of people.</li>
<li>The Melhores Destinos travel guide suggests a day trip to Galinhos by buggy or 4x4.</li>
<li>Stops along the way vary with the company, the tide and the conditions on the route.</li>
<li>Prices are not published. Confirm with the operator before booking.</li>
</ul>
<h2>Tourinhos: the sunset</h2>
<ul>
<li>The sunset at Tourinhos is watched from the right side of the beach, over a cluster of rocks.</li>
<li>At the far right end of the beach there is a small cliff; on the left side you can see wind turbines.</li>
<li>Access is by dirt road. The beach is away from the shops and has one bar.</li>
</ul>
<h2>Touros: kilometer zero and Calcanhar Lighthouse</h2>
<ul>
<li>Touros is the closest town to São Miguel do Gostoso.</li>
<li>The kilometer zero marker (Marco Zero) of the BR-101 highway is in Touros.</li>
<li>Calcanhar Lighthouse (Farol do Calcanhar) is less than 2 km from the marker, along a dirt road. It is an active Brazilian Navy navigation signal.</li>
</ul>
<h2>Parrachos de Perobas: it depends on the tide</h2>
<ul>
<li>The Parrachos de Perobas are natural pools.</li>
<li>At low tide, parts of the reefs sit close to the surface and form pools sheltered from the waves.</li>
<li>To get there, drive to the village of Perobas, just before Rio do Fogo. From there, take a speedboat or another boat.</li>
<li>Tour times change every day with the tide, and on some days the tour does not run at all because the tide does not drop low enough.</li>
</ul>
<h2>Before you go</h2>
<ul>
<li><strong>Tide:</strong> check the tide for the day on <a href="/en/explore/mares">Vive's tide page</a> and confirm with the operator.</li>
<li><strong>Price:</strong> not published. Ask the operator for a quote.</li>
</ul>
<h2>See also</h2>
<ul>
<li><a href="/en/blog/how-to-get-to-sao-miguel-do-gostoso">How to get to São Miguel do Gostoso</a></li>
<li><a href="/en/blog/beaches-sao-miguel-do-gostoso">Beaches in São Miguel do Gostoso</a></li>
<li><a href="/en/explore/mares">Tide</a></li>
</ul>
$vg$,
  'https://www.vivegostoso.com.br/api/og/blog-bate-volta?lang=en',
  array['tours','day trips']
),
(
  'bate-volta-sao-miguel-do-gostoso',
  'excursiones-de-un-dia-desde-sao-miguel-do-gostoso',
  'Excursiones de un día desde São Miguel do Gostoso: Galinhos, Tourinhos y Touros',
  'Galinhos en buggy, el atardecer en Tourinhos, Touros y los Parrachos de Perobas: qué confirmar antes de salir de São Miguel do Gostoso.',
  $vg$
<p>Quien se queda unos días en São Miguel do Gostoso suele querer salir de la ciudad sin perder el viaje. Los paseos más mencionados son Galinhos, Tourinhos, Touros y los Parrachos de Perobas.</p>
<h2>Respuesta rápida</h2>
<ul>
<li><strong>Galinhos:</strong> paseo en buggy, a cerca de una hora de São Miguel do Gostoso.</li>
<li><strong>Tourinhos:</strong> atardecer sobre un conjunto de rocas.</li>
<li><strong>Touros:</strong> el kilómetro cero de la carretera BR-101 y el Faro del Calcanhar.</li>
</ul>
<h2>Galinhos: en buggy por la arena</h2>
<ul>
<li>Galinhos queda a cerca de una hora de São Miguel do Gostoso, y el paseo en buggy hasta allí es una de las opciones.</li>
<li>Algunas agencias venden paquetes hasta Galinhos. El precio varía según la distancia, la duración del paseo y el número de personas.</li>
<li>La guía de viajes Melhores Destinos sugiere una excursión de un día a Galinhos, en buggy o en 4x4.</li>
<li>Las paradas del paseo varían según la empresa, la marea y las condiciones del trayecto.</li>
<li>Los precios no están publicados. Confirma con el prestador antes de reservar.</li>
</ul>
<h2>Tourinhos: el atardecer</h2>
<ul>
<li>El atardecer de Tourinhos se ve desde el lado derecho de la playa, sobre un conjunto de rocas.</li>
<li>En la punta derecha de la playa hay un pequeño acantilado; del lado izquierdo se ven aerogeneradores.</li>
<li>El acceso es por camino de tierra. La playa queda apartada de los comercios y tiene un bar.</li>
</ul>
<h2>Touros: Marco Zero y Faro del Calcanhar</h2>
<ul>
<li>Touros es la ciudad más cercana a São Miguel do Gostoso.</li>
<li>El kilómetro cero (Marco Zero) de la carretera BR-101 está en Touros.</li>
<li>El Faro del Calcanhar (Farol do Calcanhar) queda a menos de 2 km del Marco Zero, por camino de tierra. Es una señal activa de la Marina de Brasil.</li>
</ul>
<h2>Parrachos de Perobas: depende de la marea</h2>
<ul>
<li>Los Parrachos de Perobas son piscinas naturales.</li>
<li>Con la marea baja, partes de los arrecifes quedan cerca de la superficie y forman piscinas protegidas de las olas.</li>
<li>Para llegar, ve en auto hasta el pueblo de Perobas, poco antes de Rio do Fogo. Desde allí, toma una lancha u otra embarcación.</li>
<li>El horario de los paseos cambia todos los días por la marea, y hay días en que el paseo ni siquiera se hace porque la marea no baja lo suficiente.</li>
</ul>
<h2>Antes de salir</h2>
<ul>
<li><strong>Marea:</strong> consulta la marea del día en la <a href="/es/explore/mares">página de mareas de Vive</a> y confirma con el prestador.</li>
<li><strong>Precio:</strong> no está publicado. Pide presupuesto al prestador.</li>
</ul>
<h2>Lee también</h2>
<ul>
<li><a href="/es/blog/como-llegar-a-sao-miguel-do-gostoso">Cómo llegar a São Miguel do Gostoso</a></li>
<li><a href="/es/blog/playas-sao-miguel-do-gostoso">Playas de São Miguel do Gostoso</a></li>
<li><a href="/es/explore/mares">Marea</a></li>
</ul>
$vg$,
  'https://www.vivegostoso.com.br/api/og/blog-bate-volta?lang=es',
  array['paseos','excursiones']
),
(
  'sao-miguel-do-gostoso-com-criancas',
  'sao-miguel-do-gostoso-with-kids',
  'São Miguel do Gostoso with kids: beaches, weather and getting there',
  'Beaches, time of year and how to get to São Miguel do Gostoso with kids. Distances and tides from Vive before you head out.',
  $vg$
<p>If you are traveling with children, three things shape a trip to São Miguel do Gostoso: the beach, the weather and the way there from Natal.</p>
<h2>Beaches: start with Maceió</h2>
<p><a href="/en/blog/beaches-sao-miguel-do-gostoso">Vive's beach guide</a> recommends Praia do Maceió for families. It is 2 km from the center, with calm water and fully equipped beach huts. According to the <a href="/en/explore/mares">tide page</a>, it is at low tide that the water at Maceió turns calm, like a lagoon.</p>
<p>Praia da Xêpa is the central beach. At high tide its strip of sand gets much smaller, so it is worth checking the tide times before you go.</p>
<p>The other beaches, with distances and how to get there, are in the <a href="/en/blog/beaches-sao-miguel-do-gostoso">beach guide</a>.</p>
<h2>Tide: check on the day</h2>
<p>The times change every day. Check <a href="/en/explore/mares">Vive's tide table</a> the day before or in the morning. The data comes from the Brazilian Navy for the Port of Guamaré, and the page warns that it is not for navigation.</p>
<h2>Weather: when to go</h2>
<p>According to <a href="https://www.essemundoenosso.com.br/sao-miguel-do-gostoso-rn/">Esse Mundo é Nosso</a> (in Portuguese), updated in October 2024, the period from September to February is hot and sees less rain. The same source says it is windier from July to February, mainly between September and November.</p>
<h2>Getting there with children</h2>
<p>São Miguel do Gostoso has no airport. The closest one is in Natal (NAT), about 110 km away, 1h30 to 2h by car or transfer. There is no regular direct service from the airport to Gostoso: by bus, you need to go to the Natal bus station first. Check times and connections with the company before you travel.</p>
<p>Transfer prices are not fixed: each provider sets their own, and you arrange it directly with them. See our guides on <a href="/en/blog/how-to-get-to-sao-miguel-do-gostoso">how to get there</a> and on the <a href="/en/blog/airport-transfer-natal-sao-miguel-do-gostoso">Natal airport transfer</a>.</p>
<h2>Before you go</h2>
<ul>
<li>Check the day's tide.</li>
<li>Choose the beach by distance and tide.</li>
<li>Arrange the transfer before you board.</li>
</ul>
$vg$,
  'https://www.vivegostoso.com.br/api/og/blog-com-criancas?lang=en',
  array['family','beaches']
),
(
  'sao-miguel-do-gostoso-com-criancas',
  'sao-miguel-do-gostoso-con-ninos',
  'São Miguel do Gostoso con niños: playas, clima y acceso',
  'Playas, época del año y cómo llegar a São Miguel do Gostoso con niños. Distancias y mareas de Vive antes de salir.',
  $vg$
<p>Si viajas con niños, tres cosas organizan el viaje a São Miguel do Gostoso: la playa, el clima y el camino desde Natal.</p>
<h2>Playas: empieza por Maceió</h2>
<p>La <a href="/es/blog/playas-sao-miguel-do-gostoso">guía de playas de Vive</a> recomienda la Praia do Maceió para familias. Está a 2 km del centro, tiene agua calma y barracas completas. Según la <a href="/es/explore/mares">página de mareas</a>, es con la marea baja cuando el agua de Maceió queda tranquila, como una laguna.</p>
<p>La Praia da Xêpa es la playa central. Con la marea alta, su franja de arena se hace mucho más pequeña, así que conviene mirar el horario antes de salir.</p>
<p>Las demás playas, con distancias y cómo llegar, están en la <a href="/es/blog/playas-sao-miguel-do-gostoso">guía de playas</a>.</p>
<h2>Marea: revísala el mismo día</h2>
<p>El horario cambia todos los días. Consulta la <a href="/es/explore/mares">tabla de mareas de Vive</a> la víspera o por la mañana. Los datos son de la Marina de Brasil para el Puerto de Guamaré, y la página advierte que no sirven para la navegación.</p>
<h2>Clima: cuándo ir</h2>
<p>Según <a href="https://www.essemundoenosso.com.br/sao-miguel-do-gostoso-rn/">Esse Mundo é Nosso</a> (en portugués), actualizado en octubre de 2024, el período de septiembre a febrero es caluroso y llueve menos. La misma fuente dice que hay más viento de julio a febrero, sobre todo entre septiembre y noviembre.</p>
<h2>Cómo llegar con niños</h2>
<p>São Miguel do Gostoso no tiene aeropuerto. El más cercano es el de Natal (NAT), a unos 110 km, de 1h30 a 2h en auto o traslado. No hay línea regular directa del aeropuerto a Gostoso: en autobús, primero hay que ir a la terminal de autobuses de Natal. Confirma horarios y conexiones con la empresa antes de viajar.</p>
<p>El traslado no tiene tarifa fija: cada prestador define su valor y lo acuerdas directamente con él. Mira los detalles en <a href="/es/blog/como-llegar-a-sao-miguel-do-gostoso">cómo llegar</a> y en <a href="/es/blog/traslado-aeropuerto-natal-sao-miguel-do-gostoso">traslado del aeropuerto de Natal</a>.</p>
<h2>Antes de salir</h2>
<ul>
<li>Mira la marea del día.</li>
<li>Elige la playa según la distancia y la marea.</li>
<li>Acuerda el traslado antes de embarcar.</li>
</ul>
$vg$,
  'https://www.vivegostoso.com.br/api/og/blog-com-criancas?lang=es',
  array['familia','playas']
)
) as n(slug_pt, slug, title, excerpt, content, cover_url, tags)
join public.gostoso_blog_posts pt on pt.slug = n.slug_pt
where not exists (select 1 from public.gostoso_blog_posts x where x.slug = n.slug);

commit;

-- Conferencia (esperado: 4 linhas, is_published = false):
-- select slug, is_published, published_at, length(content) from public.gostoso_blog_posts
--  where slug in ('day-trips-from-sao-miguel-do-gostoso','excursiones-de-un-dia-desde-sao-miguel-do-gostoso',
--                 'sao-miguel-do-gostoso-with-kids','sao-miguel-do-gostoso-con-ninos');

-- ===================== PARTE 2: publicar (SO DEPOIS DO DEPLOY READY) =====================
-- Descomentar e rodar separado da parte 1.

-- update public.gostoso_blog_posts set is_published = true
--  where slug in ('day-trips-from-sao-miguel-do-gostoso','excursiones-de-un-dia-desde-sao-miguel-do-gostoso',
--                 'sao-miguel-do-gostoso-with-kids','sao-miguel-do-gostoso-con-ninos')
--    and is_published = false;
