<script lang="ts">
	import { page } from '$app/state';
	import RecentlyViewed from '$lib/components/RecentlyViewed.svelte';
	import ShopCatalog from '$lib/components/ShopCatalog.svelte';
	import ShopCollectionsCarousel from '$lib/components/ShopCollectionsCarousel.svelte';
	import ShopPolicyLinks from '$lib/components/ShopPolicyLinks.svelte';
	import ShopRecommendations from '$lib/components/ShopRecommendations.svelte';
	import BookshopAnnouncement from '$lib/components/bookshop/BookshopAnnouncement.svelte';
	import { getShopDepartment } from '$lib/data/shop-departments';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	const department = $derived(getShopDepartment(page.url.searchParams.get('categoria')));
	const showSignCollections = $derived(page.url.searchParams.get('ver') === 'colecoes');
	const giftLanding = $derived(!department && !showSignCollections);
</script>

<svelte:head>
	<title>Loja dos Signos — A Tua Vida nos Astros</title>
	<meta
		name="description"
		content="Conheça as artes zodiacais da Loja dos Signos e confira as características e a disponibilidade de cada peça."
	/>
	<link rel="canonical" href="https://atuavidanosastros.com.br/loja" />
</svelte:head>

<div class="container shop-page">
	<ShopCatalog
		{department}
		{showSignCollections}
		{giftLanding}
		ariesOnly={data.ariesOnly}
		commerceEnabled={data.shopCommerceEnabled}
	/>
	{#if giftLanding}
		<ShopCollectionsCarousel />
		<ShopRecommendations commerceEnabled={data.shopCommerceEnabled} ariesOnly={data.ariesOnly} />
	{/if}
	<RecentlyViewed scopes={['physical']} />
	<p class="catalog-alternative">
		Procura mapas astrais, previsões, Tarot ou interpretação de sonhos? <a href="/leituras"
			>Ver o catálogo de leituras digitais</a
		>.
	</p>
	<ShopPolicyLinks />
	<BookshopAnnouncement />
	<aside class="shop-reading" aria-labelledby="shop-reading-title">
		<div>
			<p class="eyebrow">Da arte aos símbolos</p>
			<h2 id="shop-reading-title">Conheça os símbolos por trás das artes.</h2>
			<p>
				Na Revista ATVNA, você encontra artigos sobre o mapa astral, os ciclos da Lua e outros
				temas.
			</p>
		</div>
		<a href="/revista">Ler a Revista ATVNA <span aria-hidden="true">→</span></a>
	</aside>
</div>

<style>
	.shop-page {
		padding-top: 0.25rem;
		max-width: 1320px;
		padding-bottom: clamp(3rem, 6vw, 6rem);
	}
	.catalog-alternative {
		max-width: 48rem;
		line-height: 1.6;
	}
	.shop-reading {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 1.5rem 3rem;
		border-top: 1px solid var(--atv-border);
		padding-top: 2.5rem;
	}
	.shop-reading h2 {
		font: 500 clamp(1.6rem, 3vw, 2.5rem)/1.15 var(--atv-font-display);
		margin: 0;
		max-width: 30rem;
	}
	.shop-reading p:last-child {
		max-width: 36rem;
		line-height: 1.7;
	}
	.shop-reading a {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 44px;
	}
</style>
