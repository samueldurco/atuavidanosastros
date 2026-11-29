<script lang="ts">
	import { atvPlusCommercialPlans } from '@atv/domain';
	import { SITE, universes } from '$lib/data/site';
	import { editorialTopic } from '$lib/data/editorial-topics';
	import { homeArticleArt } from '$lib/home-art';
	import FreeToolsCollection from '$lib/components/free-tools/FreeToolsCollection.svelte';
	import HomeExplore from '$lib/components/explore/HomeExplore.svelte';
	import HomeReadings from '$lib/components/home/HomeReadings.svelte';
	import LaunchHighlights from '$lib/components/home/LaunchHighlights.svelte';
	import ReadingSample from '$lib/components/home/ReadingSample.svelte';
	import ShopHomeShowcase from '$lib/components/home/ShopHomeShowcase.svelte';
	import RecentlyViewed from '$lib/components/RecentlyViewed.svelte';
	import '$lib/styles/home-approved.css';
	let { data } = $props();
	let toolActive = $state(false);
</script>

<svelte:head>
	<title>{data.seo?.title}</title>
	<link rel="canonical" href={SITE.url} />
	<meta name="description" content={data.seo?.description} />
	<link
		rel="preload"
		href="/brand/home-approved/newsreader-italic-latin-variable.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

<div class="approved-home">
	<section class="approved-hero" aria-labelledby="home-heading">
		<div class="hero-inner">
			<div class="hero-copy">
				<div class="hero-brand-intro">
					<div class="hero-brand" role="img" aria-label="A tua vida nos astros">
						<span class="hero-wordmark" aria-hidden="true"
							><span>A tua vida</span><strong>nos astros</strong></span
						>
					</div>
					<p class="eyebrow hero-positioning">Astrologia · Tarot · Sonhos</p>
				</div>
				<h1 id="home-heading">Ferramentas e leituras para <em>explorar o seu momento.</em></h1>
				<p class="hero-description">
					Explore astrologia, tarot e sonhos. Comece por uma ferramenta gratuita e conheça leituras
					para aprofundar o que faz sentido para você.
				</p>
				<div class="hero-paths">
					<a
						href="#ferramentas"
						data-atv-event="home_path_select"
						data-atv-context="hero"
						data-atv-cta="tools">Explorar ferramentas grátis <span aria-hidden="true">↗</span></a
					><a
						href="#amostra"
						data-atv-event="home_path_select"
						data-atv-context="hero"
						data-atv-cta="sample">Por dentro de uma leitura <span aria-hidden="true">↓</span></a
					>
				</div>
				<p class="hero-note">Escolha seu interesse. A primeira descoberta é grátis.</p>
			</div>
			<div class="hero-art" aria-hidden="true">
				<img
					src="/brand/mvp/assets/ceu-armilar-1200.webp"
					srcset="/brand/mvp/assets/ceu-armilar-600.webp 600w, /brand/mvp/assets/ceu-armilar-1200.webp 1200w"
					sizes="(max-width: 680px) 100vw, 50vw"
					alt=""
					width="1200"
					height="900"
					fetchpriority="high"
				/>
			</div>
		</div>
	</section>
	<FreeToolsCollection onToolOpenChange={(open) => (toolActive = open)} />
	<ReadingSample />
	<section class="home-section digital-section" id="produtos" aria-labelledby="products-heading">
		<div class="home-wrap">
			<header class="home-section-head">
				<div>
					<p class="eyebrow">Produtos digitais</p>
					<h2 id="products-heading">Escolha como quer aprofundar</h2>
				</div>
				<p>Explore um tema específico ou acompanhe seus ciclos com leituras recorrentes.</p>
			</header>
			<div class="home-destinations">
				<article class="destination-card destination-readings">
					<h3>Leituras digitais avulsas</h3>
					<p>Escolha um tema e confira o que cada leitura inclui.</p>
					<a href="/leituras">Explorar leituras avulsas <span aria-hidden="true">↗</span></a>
				</article>
				<article class="destination-card destination-plus">
					<h3>Assinatura ATV+</h3>
					<p>Conheça os planos de acompanhamento com leituras pessoais em PDF.</p>
					<a href="/atv-mais">Conhecer o ATV+ <span aria-hidden="true">↗</span></a>
				</article>
			</div>
			<HomeReadings highlights={data.digitalHighlights} owned={data.ownedDigitalIds} />
		</div>
	</section>
	<section class="home-plus" id="atv-mais-home" aria-labelledby="home-plus-heading">
		<div class="home-wrap plus-layout">
			<div class="plus-intro">
				<p class="eyebrow">Assinatura ATV+</p>
				<h2 id="home-plus-heading">Um novo olhar,<br /><em>a cada ciclo.</em></h2>
				<p>
					Leituras pessoais em PDF, com envio pelo WhatsApp. Conheça os três planos e escolha entre
					3, 6 ou 12 meses de acompanhamento.
				</p>
				<a
					class="plus-action"
					href="/atv-mais"
					data-atv-event="product_click"
					data-atv-product="atv-plus"
					data-atv-context="subscription"
					data-atv-cta="offer">Conhecer os planos <span aria-hidden="true">↗</span></a
				>
			</div>
			<div class="plus-options">
				<div class="plus-signature" role="img" aria-label="ATV+ — assinatura A Tua Vida nos Astros">
					<span class="plus-signature-house" aria-hidden="true">A tua vida nos astros</span>
					<span class="plus-signature-mark" aria-hidden="true">ATV<span>+</span></span>
					<span class="plus-signature-label" aria-hidden="true">Assinatura</span>
				</div>
				<div class="plus-plan-list">
					{#each atvPlusCommercialPlans as plan (plan.id)}
						<div class="plus-plan">
							<h3>{plan.name}</h3>
							<p>{plan.description}</p>
						</div>
					{/each}
				</div>
			</div>
			<p class="plus-note">
				{data.subscriptionCheckoutEnabled
					? 'Consulte as condições de cada plano.'
					: 'Planos em preparação. Contratação ainda indisponível.'} Ferramentas grátis continuam acessíveis
				sem assinatura.
			</p>
		</div>
	</section>
	<LaunchHighlights />
	<HomeExplore />

	<section class="home-section magazine-section" id="revista" aria-labelledby="magazine-heading">
		<div class="home-wrap">
			<header class="home-section-head">
				<div>
					<p class="eyebrow">Revista · Em destaque</p>
					<h2 id="magazine-heading">Uma pausa <em>para ler.</em></h2>
				</div>
				<div>
					<p>Ideias e símbolos para olhar a vida com mais curiosidade.</p>
					<a class="home-text-link" href="/revista"
						>Explorar a revista <span aria-hidden="true">↗</span></a
					>
				</div>
			</header>
			<div class="home-article-grid">
				{#each data.articles as article (article.path)}
					{@const topic = editorialTopic(article.path)}
					{@const articleArt = homeArticleArt[article.path] ?? article.image?.path}
					<article class="home-article" class:article-without-image={!articleArt}>
						{#if articleArt}
							<a class="article-image" href={article.path} tabindex="-1" aria-hidden="true"
								><img src={articleArt} alt="" width="480" height="320" loading="lazy" /></a
							>
						{/if}
						<p class="eyebrow">
							{universes.find((u) => u.slug === topic)?.title ?? 'Revista ATVNA'} ·
							<time datetime={article.publishedAt}
								>{new Intl.DateTimeFormat('pt-BR', {
									day: '2-digit',
									month: 'short',
									timeZone: 'America/Sao_Paulo'
								}).format(new Date(article.publishedAt))}</time
							>
						</p>
						<h3><a href={article.path}>{article.title}</a></h3>
						<p>{article.description}</p>
						<a class="home-text-link" href={article.path}
							>Ler artigo <span aria-hidden="true">↗</span></a
						>
					</article>
				{/each}
			</div>
		</div>
	</section>
	<section class="home-section home-shop" id="loja" aria-labelledby="shop-heading">
		<div class="home-wrap">
			<header class="home-section-head">
				<div>
					<h2 id="shop-heading">Loja dos Signos e Livraria</h2>
				</div>
			</header>
			<div class="home-destinations">
				<article class="destination-card destination-store">
					{#if data.shopHighlights[0]?.image}
						<img
							src={data.shopHighlights[0].image}
							alt=""
							width="560"
							height="315"
							loading="lazy"
						/>
					{/if}
					<h3>Loja dos Signos</h3>
					<p>Roupas, objetos e artes dos signos para usar e presentear.</p>
					<a href="/loja">Explorar a Loja dos Signos <span aria-hidden="true">↗</span></a>
				</article>
				<article class="destination-card destination-books">
					<img
						src="/brand/mvp/assets/livraria/astrologia-744.webp"
						alt=""
						width="744"
						height="418"
						loading="lazy"
					/>
					<h3>Livraria ATVNA</h3>
					<p>Conheça os livros e o clube Céu de Papel, em preparação.</p>
					<a href="/loja/livraria">Conhecer a Livraria <span aria-hidden="true">↗</span></a>
				</article>
			</div>
			<ShopHomeShowcase {toolActive} />
		</div>
	</section>
	<div class="home-wrap"><RecentlyViewed scopes={['digital', 'physical', 'editorial']} /></div>
	<section class="home-section home-discovery" aria-labelledby="discovery-heading">
		<div class="home-wrap">
			<h2 id="discovery-heading">Em destaque</h2>
			<div class="discovery-grid">
				{#if data.digitalDiscovery}
					<a href={data.digitalDiscovery.href}>
						<span>Leitura digital</span><strong>{data.digitalDiscovery.title}</strong>
					</a>
				{/if}
				{#if data.articles[0]}
					<a href={data.articles[0].path}
						><span>Revista</span><strong>{data.articles[0].title}</strong></a
					>
				{/if}
				<a href="/loja?ver=colecoes#colecoes"
					><span>Loja dos Signos</span><strong>Explore as coleções</strong></a
				>
			</div>
		</div>
	</section>
</div>
