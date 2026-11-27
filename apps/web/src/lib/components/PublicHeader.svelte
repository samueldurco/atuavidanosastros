<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import magazineIcons from '$lib/assets/revista-navigation.svg?url&no-inline';
	import { interestNavigation } from '$lib/data/public-navigation';
	import { magazineSections } from '$lib/data/magazine-navigation';
	import { freeTools } from '$lib/data/free-tools';
	import { shopDepartments } from '$lib/data/shop-departments';
	import BrandLogo from './BrandLogo.svelte';
	import ExploreMenu from './explore/ExploreMenu.svelte';
	import SignOutButton from './SignOutButton.svelte';
	type MenuLink = { href: string; label: string; description?: string; iconHref: string };
	type Menu = { id: string; label: string; href: string; links: MenuLink[] };
	const navigationIcons = '/brand/navigation/icons.svg';
	const menus: Menu[] = [
		{
			id: 'ferramentas',
			label: 'Ferramentas grátis',
			href: '/#ferramentas',
			links: freeTools.map((tool) => ({
				href: `/?ferramenta=${tool.id}#ferramentas`,
				label: tool.label,
				description: interestNavigation.find((topic) => topic.id === tool.topicId)?.label,
				iconHref: `${navigationIcons}#${tool.id}`
			}))
		},
		{
			id: 'produtos',
			label: 'Produtos digitais',
			href: '/leituras',
			links: [
				{
					href: '/atv-mais',
					label: 'Assinatura ATV+',
					description: 'Leituras para acompanhar seus ciclos',
					iconHref: `${navigationIcons}#atv-mais`
				},
				{
					href: '/lancamentos',
					label: 'Lançamentos',
					description: 'Novas leituras para situações concretas',
					iconHref: `${navigationIcons}#lancamentos`
				},
				{
					href: '/leituras',
					label: 'Leituras avulsas',
					description: 'Escolha o tema que faz sentido agora',
					iconHref: `${navigationIcons}#leituras-avulsas`
				}
			]
		},
		{
			id: 'explorar',
			label: 'Explorar',
			href: '/explorar',
			links: []
		},
		{
			id: 'revista',
			label: 'Revista',
			href: '/revista',
			links: magazineSections.map((section) => ({
				href: `/revista#${section.id}`,
				label: section.label,
				iconHref: `${magazineIcons}#revista-${section.id}`
			}))
		},
		{
			id: 'loja',
			label: 'Loja',
			href: '/loja',
			links: [
				{
					href: '/loja',
					label: 'Loja dos Signos',
					description: 'Roupas, objetos e artes dos signos',
					iconHref: `${navigationIcons}#colecoes`
				},
				{
					href: '/loja/livraria',
					label: 'Livraria ATVNA',
					description: 'Livros e clube Céu de Papel em preparação',
					iconHref: `${navigationIcons}#leituras-avulsas`
				},
				...shopDepartments.map(({ id, href, label, description }) => ({
					href,
					label,
					description,
					iconHref: `${navigationIcons}#${id}`
				})),
				{
					href: '/loja?ver=colecoes#colecoes',
					label: 'Coleções',
					description: 'Os 12 signos e coleções temáticas',
					iconHref: `${navigationIcons}#colecoes`
				}
			]
		}
	];
	let mobileOpen = $state(false);
	let active = $state<string | null>(null);
	let ready = $state(false);
	let compactHeader = $state(false);
	const isBookshop = $derived(/^\/loja\/livraria\/?$/.test(page.url.pathname));
	let headerSlot: HTMLDivElement;
	let header: HTMLElement;
	let menuButton: HTMLButtonElement;
	let lastTrigger: HTMLButtonElement | null = null;
	onMount(() => {
		ready = true;
	});
	$effect(() => {
		if (!isBookshop) return;

		let previousScroll = Math.max(0, window.scrollY);
		let directionStart = previousScroll;
		let scrollingUp = false;

		function onScroll() {
			const scroll = Math.max(0, window.scrollY);
			if (scroll === previousScroll) return;

			const movingUp = scroll < previousScroll;
			if (movingUp !== scrollingUp) {
				scrollingUp = movingUp;
				directionStart = previousScroll;
			}
			previousScroll = scroll;

			const interacting =
				mobileOpen || active !== null || header.querySelector(':focus-visible') !== null;
			const revealAfter = Math.max(240, window.innerHeight / 3);
			if (scroll === 0 || (scroll <= headerSlot.offsetHeight && !interacting)) {
				compactHeader = false;
			} else if (movingUp && directionStart >= revealAfter && directionStart - scroll >= 16) {
				compactHeader = true;
			} else if (!movingUp && scroll - directionStart >= 16 && !interacting) {
				compactHeader = false;
			}
		}

		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			compactHeader = false;
		};
	});
	function dismiss() {
		active = null;
		mobileOpen = false;
	}
	function onKey(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		if (active) {
			active = null;
			lastTrigger?.focus();
		} else if (mobileOpen) {
			mobileOpen = false;
			menuButton?.focus();
		}
	}
	function outside(event: MouseEvent) {
		if (event.target instanceof Node && !header?.contains(event.target)) dismiss();
	}
</script>

<svelte:window onkeydown={onKey} onclick={outside} />
<div bind:this={headerSlot} class="header-slot" class:bookshop-header={isBookshop}>
	<header
		bind:this={header}
		class="site-header approved-header"
		class:compact-scroll={compactHeader}
		data-stitch="SH-01"
	>
		<div class="approved-header-inner">
			<a href="/" class="brand" aria-label="A Tua Vida nos Astros — início" onclick={dismiss}
				><BrandLogo compact /></a
			>
			<button
				bind:this={menuButton}
				class="mobile-menu"
				disabled={!ready}
				aria-expanded={mobileOpen}
				aria-controls="approved-navigation"
				aria-label={mobileOpen ? 'Fechar menu' : 'Menu'}
				onclick={() => {
					mobileOpen = !mobileOpen;
					if (!mobileOpen) active = null;
				}}
				>{mobileOpen ? 'Fechar' : 'Menu'}
				<span aria-hidden="true">{mobileOpen ? '×' : '☰'}</span></button
			>
			<nav id="approved-navigation" class:mobile-open={mobileOpen} aria-label="Navegação principal">
				{#each menus as menu (menu.id)}
					<div class="nav-section">
						<button
							class="nav-trigger"
							disabled={!ready}
							aria-expanded={active === menu.id}
							aria-controls={`nav-${menu.id}`}
							onclick={(event) => {
								lastTrigger = event.currentTarget;
								active = active === menu.id ? null : menu.id;
							}}>{menu.label}<span aria-hidden="true">⌄</span></button
						>
						{#if active === menu.id}
							<div
								class="nav-panel"
								class:explore-panel={menu.id === 'explorar'}
								id={`nav-${menu.id}`}
							>
								<div class="nav-panel-heading">
									<span>{menu.label}</span><a href={menu.href} onclick={dismiss}
										>Ver tudo <span aria-hidden="true">↗</span></a
									>
								</div>
								{#if menu.id === 'explorar'}
									<ExploreMenu onNavigate={dismiss} />
								{:else}
									<div class="nav-panel-grid">
										{#each menu.links as link (link.href)}
											<a
												href={link.href}
												class="nav-item"
												onclick={dismiss}
												aria-current={page.url.pathname + page.url.search === link.href
													? 'page'
													: undefined}
											>
												<svg
													viewBox="0 0 48 48"
													fill="none"
													stroke="currentColor"
													stroke-width="1.65"
													stroke-linecap="round"
													stroke-linejoin="round"
													aria-hidden="true"><use href={link.iconHref} /></svg
												>
												<span>
													<strong>{link.label}</strong>
													{#if link.description}<small>{link.description}</small>{/if}
												</span>
											</a>
										{/each}
									</div>
								{/if}
							</div>
						{/if}
					</div>
				{/each}
				<a class="account-link" href={page.data.user ? '/dashboard' : '/entrar'} onclick={dismiss}
					>{isBookshop && !page.data.user ? 'Entre ou cadastre-se' : 'Minha área'}
					<span aria-hidden="true">↗</span></a
				>
				{#if page.data.user}<SignOutButton />{/if}
			</nav>
		</div>
	</header>
</div>

<style>
	.header-slot:not(.bookshop-header) {
		display: contents;
	}
	.bookshop-header {
		--expanded-header-row: 92px;
		--compact-header-row: 60px;
		min-height: calc(var(--expanded-header-row) + 1px);
	}
	.bookshop-header .approved-header-inner {
		min-height: var(--expanded-header-row);
	}
	.bookshop-header .compact-scroll {
		position: fixed;
		inset: 0 0 auto;
		box-shadow: 0 6px 18px #06222b29;
	}
	.bookshop-header .compact-scroll .approved-header-inner {
		min-height: var(--compact-header-row);
	}
	@media (max-width: 1120px) {
		.bookshop-header {
			--expanded-header-row: 82px;
		}
	}
	@media (max-width: 960px) {
		.bookshop-header {
			--expanded-header-row: 78px;
		}
	}
	.approved-header {
		container: approved-header / inline-size;
		position: relative;
		z-index: 40;
		background: #103344;
		color: #fff6df;
		border-bottom: 1px solid #f7e9ce28;
	}
	.approved-header-inner {
		max-width: 1320px;
		width: calc(100% - 64px);
		min-height: 92px;
		margin: auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 28px;
	}
	.brand {
		flex: 0 0 auto;
		text-decoration: none;
	}
	#approved-navigation {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.nav-trigger,
	.account-link,
	.mobile-menu {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 9px;
		min-height: 44px;
		padding: 12px 10px;
		border: 0;
		background: none;
		color: inherit;
		font: 500 12px/1.35 var(--atv-font-ui);
		text-decoration: none;
		cursor: pointer;
	}
	.nav-trigger[aria-expanded='true'],
	.nav-trigger:hover,
	.account-link:hover {
		color: #edcb95;
	}
	.account-link {
		margin-left: 8px;
		border: 1px solid #f7e9ce44;
		padding-inline: 14px;
	}
	.nav-panel {
		position: absolute;
		top: calc(100% - 1px);
		right: max(32px, calc((100% - 1320px) / 2));
		width: min(800px, calc(100% - 64px));
		max-height: calc(100dvh - 110px);
		overflow-y: auto;
		padding: 22px 28px 25px;
		border: 1px solid #c8ad7f;
		background: #f7eedc;
		color: #163849;
		box-shadow: 0 18px 38px #06222b30;
	}
	.explore-panel {
		width: min(960px, calc(100% - 64px));
	}
	.nav-panel-heading {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		margin-bottom: 12px;
		border-bottom: 1px solid #173b4929;
		padding-bottom: 12px;
	}
	.nav-panel-heading > span {
		font: 400 27px/1.2 var(--atv-font-display);
	}
	.nav-panel-heading a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 12px;
		color: inherit;
	}
	.nav-panel-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 4px 18px;
	}
	.nav-item {
		min-height: 74px;
		display: flex;
		gap: 10px;
		align-items: center;
		padding: 8px 0;
		border-bottom: 1px solid #173b491a;
		color: inherit;
		text-decoration: none;
	}
	.nav-item:hover strong {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.nav-item svg {
		width: 43px;
		height: 43px;
		flex: 0 0 43px;
	}
	.nav-item strong {
		display: block;
		font-size: 12px;
		line-height: 1.4;
		font-weight: 600;
	}
	.nav-item small {
		display: block;
		margin-top: 4px;
		font-size: 10px;
		line-height: 1.4;
		color: #52626a;
	}
	@container approved-header (min-width: 1121px) {
		.bookshop-header :is(.nav-trigger, .account-link, .nav-panel-heading a, .nav-item strong) {
			font-size: 14px;
		}
		.bookshop-header .nav-item small {
			font-size: 13px;
		}
		.bookshop-header :is(.nav-trigger, .account-link) > span {
			font-size: 16px;
		}
	}
	.mobile-menu {
		display: none;
	}
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid #c89b4d;
		outline-offset: 3px;
	}
	@container approved-header (max-width: 1120px) {
		.approved-header-inner {
			width: calc(100% - 40px);
			min-height: 82px;
			gap: 12px;
		}
		.nav-trigger,
		.account-link {
			font-size: 11px;
			padding-inline: 7px;
			gap: 5px;
		}
	}
	@container approved-header (max-width: 960px) {
		.approved-header-inner {
			min-height: 78px;
		}
		.mobile-menu {
			display: flex;
			font-size: 13px;
		}
		.mobile-menu span {
			font-size: 22px;
		}
		#approved-navigation {
			display: none;
			position: absolute;
			inset: 100% 0 auto;
			background: #103344;
			padding: 10px 20px 24px;
			max-height: calc(100dvh - 78px);
			overflow-y: auto;
			box-shadow: 0 18px 30px #06222b30;
		}
		#approved-navigation.mobile-open {
			display: block;
		}
		.compact-scroll #approved-navigation {
			max-height: calc(100dvh - var(--compact-header-row) - 1px);
		}
		.nav-trigger {
			width: 100%;
			font-size: 14px;
			padding: 16px 2px;
			border-bottom: 1px solid #f7e9ce28;
		}
		.nav-panel,
		.explore-panel {
			position: static;
			width: 100%;
			max-height: none;
			padding: 14px;
			box-shadow: none;
			margin: 5px 0 12px;
		}
		.nav-panel-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 4px 12px;
		}
		.nav-panel-heading > span {
			font-size: 24px;
		}
		.nav-item {
			min-height: 70px;
			gap: 6px;
		}
		.nav-item svg {
			width: 33px;
			height: 33px;
			flex-basis: 33px;
		}
		.account-link {
			display: inline-flex;
			margin: 18px 0 0;
			padding-inline: 18px;
			font-size: 13px;
		}
	}
	@container approved-header (max-width: 360px) {
		.nav-panel-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
