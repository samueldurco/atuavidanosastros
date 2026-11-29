<script lang="ts">
	let {
		title,
		status = 'Na sua Biblioteca',
		date,
		href,
		action = 'Abrir leitura'
	}: {
		title: string;
		status?: string;
		date?: string;
		href?: string;
		action?: string;
	} = $props();
	const dateFormat = new Intl.DateTimeFormat('pt-BR', {
		dateStyle: 'medium',
		timeZone: 'America/Sao_Paulo'
	});
</script>

<article class="saved-item">
	<span class="paper-mark" aria-hidden="true"
		><img src="/brand/mvp/assets/marca-escura.svg" alt="" width="38" height="38" /></span
	>
	<div class="copy">
		<p class="status">{status}</p>
		<h3>{title}</h3>
		{#if date}<p>Salvo em <time datetime={date}>{dateFormat.format(new Date(date))}</time></p>{/if}
	</div>
	{#if href}<a {href} aria-label={`${action}: ${title}`}
			>{action} <span aria-hidden="true">→</span></a
		>{/if}
</article>

<style>
	.saved-item {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem 1rem;
		align-items: center;
		padding: 1.1rem 0;
		border-bottom: 1px solid var(--atv-border, #ada491);
	}
	.copy {
		flex: 1;
		min-width: min(12rem, 100%);
	}
	h3 {
		margin: 0;
		font: 500 1.4rem/1.24 var(--atv-font-display, Newsreader, Georgia, serif);
	}
	p {
		margin: 0.35rem 0 0;
		color: var(--atv-text-secondary, #4d5d63);
		font-size: 0.9rem;
	}
	.status {
		margin: 0 0 0.25rem;
		font-size: 0.8rem;
		font-weight: 600;
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		min-height: 44px;
		font-size: 0.9rem;
	}
	.paper-mark {
		display: grid;
		place-items: center;
		flex: 0 0 2.5rem;
		height: 3.3rem;
		border: 1px solid var(--atv-gold-500, #a17b4d);
		background: var(--atv-surface-card, #f9f1dc);
	}
</style>
