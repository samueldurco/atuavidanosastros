<script lang="ts">
	import { onMount } from 'svelte';
	import {
		formatShopPostalCode,
		readShopPostalCode,
		saveShopPostalCode
	} from '$lib/shop-postal-code';
	let saved = $state('');
	let draft = $state('');
	let error = $state('');
	let dialog: HTMLDialogElement;
	let ready = $state(false);

	onMount(() => {
		saved = readShopPostalCode();
		ready = true;
	});

	function open() {
		draft = saved;
		error = '';
		dialog.showModal();
	}

	function save(event: SubmitEvent) {
		event.preventDefault();
		const postalCode = formatShopPostalCode(draft);
		if (!postalCode) {
			error = 'Digite os oito números do CEP.';
			return;
		}
		saved = postalCode;
		saveShopPostalCode(postalCode);
		dialog.close();
	}

	function clear() {
		saved = '';
		saveShopPostalCode('');
		dialog.close();
	}
</script>

<button
	class="postal-shortcut"
	type="button"
	aria-haspopup="dialog"
	disabled={!ready}
	onclick={open}
>
	<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65">
		<path d="M19 10c0 4.7-7 10-7 10s-7-5.3-7-10a7 7 0 1 1 14 0Z" />
		<circle cx="12" cy="10" r="2.2" />
	</svg>
	<span>{saved ? `CEP ${saved}` : 'Informe seu CEP'}</span>
</button>

<dialog bind:this={dialog} aria-labelledby="shop-postal-title">
	<h2 id="shop-postal-title">CEP de entrega</h2>
	<p>Preenchemos este CEP nas peças com consulta de frete durante sua visita.</p>
	<form onsubmit={save} novalidate>
		<label for="shop-postal-shortcut">Digite seu CEP</label>
		<input
			id="shop-postal-shortcut"
			bind:value={draft}
			inputmode="numeric"
			autocomplete="postal-code"
			placeholder="00000-000"
			maxlength="9"
			required
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? 'shop-postal-error' : undefined}
			oninput={() => (error = '')}
		/>
		{#if error}<p id="shop-postal-error" class="postal-error" role="alert">{error}</p>{/if}
		<div class="postal-actions">
			<button type="submit" class="button">Salvar CEP</button>
			<button type="button" onclick={() => dialog.close()}>Cancelar</button>
			{#if saved}<button type="button" onclick={clear}>Limpar CEP</button>{/if}
		</div>
	</form>
</dialog>

<style>
	.postal-shortcut {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		min-height: 44px;
		padding: 0.375rem 0.65rem;
		border: 1px solid var(--atv-border);
		background: #faf4e7;
		color: inherit;
		cursor: pointer;
		font: inherit;
		font-size: 0.875rem;
		white-space: nowrap;
	}
	.postal-shortcut svg {
		width: 1.375rem;
		height: 1.375rem;
	}
	dialog {
		width: min(28rem, calc(100% - 2rem));
		max-height: calc(100% - 2rem);
		border: 1px solid var(--atv-border);
		background: #fbf6eb;
		color: #183746;
		padding: clamp(1rem, 5vw, 1.8rem);
	}
	dialog::backdrop {
		background: rgb(10 30 39 / 58%);
	}
	h2 {
		font: 500 1.8rem/1.1 var(--atv-font-display);
		margin: 0;
	}
	label {
		display: block;
		font-weight: 650;
	}
	input {
		margin-top: 0.35rem;
		display: block;
		padding: 0.65rem;
		min-height: 44px;
		width: 100%;
		border: 1px solid var(--atv-border);
		background: white;
		font: inherit;
	}
	.postal-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.75rem;
		margin-top: 1rem;
	}
	.postal-actions button:not(.button) {
		min-height: 44px;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}
	.postal-error {
		color: #8a2936;
		margin-bottom: 0;
	}
</style>
