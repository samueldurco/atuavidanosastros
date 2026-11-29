<script lang="ts">
	import { isShopCommerceEligible } from '$lib/data/shop-commerce';
	import { shopPreviews, type ShopPreview } from '$lib/data/shop-products';

	let {
		source = shopPreviews,
		piece,
		commerceEnabled = false,
		ariesOnly = false
	}: {
		source?: readonly ShopPreview[];
		piece?: ShopPreview;
		commerceEnabled?: boolean;
		ariesOnly?: boolean;
	} = $props();

	const curatedGifts = ['caneca-aries', 'quadro-peixes', 'caderno-touro', 'camiseta-casal-ari-aqu'];
	const canBuy = (item: ShopPreview) =>
		commerceEnabled && isShopCommerceEligible(item.slug, ariesOnly);
	const theme = (item: ShopPreview) =>
		piece?.pairId ? piece.pairId === item.pairId : !item.pairId && piece?.sign === item.sign;
	const candidates = $derived(
		piece
			? [...source.filter(theme), ...source.filter((item) => item.category === piece?.category)]
			: source === shopPreviews
				? [
						...curatedGifts.flatMap((slug) => source.filter((item) => item.slug === slug)),
						...source
					]
				: source
	);
	const items = $derived.by(() => {
		const uniqueItems = new Map(
			candidates.filter((item) => item.slug !== piece?.slug).map((item) => [item.slug, item])
		);
		const ordered = [...uniqueItems.values()];
		return [...ordered.filter(canBuy), ...ordered.filter((item) => !canBuy(item))].slice(0, 4);
	});
	const title = $derived(piece ? 'Peças relacionadas' : 'Recomendados para você');
</script>

{#if items.length}
	<section class="suggestions" aria-label={title}>
		<h2>{title}</h2>
		<ul>
			{#each items as item (item.slug)}
				{@const image = item.colors[0].images[0]}
				<li>
					<a href={`/loja/peca/${item.slug}`}>
						<img src={image.src} alt="" width="152" height="152" loading="lazy" decoding="async" />
						<span>
							<strong>{item.title}</strong>
							<small>{canBuy(item) ? item.category : 'Em preparação'}</small>
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.suggestions {
		border-top: 1px solid var(--atv-border);
		margin-block: clamp(2rem, 5vw, 4.5rem);
		padding-top: clamp(1.5rem, 4vw, 2.5rem);
	}
	h2 {
		font: 500 clamp(1.8rem, 3vw, 2.6rem)/1.1 var(--atv-font-display);
		margin: 0 0 1.15rem;
	}
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.9rem;
	}
	a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr);
		align-items: center;
		height: 100%;
		color: inherit;
		text-decoration: none;
		border: 1px solid var(--atv-border);
		background: #fff8e9;
	}
	a:hover strong {
		text-decoration: underline;
	}
	img {
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: cover;
	}
	span {
		padding: 0.65rem;
	}
	strong {
		display: block;
		line-height: 1.3;
	}
	small {
		display: block;
		margin-top: 0.35rem;
	}
	@media (max-width: 950px) {
		ul {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (max-width: 430px) {
		a {
			grid-template-columns: 1fr;
			align-content: start;
		}
	}
</style>
