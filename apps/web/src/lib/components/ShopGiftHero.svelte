<script lang="ts">
	import { shopPreviews } from '$lib/data/shop-products';
	const gifts = ['camiseta-oversized-taurus', 'caneca-aries', 'caderno-aquario'].flatMap((slug) => {
		const piece = shopPreviews.find((item) => item.slug === slug);
		if (!piece) return [];
		const images = piece.colors[0].images;
		return [{ slug, title: piece.title, image: images[1] ?? images[0] }];
	});
</script>

<section class="gift-hero" aria-labelledby="gift-hero-title">
	<div class="gift-copy">
		<h2 id="gift-hero-title">Presentes com o signo de quem você gosta</h2>
		<p>
			Canecas, cadernos e roupas com as artes dos signos. Encontre uma peça para a casa, para vestir
			ou levar na bolsa.
		</p>
		<div class="gift-links">
			<a class="button" href="#vitrine">Explorar os presentes <span aria-hidden="true">↓</span></a>
			<a class="collections-link" href="#colecoes-em-destaque">Ver coleções em destaque</a>
		</div>
	</div>
	<div class="gift-images">
		{#each gifts as gift, index (gift.slug)}
			<a href={`/loja/peca/${gift.slug}`} aria-label={`Ver ${gift.title}`}>
				<img
					src={gift.image.src}
					alt={gift.image.alt}
					width="384"
					height="384"
					fetchpriority={index === 0 ? 'high' : 'auto'}
					decoding="async"
				/>
			</a>
		{/each}
	</div>
</section>

<style>
	.gift-hero {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		align-items: center;
		gap: clamp(1.5rem, 4vw, 4rem);
		padding: clamp(1.15rem, 3.5vw, 3.5rem);
		background: radial-gradient(ellipse at right, #f2dec2, transparent 70%), #ecddc6;
		border: 1px solid #bca789;
		color: #183746;
	}
	h2 {
		max-width: 11ch;
		font: 500 clamp(2.5rem, 4.5vw, 5rem)/0.98 var(--atv-font-display);
		letter-spacing: -0.035em;
		margin: 0;
	}
	p {
		max-width: 24rem;
		line-height: 1.55;
		margin: 1.2rem 0 1.5rem;
	}
	.gift-links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem 1.2rem;
	}
	.collections-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.gift-images {
		display: grid;
		grid-template-columns: minmax(0, 1.8fr) minmax(0, 1fr);
		gap: clamp(0.45rem, 1.1vw, 1rem);
	}
	.gift-images a {
		min-width: 0;
		display: block;
		border: 1px solid rgb(85 58 31 / 34%);
		overflow: hidden;
		background: #f4ebdc;
	}
	.gift-images a:first-child {
		grid-row: span 2;
	}
	img {
		display: block;
		width: 100%;
		height: 100%;
		aspect-ratio: 1;
		object-fit: contain;
	}
	@media (max-width: 760px) {
		.gift-hero {
			grid-template-columns: minmax(0, 1fr);
		}
		h2 {
			max-width: 14ch;
		}
		.gift-images {
			max-width: 33rem;
		}
	}
</style>
