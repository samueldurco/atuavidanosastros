<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	let { label, slides }: { label: string; slides: { title: string; content: Snippet }[] } =
		$props();
	let index = $state(0);
	let ready = $state(false);
	let touch: { x: number; y: number } | undefined;
	const active = $derived(Math.min(index, slides.length - 1));
	const titleId = $props.id();
	onMount(() => {
		ready = true;
	});

	function step(delta: number) {
		index = (active + delta + slides.length) % slides.length;
	}

	function navigate(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		switch (event.key) {
			case 'ArrowLeft':
				step(-1);
				break;
			case 'ArrowRight':
				step(1);
				break;
			case 'Home':
				index = 0;
				break;
			case 'End':
				index = slides.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
	}

	function swipe(event: TouchEvent) {
		const end = event.changedTouches[0];
		if (!touch || !end) return;
		const x = end.clientX - touch.x;
		const y = end.clientY - touch.y;
		touch = undefined;
		if (Math.abs(x) >= 45 && Math.abs(x) > Math.abs(y) * 1.25) step(x < 0 ? 1 : -1);
	}
</script>

{#if slides.length > 1}
	<section class="gallery" aria-label={label} aria-roledescription="carrossel">
		<div
			class="frame"
			role="group"
			aria-roledescription="imagem"
			aria-labelledby={titleId}
			ontouchstart={(event) => {
				const start = event.touches[0];
				touch = event.touches.length === 1 ? { x: start.clientX, y: start.clientY } : undefined;
			}}
			ontouchend={swipe}
			ontouchcancel={() => (touch = undefined)}
		>
			{#key slides[active].title}
				{@render slides[active].content()}
			{/key}
		</div>
		<div class="controls">
			<button
				type="button"
				disabled={!ready}
				onclick={() => step(-1)}
				onkeydown={navigate}
				aria-label="Imagem anterior"
			>
				<svg
					width="22"
					height="22"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg
				>
			</button>
			<p aria-live="polite" aria-atomic="true">
				<strong id={titleId}>{slides[active].title}</strong>
				<span>{active + 1} de {slides.length}</span>
			</p>
			<button
				type="button"
				disabled={!ready}
				onclick={() => step(1)}
				onkeydown={navigate}
				aria-label="Próxima imagem"
			>
				<svg
					width="22"
					height="22"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg
				>
			</button>
		</div>
	</section>
{:else if slides.length === 1}
	{@render slides[0].content()}
{/if}

<style>
	.gallery {
		display: grid;
		min-width: 0;
		border: 1px solid #a7a396;
		background: #fff9ec;
		color: #183746;
	}
	.frame {
		touch-action: pan-y pinch-zoom;
		min-width: 0;
		overflow: hidden;
	}
	.controls {
		display: grid;
		grid-template-columns: 44px 1fr 44px;
		align-items: stretch;
		border-top: 1px solid #a7a396;
	}
	.controls button {
		display: grid;
		place-items: center;
		min-height: 44px;
		border: 0;
		color: #183746;
		background: transparent;
		cursor: pointer;
	}
	.controls button:hover {
		background: #dfe8df;
	}
	.controls button:focus-visible {
		outline: 2px solid #80522d;
		outline-offset: -3px;
	}
	.controls p {
		display: flex;
		justify-content: center;
		align-items: center;
		flex-wrap: wrap;
		column-gap: 0.7rem;
		padding: 0.25rem;
		margin: 0;
		font:
			400 0.8rem/1.4 Onest,
			Arial,
			sans-serif;
		text-align: center;
	}
	.controls strong {
		font-weight: 600;
	}
	.controls span {
		color: #4d5d63;
		white-space: nowrap;
	}
</style>
