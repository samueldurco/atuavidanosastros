<script lang="ts">
	import { untrack } from 'svelte';
	import { SvelteMap, SvelteURLSearchParams } from 'svelte/reactivity';
	import {
		clearRecentViews,
		physicalRecentPrefix,
		pruneRecentViews,
		readRecentViews,
		recentChangedEvent,
		type RecentCatalogItem,
		type RecentScope
	} from '$lib/recent-views';
	import type { ShopCatalogProduct } from '$lib/server/shop/shopify-storefront';

	let {
		scopes,
		exclude = []
	}: {
		scopes: readonly RecentScope[];
		exclude?: readonly string[];
	} = $props();
	const scopeKey = $derived([...scopes].sort().join(','));
	let cards = $state<RecentCatalogItem[]>([]);
	let expanded = $state(false);

	async function isConfirmedUnavailable(path: string, signal: AbortSignal) {
		const slug = path.slice(physicalRecentPrefix.length);
		try {
			const response = await fetch(`/api/shop/product/${encodeURIComponent(slug)}`, { signal });
			if (!response.ok && response.status !== 404 && response.status !== 409) return false;
			const data = (await response.json()) as {
				ok?: boolean;
				code?: string;
				product?: ShopCatalogProduct | null;
			};
			if (response.status === 404) return data.code === 'product_not_found';
			if (response.status === 409) return data.code === 'variant_unavailable';
			if (data.ok !== true) return false;
			return (
				data.product === null ||
				data.product?.availableForSale === false ||
				(Array.isArray(data.product?.variants) &&
					data.product.variants.every((variant) => variant.availableForSale === false))
			);
		} catch {
			return false;
		}
	}

	$effect(() => {
		const requestedScopes = scopeKey.split(',') as RecentScope[];
		const excluded = new Set(exclude);
		let request: AbortController | undefined;

		async function refresh() {
			request?.abort();
			const views = readRecentViews().filter((view) => requestedScopes.includes(view.scope));
			if (!views.length) {
				cards = [];
				expanded = false;
				return;
			}
			const active = new AbortController();
			request = active;
			try {
				const query = new SvelteURLSearchParams({ area: scopeKey });
				for (const view of views) {
					if (view.scope === 'physical' && view.path.startsWith(physicalRecentPrefix)) {
						query.append('peca', view.path.slice(physicalRecentPrefix.length));
					}
				}
				const response = await fetch(`/api/catalogo-publico-recentes?${query}`, {
					signal: active.signal
				});
				if (!response.ok) return;
				const catalog: RecentCatalogItem[] = await response.json();
				if (active.signal.aborted) return;
				const byPath = new SvelteMap(catalog.map((item) => [item.path, item]));
				const physical = views.filter(
					({ scope, path }) =>
						scope === 'physical' && byPath.get(path)?.scope === scope && !excluded.has(path)
				);
				await Promise.all(
					physical.map(async ({ path }) => {
						if (await isConfirmedUnavailable(path, active.signal)) byPath.delete(path);
					})
				);
				if (active.signal.aborted) return;
				cards = views.flatMap((view) => {
					const item = byPath.get(view.path);
					return item?.scope === view.scope && !excluded.has(item.path) ? [item] : [];
				});
				pruneRecentViews(views.filter(({ scope, path }) => byPath.get(path)?.scope !== scope));
			} catch {
				// An interrupted or offline request leaves the stored references intact.
			}
		}

		void untrack(refresh);
		window.addEventListener(recentChangedEvent, refresh);
		window.addEventListener('storage', refresh);
		return () => {
			request?.abort();
			window.removeEventListener(recentChangedEvent, refresh);
			window.removeEventListener('storage', refresh);
		};
	});
</script>

{#if cards.length}
	<section class="recent" aria-label="Vistos recentemente">
		<header>
			<h2>Vistos recentemente</h2>
			<button type="button" onclick={() => clearRecentViews(scopes)}>Limpar histórico</button>
		</header>
		<ul>
			{#each cards.slice(0, expanded ? cards.length : 4) as item (item.path)}
				<li>
					<a href={item.path}>
						<small
							>{item.scope === 'digital'
								? 'Leitura digital'
								: item.scope === 'physical'
									? 'Loja dos Signos'
									: 'Revista'}</small
						>
						<strong>{item.title}</strong>
					</a>
				</li>
			{/each}
		</ul>
		{#if cards.length > 4}
			<button type="button" aria-expanded={expanded} onclick={() => (expanded = !expanded)}
				>{expanded ? 'Mostrar menos' : 'Ver todo o histórico'}</button
			>
		{/if}
	</section>
{/if}

<style>
	.recent {
		padding: clamp(1rem, 3vw, 2rem);
		border: 1px solid #17374630;
		background: #f8f3e7;
		color: #123544;
		margin-block: clamp(1.75rem, 4vw, 3rem);
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.25rem 1.5rem;
		flex-wrap: wrap;
	}
	h2 {
		font: 500 clamp(1.6rem, 3vw, 2.2rem) / 1.15 var(--serif, Georgia, serif);
		margin: 0;
	}
	button {
		min-height: 44px;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		background: transparent;
		border: 0;
		padding: 0;
		cursor: pointer;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		gap: 0.65rem;
		list-style: none;
		padding: 0;
		margin: 0.75rem 0 0;
	}
	li a {
		display: grid;
		align-content: start;
		gap: 0.35rem;
		color: inherit;
		border: 1px solid #17374630;
		height: 100%;
		padding: 0.8rem;
		text-decoration: none;
	}
	li a:is(:hover, :focus-visible) strong {
		text-decoration: underline;
		text-underline-offset: 0.22em;
	}
	small {
		color: #49606a;
	}
</style>
