<script lang="ts">
	import DigitalMediaGallery from './DigitalMediaGallery.svelte';
	import DigitalPdfPreview from './DigitalPdfPreview.svelte';
	import ReadingSamplePreview from './ReadingSamplePreview.svelte';
	import SavedReadingItem from './SavedReadingItem.svelte';
</script>

{#snippet chart()}
	<div class="reader-scene chart-scene">
		<div class="device">
			<p class="device-title">Minha área · Demonstração</p>
			<div class="saved-example">
				<SavedReadingItem title="Mapa Astral Completo" status="Na Biblioteca" />
			</div>
			<ReadingSamplePreview productId="birth-chart" compact />
		</div>
	</div>
{/snippet}

{#snippet cards()}
	<div class="reader-scene tarot-scene">
		<ReadingSamplePreview productId="tarot-situation-challenge-advice" compact />
	</div>
{/snippet}

{#snippet document()}
	<DigitalPdfPreview productId="personal-calendar" planned />
{/snippet}

<div class="showcase">
	<DigitalMediaGallery
		label="Conheça os formatos das leituras"
		slides={[
			{ title: 'Seu mapa na tela', content: chart },
			{ title: 'Cartas e posições do Tarot', content: cards },
			{ title: 'Demonstração do formato PDF', content: document }
		]}
	/>
</div>

<style>
	.showcase {
		--digital-scene-height: 20.5rem;
		min-width: 0;
	}
	.reader-scene {
		min-height: var(--digital-scene-height);
		display: grid;
		place-items: center;
		background-blend-mode: multiply;
		padding-inline: 0.75rem;
	}
	.chart-scene {
		background: #dce6df url('/brand/mvp/assets/papel-fino.webp') center/480px;
		background-blend-mode: multiply;
	}
	.tarot-scene {
		background: #ecdbbb url('/brand/mvp/assets/papel-fino.webp') center/480px;
		background-blend-mode: multiply;
	}
	.device {
		width: min(100%, 16rem);
		border: 0.45rem solid #183746;
		border-radius: 1.45rem;
		background: #183746;
		overflow: hidden;
		box-shadow: 0.3rem 0.5rem 1.3rem #173e4a35;
	}
	.device :global(.compact-sample) {
		padding: 0.32rem;
		min-height: auto;
	}
	.device-title {
		margin: 0;
		padding: 0.55rem 0.65rem;
		color: #fffbef;
		font:
			500 0.7rem/1.4 Onest,
			Arial,
			sans-serif;
	}
	.saved-example {
		padding-inline: 0.55rem;
		background: #fffbef;
	}
	.saved-example :global(.saved-item) {
		padding-block: 0.35rem;
		flex-wrap: nowrap;
		gap: 0.5rem;
	}
	.saved-example :global(.copy) {
		min-width: 0;
	}
	.saved-example :global(h3) {
		font-size: 1rem;
	}
	.saved-example :global(.paper-mark) {
		width: 1.8rem;
		height: 2rem;
		flex-basis: 1.8rem;
	}
	.saved-example :global(.paper-mark img) {
		width: 1.45rem;
		height: auto;
	}
	.device :global(.chart-preview) {
		grid-template-columns: 1fr;
	}
	.device :global(.chart-preview img) {
		width: 8rem;
		margin: 0.1rem auto;
	}
	.device :global(.chart-preview > div) {
		display: none;
	}
	.tarot-scene :global(.compact-sample) {
		min-height: auto;
		background: transparent;
	}
</style>
