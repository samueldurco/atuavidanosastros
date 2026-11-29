import { expect, test } from '@playwright/test';
import { datedForecasts } from './fixtures/editorial-inventory';
import { scanAccessibility } from './fixtures/accessibility';

const origin = 'https://atuavidanosastros.com.br';

for (const width of [320, 1280]) {
	test(`Explorar e minihomes são acessíveis e cabem em ${width}px`, async ({ page }, testInfo) => {
		await page.setViewportSize({ width, height: 900 });
		for (const path of ['/explorar', '/signos', '/signos/capricornio']) {
			expect((await page.goto(path))?.status()).toBe(200);
			await page.evaluate(() => document.fonts.ready);
			await expect(page.locator('h1')).toHaveCount(1);
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
			).toBeLessThanOrEqual(1);
			await scanAccessibility(page, testInfo);
		}
	});
}

for (const path of ['/canais-oficiais', '/fale-conosco', '/explorar']) {
	test(`${path} tem uma única URL canônica`, async ({ page }) => {
		expect((await page.goto(path))?.status()).toBe(200);
		const canonical = page.locator('head link[rel="canonical"]');
		await expect(canonical).toHaveCount(1);
		await expect(canonical).toHaveAttribute('href', origin + path);
	});
}

for (const path of ['/horoscopo', '/ferramentas/horoscopo']) {
	test(`${path} identifica o horóscopo com um único H1`, async ({ page }) => {
		expect((await page.goto(path))?.status()).toBe(200);
		const heading = page.getByRole('heading', { level: 1 });
		await expect(heading).toHaveCount(1);
		await expect(heading).toContainText(/horóscopo/i);
	});
}

test('os cards dos doze signos ligam leituras reais e identifica as ferramentas para mensuração com consentimento', async ({
	page,
	request
}) => {
	expect((await page.goto('/signos'))?.status()).toBe(200);
	await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
		'href',
		origin + '/signos'
	);
	await expect(page.locator('head meta[name="robots"]')).toHaveAttribute(
		'content',
		'noindex, nofollow'
	);
	const cards = page.getByRole('navigation', { name: 'Explorar os doze signos' }).getByRole('link');
	await expect(cards).toHaveCount(12);
	await expect(cards.first()).toContainText('Áries');
	await expect(cards.first()).toContainText('21 mar – 19 abr');
	await expect(cards.first()).toContainText('Fogo');
	await expect(cards.last()).toContainText('Peixes');
	const readings = await cards.evaluateAll((links) =>
		links.map((link) => link.getAttribute('href')!)
	);
	expect(new Set(readings).size).toBe(12);
	const artworks = await cards
		.locator('img')
		.evaluateAll((images) => images.map((image) => image.getAttribute('src')));
	expect(new Set(artworks).size).toBe(12);
	for (const path of new Set(readings)) {
		expect(path).toMatch(/^\/(signos|horoscopo)\/[a-z-]+(?:\/|$)/);
		const response = await request.get(path, { maxRedirects: 0 });
		expect(response.status(), path).toBe(200);
		const html = await response.text();
		const slug = path.split('/').at(-1);
		expect(html).toContain(`/brand/explorar/${slug}.webp`);
		expect(html).toContain(`href="/horoscopo/${slug}"`);
		expect(html).toContain(`href="${origin}${path}"`);
	}
	expect((await request.get('/signos/inexistente')).status()).toBe(404);
	for (const tool of ['mapa-astral', 'ascendente']) {
		const cta = page.locator(`a[data-atv-tool="${tool}"]`);
		await expect(cta).toHaveAttribute('href', '/ferramentas/' + tool);
		await expect(cta).toHaveAttribute('data-atv-event', 'tool_select');
		await expect(cta).toHaveAttribute('data-atv-universe', 'meu-ceu');
		await expect(cta).toHaveAttribute('data-atv-context', 'universe');
	}
	const sitemap = await request.get('/sitemap-pages.xml');
	expect(sitemap.status()).toBe(200);
	const sitemapXml = await sitemap.text();
	expect(sitemapXml).toContain('<loc>' + origin + '/signos</loc>');
	expect(sitemapXml).toContain('<loc>' + origin + '/explorar</loc>');
});

test('a pesquisa livre da revista informa noindex e omite canonical', async ({ page }) => {
	expect((await page.goto('/revista?q=tarot'))?.status()).toBe(200);
	await expect(page.locator('head meta[name="robots"]')).toHaveAttribute('content', /\bnoindex\b/);
	await expect(page.locator('head link[rel="canonical"]')).toHaveCount(0);
});

test('os dois perfis editoriais e duas edições do mesmo horóscopo têm títulos distintos', async ({
	page
}) => {
	const authors = [
		['/pessoas/atvna', 'Guias e artigos'],
		['/pessoas/atvna-horoscopo-automatizado', 'Horóscopos por signo']
	];
	for (const [path, label] of authors) {
		expect((await page.goto(path))?.status(), path).toBe(200);
		expect(await page.title()).toContain(label);
	}
	const groups = new Map<string, string[]>();
	for (const { path } of datedForecasts) {
		if (!/^\/horoscopo\/[^/]+\/[^/]+\/\d{4}-\d{2}-\d{2}$/.test(path)) continue;
		const key = path.slice(0, path.lastIndexOf('/'));
		groups.set(key, [...(groups.get(key) ?? []), path]);
	}
	const editions = Array.from(groups.values()).find((paths) => paths.length >= 2);
	expect(editions, 'duas edições publicadas para o mesmo signo e período').toBeDefined();
	const titles = new Set<string>();
	for (const path of editions!.slice(0, 2)) {
		expect((await page.goto(path))?.status(), path).toBe(200);
		const title = await page.title();
		expect(title).toContain(path.split('/').at(-1)!.split('-').reverse().join('/'));
		titles.add(title);
	}
	expect(titles.size).toBe(2);
});

test('a home conecta WebSite e Organization e prioriza sua imagem responsiva', async ({ page }) => {
	expect((await page.goto('/'))?.status()).toBe(200);
	const hero = page.locator('.approved-hero .hero-art img');
	await expect(hero).toHaveAttribute('fetchpriority', 'high');
	await expect(hero).toHaveAttribute(
		'srcset',
		/ceu-armilar-600\.webp 600w, .*ceu-armilar-1200\.webp 1200w/
	);
	const graph = (
		await page.locator('head script[type="application/ld+json"]').allTextContents()
	).flatMap((value) => JSON.parse(value)['@graph'] ?? []);
	const website = graph.find((node) => node['@type'] === 'WebSite');
	const organization = graph.find((node) => node['@type'] === 'Organization');
	expect(website?.url).toBe(origin);
	expect(organization?.['@id']).toBeTruthy();
	expect(website.publisher['@id']).toBe(organization['@id']);

	expect((await page.goto('/temas/tarot'))?.status()).toBe(200);
	const preload = page.locator('head link[rel="preload"][as="image"][href$="/fundo-tarot.webp"]');
	await expect(preload).toHaveCount(1);
	await expect(preload).toHaveAttribute('fetchpriority', 'high');
	await expect(preload).toHaveAttribute('media', '(min-width: 681px)');
	await expect(page.locator('.universe-hero')).toHaveCSS('background-image', /fundo-tarot\.webp/);
});

for (const [width, homeAssetWidth, tarotInitiator] of [
	[390, 600, 'css'],
	[680, 1200, 'css'],
	[681, 600, 'link'],
	[1440, 1200, 'link']
] as const) {
	test(`as imagens da home e do Tarot são baixadas uma única vez em ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 844 });
		for (const [path, file, initiator] of [
			['/', `/brand/mvp/assets/ceu-armilar-${homeAssetWidth}.webp`, 'img'],
			['/temas/tarot', '/brand/mvp/assets/universos/fundo-tarot.webp', tarotInitiator]
		] as const) {
			await page.goto(path);
			await expect
				.poll(() =>
					page.evaluate(
						(file) =>
							performance
								.getEntriesByName(new URL(file, location.href).href)
								.map((entry) => (entry as PerformanceResourceTiming).initiatorType),
						file
					)
				)
				.toEqual([initiator]);
		}
	});
}
