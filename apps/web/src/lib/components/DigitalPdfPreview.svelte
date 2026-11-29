<script lang="ts">
	import { readingSample } from '$lib/data/reading-samples';
	import { customerProduct } from '$lib/data/product-copy';
	import MvpProductArt from './MvpProductArt.svelte';

	let { productId, planned = false }: { productId: string; planned?: boolean } = $props();
	const sample = $derived(readingSample(productId));
	const product = $derived(customerProduct(productId));
</script>

{#if sample && product}
	<div class="document-scene">
		<div class="sheet">
			<p class="document-brand">
				<span>ATVNA</span><span>{planned ? 'Formato PDF previsto' : 'Exemplo em PDF'}</span>
			</p>
			<div class="art" aria-hidden="true"><MvpProductArt {productId} /></div>
			<p class="document-title">{product.name}</p>
			<p class="document-chapter">{sample.sections[0].title}</p>
			<p class="document-excerpt">{sample.sections[0].text.split('. ')[0]}.</p>
			<p class="document-note">Amostra com dados fictícios</p>
		</div>
	</div>
{/if}

<style>
	.document-scene {
		display: grid;
		place-items: center;
		min-height: var(--digital-scene-height, 22rem);
		padding: 1.25rem;
		background: #e3d7bd url('/brand/mvp/assets/papel-fino.webp') center/440px;
		background-blend-mode: multiply;
	}
	.sheet {
		width: min(100%, 19rem);
		box-sizing: border-box;
		padding: 1rem 1.15rem;
		background: #fff9ec;
		border: 1px solid #a89e84;
		box-shadow:
			0.4rem 0.45rem 0 #decfae,
			0.65rem 0.75rem 1rem #19394826;
	}
	.sheet p {
		margin: 0;
	}
	.document-brand {
		display: flex;
		justify-content: space-between;
		gap: 0.65rem;
		padding-bottom: 0.55rem;
		border-bottom: 1px solid #b8ad95;
		font:
			600 0.69rem/1.35 Onest,
			Arial,
			sans-serif;
		color: #4b605e;
	}
	.art {
		width: 6rem;
		height: 5.4rem;
		margin: 0.7rem auto 0.5rem;
	}
	.art :global(img),
	.art :global(svg) {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.sheet .document-title {
		font:
			500 1.4rem/1.15 Newsreader,
			Georgia,
			serif;
		margin-bottom: 0.6rem;
	}
	.document-chapter {
		font:
			600 0.8rem/1.35 Onest,
			Arial,
			sans-serif;
		color: #625233;
	}
	.sheet .document-excerpt {
		margin-block: 0.25rem 0.8rem;
		font:
			400 0.8rem/1.55 Onest,
			Arial,
			sans-serif;
	}
	.document-note {
		font:
			400 0.72rem/1.4 Onest,
			Arial,
			sans-serif;
		color: #4b605e;
	}
</style>
