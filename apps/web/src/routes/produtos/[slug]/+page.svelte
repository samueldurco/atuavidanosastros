<script lang="ts">
	import CheckoutAssurance from '$lib/components/CheckoutAssurance.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import ProductDeliveryPreview from '$lib/components/ProductDeliveryPreview.svelte';
	import ProductDeliveryFormats from '$lib/components/ProductDeliveryFormats.svelte';
	import { productDeliveryPresentation } from '$lib/data/product-delivery-presentation';
	import DigitalProductArtwork from '$lib/components/DigitalProductArtwork.svelte';
	import FreeReadingDownload from '$lib/components/FreeReadingDownload.svelte';
	import DigitalMediaGallery from '$lib/components/DigitalMediaGallery.svelte';
	import DigitalPdfPreview from '$lib/components/DigitalPdfPreview.svelte';
	import ReadingSamplePreview from '$lib/components/ReadingSamplePreview.svelte';
	import RecentlyViewed from '$lib/components/RecentlyViewed.svelte';
	import { customerOffers } from '$lib/data/product-copy';
	import { readingSample } from '$lib/data/reading-samples';
	import { trackRecentView } from '$lib/recent-views';
	import { page } from '$app/state';
	import { mvpProductDesign, mvpTheme, mvpThemes } from '$lib/data/mvp-visual';
	let { data } = $props();
	const freeEntryByProduct: Record<string, { href: string; label: string }> = {
		ascendant: {
			href: '/?ferramenta=ascendente#ferramentas',
			label: 'Calcular meu Ascendente grátis'
		},
		'three-pillars': {
			href: '/?ferramenta=ascendente#ferramentas',
			label: 'Calcular meu Ascendente grátis'
		},
		'birth-chart': {
			href: '/?ferramenta=mapa-astral#ferramentas',
			label: 'Ver o preview gratuito do mapa'
		},
		'life-atlas': {
			href: '/?ferramenta=mapa-astral#ferramentas',
			label: 'Começar pelo preview gratuito do mapa'
		},
		horoscope: {
			href: '/?ferramenta=horoscopo#ferramentas',
			label: 'Explorar o horóscopo gratuito'
		},
		'date-reading': {
			href: '/?ferramenta=horoscopo#ferramentas',
			label: 'Explorar o horóscopo gratuito'
		},
		'pair-preview': {
			href: '/?ferramenta=combinacao-do-casal#ferramentas',
			label: 'Ver a combinação gratuita do casal'
		},
		synastry: {
			href: '/?ferramenta=combinacao-do-casal#ferramentas',
			label: 'Ver a combinação gratuita do casal'
		},
		'couple-dossier': {
			href: '/?ferramenta=combinacao-do-casal#ferramentas',
			label: 'Começar pela combinação gratuita'
		},
		'career-compass': {
			href: '/?ferramenta=meio-do-ceu#ferramentas',
			label: 'Calcular meu Meio do Céu grátis'
		},
		'tarot-single-card': {
			href: '/?ferramenta=carta-do-dia#ferramentas',
			label: 'Começar com a Carta do Dia grátis'
		},
		'dream-reading': {
			href: '/?ferramenta=registro-de-sonho#ferramentas',
			label: 'Registrar meu sonho grátis'
		},
		'dream-journal': {
			href: '/?ferramenta=registro-de-sonho#ferramentas',
			label: 'Registrar meu sonho grátis'
		},
		'dream-dossier': {
			href: '/?ferramenta=registro-de-sonho#ferramentas',
			label: 'Registrar meu sonho grátis'
		},
		'dream-atlas': {
			href: '/?ferramenta=registro-de-sonho#ferramentas',
			label: 'Registrar meu sonho grátis'
		}
	};
	const freeEntryByUniverse: Record<string, { href: string; label: string }> = {
		'meu-ceu': {
			href: '/?ferramenta=mapa-astral#ferramentas',
			label: 'Ver o preview gratuito do mapa'
		},
		'ciclos-tempo': {
			href: '/?ferramenta=horoscopo#ferramentas',
			label: 'Explorar o horóscopo gratuito'
		},
		'amor-relacoes': {
			href: '/?ferramenta=combinacao-do-casal#ferramentas',
			label: 'Ver a combinação gratuita do casal'
		},
		'proposito-prosperidade': {
			href: '/?ferramenta=meio-do-ceu#ferramentas',
			label: 'Calcular meu Meio do Céu grátis'
		},
		'tarot-arcanos': {
			href: '/?ferramenta=carta-do-dia#ferramentas',
			label: 'Tirar minha Carta do Dia grátis'
		},
		'sonhos-simbolos': {
			href: '/?ferramenta=registro-de-sonho#ferramentas',
			label: 'Registrar meu sonho grátis'
		}
	};
	const freeEntry = $derived(
		data.launch
			? ['ex-tarot', 'financial-blocks-tarot'].includes(data.product.id)
				? freeEntryByUniverse['tarot-arcanos']
				: data.product.id === 'wedding-date-map'
					? undefined
					: data.product.id === 'conversation-timing' || data.product.id === 'love-restart-map'
						? freeEntryByProduct.horoscope
						: freeEntryByProduct['birth-chart']
			: (freeEntryByProduct[data.product.id] ?? freeEntryByUniverse[data.product.universe])
	);

	const design = $derived(mvpProductDesign(data.product.id));
	const theme = $derived(design?.theme ?? mvpTheme(data.product.universe));
	const colors = $derived(design ?? mvpThemes[theme]);
	const presentation = $derived(
		productDeliveryPresentation[data.product.id as keyof typeof productDeliveryPresentation]
	);
	const purchased = $derived(data.ownedDigitalIds.includes(data.product.id));
	const plannedFormats = $derived(data.product.state !== 'ACTIVE' && !purchased);
	const sample = $derived(readingSample(data.product.id));
	const similar = $derived(
		customerOffers
			.filter(
				(product) =>
					product.universe === data.product.universe &&
					product.id !== data.product.id &&
					product.state !== 'PAUSED' &&
					!data.ownedDigitalIds.includes(product.id)
			)
			.slice(0, 3)
	);
	$effect(() => {
		trackRecentView('digital', data.product.href);
	});
</script>

{#snippet cover()}
	<DigitalProductArtwork productId={data.product.id} large />
{/snippet}

{#snippet webSample()}
	<div class="cover-sample"><ReadingSamplePreview productId={data.product.id} compact /></div>
{/snippet}

{#snippet pdfSample()}
	<DigitalPdfPreview productId={data.product.id} planned={plannedFormats} />
{/snippet}

<div class="mvp-public">
	<div
		class="product-offer-page theme-{theme} product-layout-{design?.layout ?? 'sheet'}"
		style:--product-ink={colors.ink}
		style:--product-accent={colors.accent}
		style:--product-tint={colors.tint}
	>
		<section class="product-offer-hero">
			<div class="wrap product-offer-hero-inner">
				<div class="product-offer-copy">
					<a class="back-link" href={data.launch ? '/lancamentos' : '/leituras'}
						>{data.launch ? 'Lançamentos digitais' : 'Catálogo de leituras digitais'}
						<span aria-hidden="true">↗</span></a
					>
					<p class="eyebrow">Leitura digital · produto avulso</p>
					{#if design && design.caption !== data.launch?.subtitle}<p class="product-offer-caption">
							{design.caption}
						</p>{/if}
					<h1>{data.product.name}</h1>
					{#if data.launch?.subtitle}<p class="eyebrow">{data.launch.subtitle}</p>{/if}
					<p class="lead">{data.product.summary}</p>
					<div class="product-offer-actions">
						<a
							class="button product-primary"
							href={purchased
								? '/dashboard#minhas-leituras'
								: data.launch
									? `/testar-lancamentos/${data.product.id}`
									: '#disponibilidade'}
							>{purchased
								? 'Abrir Minha área'
								: data.launch
									? 'Testar gratuitamente'
									: 'Ver disponibilidade'}
							<span aria-hidden="true">↗</span></a
						><a class="text-link" href="#amostra">Ver uma amostra</a>
					</div>
				</div>
				<div class="product-offer-art" class:has-sample={Boolean(sample)}>
					{#key data.product.id}
						<DigitalMediaGallery
							label={`Galeria de ${data.product.name}`}
							slides={[
								{ title: 'Capa da leitura', content: cover },
								...(sample ? [{ title: 'Amostra da leitura na tela', content: webSample }] : []),
								...(sample && data.product.delivery.includes('pdf')
									? [{ title: 'Demonstração do formato PDF', content: pdfSample }]
									: [])
							]}
						/>
					{/key}
				</div>
			</div>
		</section>
		<nav class="wrap product-section-nav" aria-label="Conheça esta leitura">
			<a href="#amostra">Amostra da leitura <span aria-hidden="true">↓</span></a><a href="#formatos"
				>O que você recebe <span aria-hidden="true">↓</span></a
			><a href="#disponibilidade">Como começar <span aria-hidden="true">↓</span></a>
		</nav>
		<section class="wrap section product-sample" id="amostra" aria-labelledby="sample-heading">
			<p class="eyebrow">Por dentro da leitura</p>
			<h2 id="sample-heading">{presentation?.headline ?? `Uma amostra de ${data.product.name}`}</h2>
			<p class="sample-intro">
				{presentation?.intro ??
					'Conheça o conteúdo e a organização desta leitura em uma prévia ilustrada.'}
			</p>
			<ProductDeliveryPreview productId={data.product.id} />
		</section>
		<section class="wrap section product-delivery" id="formatos" aria-labelledby="delivery-heading">
			<div class="delivery-heading">
				<p class="eyebrow">O que você recebe</p>
				<h2 id="delivery-heading">
					{plannedFormats && !data.launch
						? 'Conheça os formatos previstos'
						: 'Sua leitura, por dentro da tela'}
				</h2>
				<p>
					{plannedFormats && !data.launch
						? 'Veja uma prévia dos formatos planejados para esta leitura.'
						: 'Veja os formatos desta leitura com trechos da demonstração.'}
				</p>
			</div>
			<ProductDeliveryFormats
				productId={data.product.id}
				formats={data.product.delivery}
				planned={plannedFormats}
			/>
		</section>
		<div class="wrap section product-offer-details" id="conteudo">
			<div class="product-explanation">
				<section>
					<p class="eyebrow">O conteúdo</p>
					<h2>O que a leitura aborda</h2>
					<p>{data.details.scope}</p>
					{#if data.learningGuide}
						<p>
							Leia na Revista ATVNA
							<a href={data.learningGuide.path}>{data.learningGuide.title}</a>
						</p>
					{/if}
				</section>
				<section>
					<p class="eyebrow">Para começar</p>
					<h2>O que você precisa informar</h2>
					<p>{data.details.input}</p>
				</section>
				{#if data.launch}
					<section>
						<p class="eyebrow">O resultado</p>
						<h2>O que você recebe</h2>
						<ul>
							{#each data.launch.receive as item (item)}<li>{item}</li>{/each}
						</ul>
					</section>
					<section>
						<p class="eyebrow">Como fazemos</p>
						<h2>O método desta leitura</h2>
						<p>{data.launch.method}</p>
					</section>
					<section>
						<h2>Quando escolher este produto</h2>
						<p>{data.launch.distinction}</p>
					</section>
					<section>
						<h2>Limites da leitura</h2>
						<ul>
							{#each data.launch.boundaries as item (item)}<li>{item}</li>{/each}
						</ul>
					</section>
				{/if}
			</div>
			<aside
				class="product-availability"
				id="disponibilidade"
				aria-label="Disponibilidade e acesso"
			>
				{#if purchased}
					<h2>Esta leitura está na sua conta</h2>
					<p>Abra suas leituras salvas ou veja as leituras que você já adquiriu.</p>
					<Button href="/dashboard#minhas-leituras">Abrir Minha área</Button>
				{:else if data.launch}
					<h2>Teste gratuito disponível</h2>
					<p>
						{data.trialAccess
							? 'Seu acesso está ativo. Gere a leitura, guarde o resultado e registre sua avaliação.'
							: 'Entre na sua conta para conferir seu acesso e gerar esta leitura gratuitamente.'}
					</p>
					<Button href={'/testar-lancamentos/' + data.product.id}>Abrir teste gratuito</Button>
				{:else if data.trialAccess}
					<div class="trial-status">
						<h2>Teste gratuito disponível</h2>
						<p>
							Seu acesso está ativo. Gere a leitura, salve o resultado e registre sua avaliação.
						</p>
						<Button href={'/testar-produtos/' + data.product.id}
							>Testar {data.product.name} grátis</Button
						>
					</div>
				{:else if data.product.state === 'ACTIVE' && data.product.personalized}
					<h2>Comece sua leitura</h2>
					<Button href={'/biblioteca/nova/' + data.product.id}>{data.product.action}</Button>
				{:else}
					<div class="availability-state" role="status">
						<h2>{data.product.state === 'PAUSED' ? 'Disponibilidade' : 'Produto em preparação'}</h2>
						<p>
							{data.product.state === 'PAUSED'
								? 'Esta leitura está temporariamente indisponível.'
								: 'Esta leitura ainda não está disponível. O conteúdo, o preço e os formatos finais serão apresentados quando ela for liberada.'}
						</p>
					</div>
				{/if}
				{#if !purchased}
					<CheckoutAssurance provider="hotmart" pending />
					<FreeReadingDownload productId={data.product.id} />
					{#if freeEntry && !page.url.searchParams.has('ferramenta')}
						<div class="free-entry">
							<h3>Comece gratuitamente</h3>
							<p>Conheça um resultado relacionado a esta leitura antes de criar sua conta.</p>
							<Button href={freeEntry.href}>{freeEntry.label}</Button>
						</div>
					{/if}
				{/if}
				<p class="back">
					<a href="/biblioteca">Ver minhas leituras</a> ·
					<a href="/metodo">Como fazemos as leituras</a>
				</p>
			</aside>
		</div>
		{#if similar.length}
			<section class="wrap section related-readings" aria-labelledby="related-readings-title">
				<h2 id="related-readings-title">Outras leituras sobre o tema</h2>
				<ul>
					{#each similar as offer (offer.id)}
						<li>
							<a href={offer.href}>{offer.name}</a>
							<p>{offer.summary}</p>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
		<div class="wrap"><RecentlyViewed scopes={['digital']} /></div>
	</div>
</div>

<style>
	.product-offer-art.has-sample {
		--digital-scene-height: clamp(18rem, 28vw, 26rem);
		place-items: stretch;
		background: transparent;
	}
	.has-sample :global(.gallery .product-art),
	.has-sample :global(.gallery .pa-canvas) {
		min-height: var(--digital-scene-height);
	}
	.cover-sample {
		display: grid;
		place-items: center;
		min-height: var(--digital-scene-height);
		background: var(--product-tint);
		padding: clamp(0.75rem, 2vw, 1.4rem);
	}
	.cover-sample :global(.compact-sample) {
		width: min(100%, 32rem);
	}
	.related-readings ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		list-style: none;
		padding: 0;
		gap: 1rem;
	}
	.related-readings li {
		border-top: 1px solid #a7a396;
		padding: 1rem 0;
	}
	.related-readings a {
		display: inline-block;
		padding-block: 0.35rem;
		font:
			500 1.3rem/1.3 Newsreader,
			Georgia,
			serif;
	}
	.related-readings p {
		margin: 0.4rem 0 0;
	}
	.product-section-nav {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 32px;
		padding-top: 18px;
		padding-bottom: 18px;
		border-bottom: 1px solid #c7bfac;
	}
	.product-section-nav a {
		display: inline-flex;
		align-items: center;
		gap: 16px;
		min-height: 44px;
		font-size: 12px;
		text-decoration: none;
	}
	.product-section-nav a:hover {
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	.product-delivery {
		border-top: 1px solid #c7bfac;
	}
	.delivery-heading {
		margin-bottom: 35px;
		max-width: 65ch;
	}
	.delivery-heading h2 {
		max-width: 24ch;
	}
	.delivery-heading > p:last-child {
		font-size: 15px;
		line-height: 1.8;
	}
	#formatos,
	#disponibilidade {
		scroll-margin-top: 2rem;
	}
	@media (max-width: 600px) {
		.product-section-nav {
			gap: 0 20px;
		}
		.product-section-nav a {
			font-size: 11px;
			gap: 8px;
		}
		.delivery-heading {
			margin-bottom: 26px;
		}
	}
	.product-offer-details {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
	}
	.product-explanation,
	.product-availability {
		min-width: 0;
	}
	.product-explanation > section {
		margin-bottom: 2.75rem;
	}
	.product-explanation > section:last-child {
		margin-bottom: 0;
	}
	.back-link {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
		font-size: 0.8rem;
		margin-bottom: 1.25rem;
	}
	.product-availability h2 {
		font-size: 1.75rem;
		margin-top: 0;
	}
	.free-entry {
		margin-top: 2rem;
		padding-top: 1.75rem;
		border-top: 1px solid var(--atv-border);
	}
	.free-entry h3 {
		font-size: 1.5rem;
	}
	.back {
		margin: 2rem 0 0;
		font-size: 0.85rem;
	}
	.back a {
		display: inline-block;
		padding-block: 0.65rem;
	}
	#disponibilidade,
	#conteudo,
	#amostra {
		scroll-margin-top: 2rem;
	}
	.product-sample h2 {
		max-width: 24ch;
	}
	.sample-intro {
		max-width: 65ch;
		margin-bottom: 2rem;
	}
	@media (max-width: 800px) {
		.product-offer-details {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
