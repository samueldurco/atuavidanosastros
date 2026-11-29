<script lang="ts">
	import BookSeal from '$lib/components/bookshop/BookSeal.svelte';

	const artPath = '/brand/mvp/assets/livraria/';
	const themes = [
		{
			id: 'astrologia',
			title: 'Astrologia',
			note: 'Aprenda a ler o mapa astral e acompanhe os ciclos do céu.',
			action: 'Começar pelo mapa astral',
			guide: {
				title: 'Mapa astral: como começar a ler',
				note: 'Veja por onde começar com Sol, Lua e Ascendente.',
				href: '/mapa-astral'
			}
		},
		{
			id: 'tarot',
			title: 'Tarot',
			note: 'Conheça os símbolos das cartas e pratique a leitura.',
			action: 'Encontrar perguntas para o Tarot',
			guide: {
				title: 'Perguntas para o Tarot',
				note: 'Um roteiro para formular perguntas antes de tirar as cartas.',
				href: '/noticias/2026/10/perguntas-para-o-tarot'
			}
		},
		{
			id: 'sonhos',
			title: 'Sonhos',
			note: 'Registre seus sonhos e releia os detalhes que ficam na memória.',
			action: 'Conhecer o diário de sonhos',
			guide: {
				title: 'Como começar um diário de sonhos',
				note: 'Use um modelo simples para anotar cenas, sensações e lembranças.',
				href: '/noticias/2026/10/diario-de-sonhos'
			}
		}
	];
</script>

<svelte:head>
	<title>Livraria ATVNA e Céu de Papel — Em preparação</title>
	<meta
		name="description"
		content="Conheça a proposta da Livraria ATVNA e do Céu de Papel, nosso clube de leitura. Livros sobre astrologia, Tarot e sonhos, em preparação."
	/>
	<meta name="robots" content="noindex, follow" />
	<link rel="canonical" href="https://atuavidanosastros.com.br/loja/livraria" />
</svelte:head>

<div class="bookshop-public">
	<div class="bookshop-wrap">
		<nav class="bookshop-breadcrumb" aria-label="Caminho da Livraria">
			<a href="/">Início</a><span aria-hidden="true">›</span>
			<a href="/loja">Loja</a><span aria-hidden="true">›</span>
			<span aria-current="page">Livraria</span>
		</nav>

		<section class="bookshop-hero" aria-labelledby="bookshop-heading">
			<div class="hero-copy">
				<p class="bookshop-kicker hero-status">Livraria ATVNA <span>Em preparação</span></p>
				<h1 id="bookshop-heading">Livros para conhecer o céu. <em>E a si.</em></h1>
				<p class="hero-intro">
					Somos uma editora independente dedicada à astrologia, ao Tarot e aos sonhos. Estamos
					preparando livros para estudar, consultar e reler no seu tempo.
				</p>
				<a class="bookshop-button" href="#nossa-estante">
					Explorar os temas <span aria-hidden="true">↓</span>
				</a>
			</div>
			<div class="hero-art">
				<img
					src={artPath + 'atelie-editorial-1200.webp'}
					srcset={artPath +
						'atelie-editorial-620.webp 620w, ' +
						artPath +
						'atelie-editorial-1200.webp 1200w'}
					sizes="(max-width: 760px) 94vw, (max-width: 1268px) 48vw, 630px"
					width="1200"
					height="900"
					alt=""
					fetchpriority="high"
				/>
			</div>
		</section>

		<section class="bookshop-shelf" id="nossa-estante" aria-labelledby="shelf-heading">
			<header class="section-heading">
				<h2 id="shelf-heading">Os temas da nossa estante</h2>
				<p>Conheça os assuntos dos primeiros livros e encontre uma leitura para começar.</p>
			</header>
			<div class="theme-grid">
				{#each themes as theme (theme.id)}
					<article class="theme-card" data-theme={theme.id}>
						<img
							src={artPath + theme.id + '-744.webp'}
							srcset={artPath +
								theme.id +
								'-420.webp 420w, ' +
								artPath +
								theme.id +
								'-744.webp 744w'}
							sizes="(max-width: 680px) 94vw, (max-width: 1268px) 31vw, 398px"
							width="744"
							height="425"
							alt=""
							loading="lazy"
							decoding="async"
						/>
						<div class="theme-caption">
							<h3>{theme.title}</h3>
							<p>{theme.note}</p>
							<a class="bookshop-link" href={'#guia-' + theme.id}>
								{theme.action} <span aria-hidden="true">↓</span>
							</a>
						</div>
					</article>
				{/each}
			</div>
			<p class="shelf-note">Vamos apresentar os títulos e as edições no lançamento da Livraria.</p>
		</section>

		<section class="paper-sky" aria-labelledby="paper-sky-heading">
			<div class="club-mark">
				<BookSeal />
				<span>Clube de leitura da Livraria ATVNA</span>
			</div>
			<div class="club-copy">
				<p class="bookshop-kicker">Também em preparação</p>
				<h2 id="paper-sky-heading">Céu de <em>Papel</em></h2>
				<p class="club-intro">Um livro físico por mês.</p>
				<p>
					O clube vai alternar edições exclusivas de Astrologia e Tarot, com uma proposta de leitura
					para acompanhar cada livro.
				</p>
				<p>Os planos trimestral e anual recebem a mesma edição do mês.</p>
				<p class="club-status">As assinaturas abrem no lançamento editorial.</p>
			</div>
		</section>

		<section class="bookshop-closing" id="leituras" aria-labelledby="closing-heading">
			<header class="section-heading">
				<div>
					<p class="bookshop-kicker">Revista ATVNA</p>
					<h2 id="closing-heading">Leituras para começar agora</h2>
				</div>
				<a class="bookshop-link" href="/revista">
					Ler a Revista ATVNA <span aria-hidden="true">→</span>
				</a>
			</header>
			<div class="guide-grid">
				{#each themes as theme (theme.id)}
					<article class="guide-card" id={'guia-' + theme.id} data-theme={theme.id}>
						<p class="guide-theme">{theme.title}</p>
						<h3>
							<a class="bookshop-link" href={theme.guide.href}>
								{theme.guide.title} <span aria-hidden="true">↗</span>
							</a>
						</h3>
						<p>{theme.guide.note}</p>
					</article>
				{/each}
			</div>
			<a class="bookshop-link sibling-link" href="/loja">
				Conhecer a Loja dos Signos <span aria-hidden="true">→</span>
			</a>
		</section>
	</div>
</div>

<style>
	.bookshop-public {
		--wine: #491d2e;
		--linen: #f5ecdf;
		--ivory: #fff9ef;
		--ink: #2e2124;
		--ink-muted: #615053;
		--rule: #cec0b4;
		--display: var(--atv-font-display, 'Newsreader', Georgia, serif);
		background: var(--ivory);
		color: var(--ink);
		font-family: var(--atv-font-body, 'Onest', sans-serif);
		font-size: 1rem;
		line-height: 1.6;
	}

	.bookshop-wrap {
		width: min(1240px, calc(100% - 64px));
		margin-inline: auto;
	}

	.bookshop-public h1,
	.bookshop-public h2,
	.bookshop-public h3,
	.bookshop-public p {
		margin: 0;
	}

	.bookshop-public h1,
	.bookshop-public h2,
	.bookshop-public h3,
	.club-intro {
		font-family: var(--display);
		font-weight: 400;
	}

	.bookshop-public h1,
	.bookshop-public h2,
	.bookshop-public h3 {
		line-height: 1.08;
		text-wrap: balance;
	}

	.bookshop-public a:focus-visible {
		outline: 3px solid #985164;
		outline-offset: 4px;
	}

	.bookshop-breadcrumb {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-block: 0.45rem;
		color: var(--ink-muted);
		font-size: 0.875rem;
	}

	.bookshop-breadcrumb a {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: var(--wine);
		text-underline-offset: 0.2em;
	}

	.bookshop-hero {
		display: grid;
		grid-template-columns: minmax(0, 0.93fr) minmax(0, 1fr);
		background: var(--linen);
		border: 1px solid var(--rule);
	}

	.hero-copy {
		align-self: center;
		padding: clamp(1.5rem, 4.2vw, 4.5rem);
	}

	.bookshop-kicker,
	.guide-theme {
		color: var(--wine);
		font-size: 0.8125rem;
		font-weight: 650;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.hero-status {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem 0.75rem;
	}

	.hero-status span {
		padding: 0.15rem 0.55rem;
		border: 1px solid #ae9092;
		font-size: 0.8125rem;
		font-weight: 500;
		letter-spacing: 0;
		text-transform: none;
	}

	.hero-copy h1 {
		margin-block: 1.35rem 1rem;
		font-size: clamp(2.7rem, 4.55vw, 4.55rem);
		letter-spacing: -0.035em;
	}

	.hero-copy h1 em {
		color: var(--wine);
		white-space: nowrap;
	}

	.hero-copy .hero-intro {
		max-width: 31rem;
		margin-bottom: 1.55rem;
		color: var(--ink-muted);
		font-size: clamp(1rem, 1.24vw, 1.125rem);
	}

	.bookshop-button {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 3rem;
		padding: 0.65rem 1rem;
		background: var(--wine);
		color: var(--ivory);
		font-weight: 600;
		text-decoration: none;
	}

	.bookshop-button:hover {
		background: #633044;
	}

	.hero-art {
		display: grid;
		min-width: 0;
		background: #bc9e86;
	}

	.hero-art img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.bookshop-shelf,
	.bookshop-closing {
		padding-block: clamp(2.7rem, 5.6vw, 5.2rem);
	}

	#nossa-estante,
	.guide-card {
		scroll-margin-top: 5.75rem;
	}

	.section-heading {
		display: flex;
		align-items: end;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.7rem 2rem;
		margin-bottom: 1.4rem;
	}

	.section-heading h2,
	.club-copy h2 {
		font-size: clamp(2.1rem, 3.5vw, 3.45rem);
		letter-spacing: -0.026em;
	}

	.section-heading > p {
		max-width: 28rem;
		color: var(--ink-muted);
	}

	.theme-grid,
	.guide-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: clamp(0.85rem, 2vw, 1.5rem);
	}

	[data-theme='astrologia'] {
		--theme-ink: #274b60;
		--theme-paper: #e6efee;
	}

	[data-theme='tarot'] {
		--theme-ink: #773b40;
		--theme-paper: #f1e3db;
	}

	[data-theme='sonhos'] {
		--theme-ink: #514366;
		--theme-paper: #ece6f0;
	}

	.theme-card {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--rule);
		background: var(--theme-paper);
	}

	.theme-card img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 7 / 4;
		object-fit: cover;
	}

	.theme-caption {
		display: grid;
		grid-template-rows: auto 1fr auto;
		justify-items: start;
		flex: 1;
		gap: 0.4rem;
		padding: clamp(1rem, 1.8vw, 1.5rem);
	}

	.theme-caption h3 {
		color: var(--theme-ink);
		font-size: clamp(1.7rem, 2.5vw, 2.2rem);
	}

	.theme-caption p,
	.guide-card > p:last-child,
	.bookshop-public .shelf-note {
		color: var(--ink-muted);
	}

	.bookshop-link {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		min-height: 2.75rem;
		color: var(--theme-ink, var(--wine));
		font-weight: 600;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}

	.bookshop-link:hover {
		text-decoration-thickness: 2px;
	}

	.bookshop-public .shelf-note {
		margin-top: 1.15rem;
	}

	.paper-sky {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.65fr);
		background: var(--wine);
		color: var(--ivory);
	}

	.club-mark {
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 1rem;
		padding: 2rem;
		background: #3c1826;
		color: #f2c9b4;
		text-align: center;
	}

	.club-mark :global(svg) {
		width: min(10.5rem, 38vw);
		height: auto;
	}

	.club-copy {
		display: grid;
		gap: 0.6rem;
		padding: clamp(1.5rem, 4vw, 3.75rem);
	}

	.club-copy .bookshop-kicker,
	.club-copy h2 em,
	.club-copy .club-status {
		color: #f2c9b4;
	}

	.club-copy .club-intro {
		font-size: clamp(1.35rem, 2.3vw, 1.8rem);
	}

	.club-copy p {
		max-width: 36rem;
	}

	.bookshop-closing .bookshop-kicker {
		margin-bottom: 0.42rem;
	}

	.guide-card {
		padding-block: 0.85rem 1rem;
		border-top: 2px solid var(--theme-ink);
	}

	.guide-card:target {
		background: var(--theme-paper);
		box-shadow: inset 0 0 0 1px var(--rule);
		padding-inline: 0.75rem;
	}

	.guide-theme {
		color: var(--theme-ink);
	}

	.guide-card h3 {
		margin-block: 0.2rem 0.4rem;
		font-size: clamp(1.4rem, 2.05vw, 1.7rem);
	}

	.guide-card h3 a {
		display: inline;
		font-weight: inherit;
	}

	.sibling-link {
		margin-top: 1.45rem;
	}

	@media (max-width: 900px) {
		.bookshop-wrap {
			width: calc(100% - 40px);
		}
	}

	@media (max-width: 760px) {
		.bookshop-hero {
			grid-template-columns: minmax(0, 1fr);
		}

		.hero-art img {
			height: auto;
			aspect-ratio: 3 / 2;
		}

		.hero-copy h1 {
			max-width: 15ch;
			text-wrap: initial;
		}
	}

	@media (max-width: 680px) {
		.bookshop-wrap {
			width: calc(100% - 28px);
		}

		.theme-grid,
		.guide-grid,
		.paper-sky {
			grid-template-columns: minmax(0, 1fr);
		}

		.club-mark {
			padding-block: 1.45rem;
		}

		.club-mark :global(svg) {
			width: 6rem;
		}

		.hero-copy {
			padding-inline: 1rem;
		}

		.theme-card img {
			aspect-ratio: 2 / 1;
		}
	}
</style>
