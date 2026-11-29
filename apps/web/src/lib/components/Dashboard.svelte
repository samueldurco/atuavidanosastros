<script lang="ts">
	import type { Snippet } from 'svelte';
	import { universes } from '$lib/data/site';
	import { customerOffers } from '$lib/data/product-copy';
	import { privateUniverseVisual } from '$lib/data/mvp-private-visual';
	import '$lib/styles/mvp-private.css';
	import PageIntro from '$lib/components/ui/PageIntro.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import StatePanel from '$lib/components/ui/StatePanel.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { natalSummaryCopy, type DashboardData } from '$lib/dashboard';
	import DashboardContinuity from '$lib/components/DashboardContinuity.svelte';
	import SavedReadingItem from '$lib/components/SavedReadingItem.svelte';

	let {
		data,
		ownedDigitalIds = [],
		next
	}: {
		data: DashboardData;
		ownedDigitalIds?: string[];
		next?: Snippet;
	} = $props();
	const natalCopy = $derived(natalSummaryCopy(data.natal));
	const ownedReadings = $derived(customerOffers.filter(({ id }) => ownedDigitalIds.includes(id)));
</script>

<svelte:head
	><title>Minha conta — A Tua Vida nos Astros</title><meta
		name="robots"
		content="noindex,nofollow"
	/></svelte:head
>
<div class="mvp-private" data-mvp-private="dashboard" data-stitch="MEM-01">
	<PageIntro
		eyebrow="Área pessoal"
		title="Minha área"
		description={data.preview
			? 'Entre para acessar suas leituras salvas e seus dados de nascimento.'
			: 'Acesse suas leituras salvas ou escolha um tema para conhecer.'}
	/>
	{#if data.libraryError}<StatePanel
			kind="error"
			title="Sua Biblioteca não carregou agora."
			description="Tente novamente em alguns instantes. Seus resultados salvos continuam na sua conta."
			><Button href="/dashboard" variant="secondary">Tentar novamente</Button></StatePanel
		>{/if}
	<section class="attention" aria-labelledby="attention-title">
		<div>
			{#if data.items.length}
				<p class="eyebrow">Sua última leitura</p>
				<h2 id="attention-title">{data.items[0].title}</h2>
				<p>Abra o resultado que você salvou na Biblioteca.</p>
				<Button href={`/biblioteca/${data.items[0].id}`}>Abrir leitura</Button>
			{:else if ownedReadings.length}
				<h2 id="attention-title">Suas leituras adquiridas</h2>
				<p>Encontre as leituras da sua conta e confira como acessá-las.</p>
				<Button href="#leituras-adquiridas">Ver minhas leituras</Button>
			{:else}
				<p class="eyebrow">Mapa astral, previsões e mais</p>
				<h2 id="attention-title">Conheça as leituras de astrologia</h2>
				<p>Explore seu mapa astral, amor, carreira e dinheiro, Tarot ou sonhos.</p>
				<Button href="#paths-title">Ver os temas</Button>
			{/if}
		</div>
		<div class="attention-note">
			<strong>Seus dados de nascimento</strong>
			<p>
				Data, hora e local de nascimento são usados para calcular seu mapa astral. Você pode salvar
				esses dados na sua conta.
			</p>
			<a href={natalCopy.href}>{natalCopy.action} →</a>
		</div>
	</section>
	<div class="dashboard-grid">
		<div id="minhas-leituras">
			<section aria-labelledby="resume-title">
				<div class="section-label">
					<h2 id="resume-title">Leituras salvas</h2>
					<a href="/biblioteca">Ver Biblioteca →</a>
				</div>
				{#if data.items.length}<div class="recent-list">
						{#each data.items as item (item.id)}
							<SavedReadingItem
								title={item.title}
								date={item.created_at}
								href={`/biblioteca/${item.id}`}
							/>
						{/each}
					</div>
				{:else if !data.libraryError}<StatePanel
						title="Você ainda não tem leituras salvas."
						description="Os resultados que você salvar aparecerão aqui. Conheça as leituras e veja a disponibilidade de cada uma."
						><Button href="/meu-ceu" variant="secondary">Conhecer as leituras do mapa astral</Button
						></StatePanel
					>{/if}
			</section>
			{#if ownedReadings.length}
				<section class="owned-readings" aria-labelledby="leituras-adquiridas">
					<div class="section-label">
						<h2 id="leituras-adquiridas">Leituras adquiridas</h2>
					</div>
					{#each ownedReadings as offer (offer.id)}
						<SavedReadingItem
							title={offer.name}
							status="Na sua conta"
							href={offer.state === 'ACTIVE' && offer.personalized
								? `/biblioteca/nova/${offer.id}`
								: undefined}
							action="Iniciar leitura"
						/>
					{/each}
				</section>
			{/if}
			<DashboardContinuity summary={data.continuity} />
		</div>
		<aside>
			<Card eyebrow="Como funciona" title="Entenda sua leitura"
				><p class="context-copy">
					Veja quais dados são usados no cálculo e como a interpretação é feita.
				</p>
				<a href="/metodo">Como fazemos as leituras →</a></Card
			>
			<div class="account-note">
				<h2>{natalCopy.title}</h2>
				<p>{natalCopy.description}</p>
				<a class="natal-action" href={natalCopy.href}>{natalCopy.action} →</a>
			</div>
			<div class="account-note">
				<strong>Seus dados pessoais</strong>
				<p>Consulte as opções para guardar, revisar e excluir seus dados.</p>
				<a href="/privacidade">Privacidade e dados →</a>
			</div>
		</aside>
	</div>
	{#if next}{@render next()}{/if}
	<section class="universe-section" aria-labelledby="paths-title">
		<p class="eyebrow">Escolha um tema</p>
		<h2 id="paths-title">O que você quer conhecer?</h2>
		<div class="universe-grid">
			{#each universes as universe (universe.slug)}
				{@const visual = privateUniverseVisual(universe.slug)}
				<a href={`/${universe.slug}`} style={`--private-universe: ${visual.color}`}
					><span class="universe-art" aria-hidden="true"
						><img src={visual.image} alt="" width="140" height="140" loading="lazy" /></span
					>
					<div>
						<h3>{universe.title}</h3>
						<p>{universe.eyebrow}</p>
					</div>
					<span aria-hidden="true">↗</span></a
				>{/each}
		</div>
	</section>
</div>

<style>
	.attention {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 0.75fr);
		gap: 2.5rem;
		padding: clamp(1.5rem, 3vw, 2.5rem);
		border: 1px solid var(--atv-border);
		border-top: 3px solid var(--atv-gold-500);
		background: var(--atv-surface-card);
		border-radius: var(--atv-radius-md);
		margin-block: 1.5rem 2.5rem;
	}
	.attention h2 {
		margin: 0;
		max-width: 30rem;
		font: 500 clamp(1.8rem, 3vw, 2.6rem)/1.15 var(--atv-font-display);
	}
	.attention p {
		color: var(--atv-text-secondary);
		max-width: 38rem;
	}
	.attention > div > p:not(.eyebrow) {
		font: 400 1.1875rem/1.6 var(--atv-font-editorial);
		margin-bottom: 1.5rem;
	}
	.attention-note {
		border-left: 1px solid var(--atv-border);
		padding-left: 2rem;
		font-size: 0.85rem;
	}
	.dashboard-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
		gap: 2rem;
	}
	.section-label {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1.25rem;
	}
	.section-label h2 {
		margin: 0;
		font: 500 1.6rem var(--atv-font-display);
	}
	.section-label a {
		font-size: 0.85rem;
	}
	.owned-readings {
		margin-block: 2rem;
	}
	.context-copy,
	.account-note p {
		color: var(--atv-text-secondary);
	}
	.account-note {
		margin-top: 1.5rem;
		padding: 1.5rem;
		border-top: 1px solid var(--atv-border);
		font-size: 0.85rem;
	}
	.account-note h2 {
		margin: 0;
		font: 500 1.4rem/1.25 var(--atv-font-display);
	}
	.natal-action {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	.universe-section {
		margin-top: 3rem;
	}
	.universe-section h2 {
		font: 500 2rem var(--atv-font-display);
	}
	.universe-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
	}
	.universe-grid a {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		padding: 1.25rem 0;
		border-top: 1px solid var(--atv-border);
		text-decoration: none;
		color: var(--atv-text-primary);
	}
	.universe-grid a > div {
		flex: 1;
	}
	.universe-grid h3 {
		margin: 0;
		font: 500 1.35rem var(--atv-font-display);
	}
	.universe-grid p {
		font-size: 0.8rem;
		color: var(--atv-text-secondary);
		margin: 0.4rem 0 0;
	}
	@media (max-width: 1200px) {
		.dashboard-grid {
			grid-template-columns: 1fr;
		}
		.dashboard-grid aside {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 1rem;
		}
	}
	@media (max-width: 767px) {
		.attention,
		.dashboard-grid aside {
			grid-template-columns: 1fr;
		}
		.attention-note {
			border-left: 0;
			border-top: 1px solid var(--atv-border);
			padding: 1.5rem 0 0;
		}
		.universe-grid {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 400px) {
		.universe-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
