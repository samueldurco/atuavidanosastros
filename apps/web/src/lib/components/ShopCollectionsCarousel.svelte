<script lang="ts">
	import HomeCarousel from '$lib/components/home/HomeCarousel.svelte';
	import { shopPreviews } from '$lib/data/shop-products';
	const highlights = [
		{
			title: 'O encontro de dois signos',
			description: 'Camisetas e regatas com artes que combinam os signos do casal.',
			href: '/loja/colecao/casal',
			link: 'Ver Namorados e Sinastria',
			slug: 'camiseta-casal-ari-aqu',
			tone: 'rose'
		},
		{
			title: 'Peixes nas paredes',
			description: 'O azul das aquarelas de Peixes em quadros e outras peças da coleção.',
			href: '/loja/signo/peixes',
			link: 'Ver coleção de Peixes',
			slug: 'quadro-peixes',
			tone: 'water'
		},
		{
			title: 'Um caderno para o signo de Touro',
			description: 'Glifo, nome latino e aquarela na capa. Espaço para as anotações de cada dia.',
			href: '/loja/peca/caderno-touro',
			link: 'Ver Caderno Taurus',
			slug: 'caderno-touro',
			tone: 'sage'
		},
		{
			title: 'A natureza nas artes de Áries',
			description: 'Conheça as ilustrações de Áries em acessórios, objetos para a casa e roupas.',
			href: '/loja/signo/aries',
			link: 'Ver coleção de Áries',
			slug: 'cropped-aries',
			tone: 'clay'
		}
	].flatMap((highlight) => {
		const piece = shopPreviews.find((item) => item.slug === highlight.slug);
		if (!piece) return [];
		const images = piece.colors[0].images;
		const image = images.find((item) => /ambiente|modelo/i.test(item.label)) ?? images[0];
		return [{ ...highlight, image }];
	});
</script>

<div class="collection-showcase" id="colecoes-em-destaque">
	<HomeCarousel
		label="Coleções em destaque"
		count={highlights.length}
		className="shop-collection-carousel"
		shop
	>
		{#snippet heading()}
			<h2>Coleções em destaque</h2>
		{/snippet}
		{#snippet slide(index: number)}
			{@const item = highlights[index]}
			<article class={`collection-feature ${item.tone}`}>
				<img
					src={item.image.src}
					alt={item.image.alt}
					width="576"
					height="576"
					loading="lazy"
					decoding="async"
				/>
				<div>
					<h3>{item.title}</h3>
					<p>{item.description}</p>
					<a class="button secondary" href={item.href}
						>{item.link} <span aria-hidden="true">→</span></a
					>
				</div>
			</article>
		{/snippet}
	</HomeCarousel>
</div>

<style>
	.collection-showcase {
		border-block: 1px solid var(--atv-border);
		padding-block: clamp(1.5rem, 4vw, 3.2rem) 1.25rem;
		margin-block: clamp(2rem, 5vw, 4rem);
		scroll-margin-top: 7rem;
	}
	h2 {
		font: 500 clamp(1.85rem, 3vw, 2.75rem)/1.1 var(--atv-font-display);
		margin: 0 0 1.15rem;
	}
	.collection-showcase :global(.banner-stage) {
		display: grid;
	}
	.collection-showcase :global(.showcase-slide) {
		min-width: 0;
		grid-area: 1 / 1;
	}
	.collection-showcase :global(.showcase-slide[inert]) {
		visibility: hidden;
	}
	.collection-feature {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 6fr);
		align-items: center;
		border: 1px solid var(--atv-border);
		background: #eedfd3;
	}
	.collection-feature.water {
		background: #dce7e7;
	}
	.collection-feature.sage {
		background: #e3e6d7;
	}
	.collection-feature.clay {
		background: #f0e1cc;
	}
	.collection-feature > div {
		padding: clamp(1.25rem, 5vw, 4rem);
	}
	.collection-feature h3 {
		max-width: 15ch;
		font: 500 clamp(1.7rem, 4vw, 3.65rem)/1.08 var(--atv-font-display);
		margin: 0;
	}
	.collection-feature p {
		max-width: 26rem;
		line-height: 1.55;
	}
	.collection-feature img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: contain;
		background: rgb(255 252 246 / 33%);
	}
	.collection-showcase :global(.banner-controls) {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 0.5rem;
		margin-top: 0.65rem;
	}
	.collection-showcase :global(.banner-controls button) {
		min-width: 44px;
		min-height: 44px;
		border: 1px solid var(--atv-border);
		background: #faf4e7;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	@media (max-width: 640px) {
		.collection-feature {
			grid-template-columns: minmax(0, 1fr);
		}
		.collection-feature img {
			max-height: 15rem;
		}
	}
</style>
