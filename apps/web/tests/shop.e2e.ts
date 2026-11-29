import { expect, test, type Page } from '@playwright/test';
import { scanAccessibility } from './fixtures/accessibility';
import { readFileSync } from 'node:fs';

const commercialSlugs: string[] = JSON.parse(
	readFileSync(new URL('../src/lib/data/shop-commerce-slugs.json', import.meta.url), 'utf8')
);

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('atv-analytics-consent', 'denied'));
});

test('Loja, coleções, políticas e peças não exibem o bloco de identificação do vendedor', async ({
	page
}, testInfo) => {
	await page.setViewportSize({ width: 320, height: 800 });
	for (const path of [
		'/loja',
		'/loja/colecao/casal',
		'/loja/termos',
		'/loja/frete',
		'/loja/devolucoes',
		'/loja/peca/cropped-aries'
	]) {
		await page.goto(path);
		await expect(page.getByRole('region', { name: 'Quem vende e atende' })).toHaveCount(0);
		await expect(page.locator('body')).not.toContainText('Responsável de exemplo');
		await expect(page.locator('body')).not.toContainText('Endereço fictício para teste de layout');
		await expect(page.locator('body')).not.toContainText('seller@example.test');
		const footer = page.getByRole('contentinfo');
		await expect(footer).toBeVisible();
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
		).toBe(false);
		if (path === '/loja/termos') {
			await footer.screenshot({ path: testInfo.outputPath('footer-mobile.png') });
		}
	}
});

async function assertShowcaseOnly(page: Page) {
	await expect(page.locator('main')).toContainText('ainda não está à venda');
	const robots = await page
		.locator('meta[name="robots"]')
		.evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content') ?? ''));
	expect(robots.length).toBeGreaterThan(0);
	expect(robots.every((value) => /(?:^|,)\s*noindex\s*(?:,|$)/i.test(value))).toBe(true);
	await expect(
		page.locator('main').getByRole('button', { name: /comprar|carrinho|pagar/i })
	).toHaveCount(0);
	const structuredData = await page.locator('script[type="application/ld+json"]').allTextContents();
	expect(
		structuredData.some((value) => /"@type"\s*:\s*"(Product|Offer|AggregateOffer)"/.test(value))
	).toBe(false);
}

test('Atalho de CEP da loja valida, recupera e apaga o CEP da visita', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 850 });
	await page.goto('/loja');
	await page.getByRole('button', { name: 'Informe seu CEP' }).click();
	const dialog = page.getByRole('dialog', { name: 'CEP de entrega' });
	const input = dialog.getByRole('textbox', { name: 'Digite seu CEP' });
	await input.fill('123');
	await dialog.getByRole('button', { name: 'Salvar CEP' }).click();
	await expect(dialog.getByRole('alert')).toHaveText('Digite os oito números do CEP.');
	await input.fill('01001000');
	await dialog.getByRole('button', { name: 'Salvar CEP' }).click();
	await expect(dialog).toBeHidden();
	await page.reload();
	await page.getByRole('button', { name: 'CEP 01001-000' }).click();
	await expect(input).toHaveValue('01001-000');
	await dialog.getByRole('button', { name: 'Limpar CEP' }).click();
	await expect(page.getByRole('button', { name: 'Informe seu CEP' })).toBeVisible();
});

test('Carrossel de coleções e galeria da peça funcionam por setas e teclado', async ({ page }) => {
	await page.goto('/loja');
	const collections = page.getByRole('region', { name: 'Coleções em destaque' });
	await expect(collections.getByRole('link', { name: 'Ver Namorados e Sinastria' })).toBeVisible();
	const nextCollection = collections.getByRole('button', { name: /próxim/i });
	await nextCollection.click();
	await expect(collections.getByRole('link', { name: 'Ver coleção de Peixes' })).toBeVisible();
	const previousCollection = collections.getByRole('button', { name: /anterior/i });
	await previousCollection.press('Enter');
	await expect(collections.getByRole('link', { name: 'Ver Namorados e Sinastria' })).toBeVisible();

	await page.goto('/loja/peca/cropped-aries');
	const gallery = page.getByRole('region', { name: 'Imagens de Cropped Aries' });
	const nextImage = gallery.getByRole('button', { name: 'Próxima imagem' });
	await expect(gallery.getByText('Imagem 1 de 2')).toBeVisible();
	await expect(nextImage).toBeEnabled();
	await nextImage.press('ArrowRight');
	await expect(gallery.getByText('Imagem 2 de 2')).toBeVisible();
	await expect(gallery.getByRole('button', { name: 'No corpo' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('As 24 peças candidatas permanecem sem oferta pública quando as compras estão desligadas', async ({
	page,
	request
}) => {
	for (const slug of commercialSlugs) {
		const response = await request.get(`/loja/peca/${slug}`);
		expect(response.status(), slug).toBe(200);
		const listing = await page.evaluate(
			(html) => {
				const doc = new DOMParser().parseFromString(html, 'text/html');
				return {
					text: doc.querySelector('main')?.textContent,
					purchase: doc.querySelector('form[aria-label="Comprar esta peça"]') !== null,
					schema: Array.from(doc.querySelectorAll('script[type="application/ld+json"]'))
						.map((script) => script.textContent)
						.join('\n')
				};
			},
			await response.text()
		);
		expect(listing.text, slug).toContain('ainda não está à venda');
		expect(listing.text, slug).not.toMatch(/R\$\s*\d|até \d+ dias úteis/i);
		expect(listing.purchase, slug).toBe(false);
		expect(listing.schema, slug).not.toMatch(/"@type"\s*:\s*"(Product|Offer|AggregateOffer)"/);
	}
});

test('Vitrine permite filtrar peças existentes e abrir detalhes sem checkout', async ({ page }) => {
	await page.goto('/loja');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Loja dos Signos');
	await expect(page.locator('.shop-card')).toHaveCount(24);
	await assertShowcaseOnly(page);
	await page
		.getByRole('combobox', { name: 'Tipo de peça', exact: true })
		.selectOption('Regata de casal');
	await expect(page.locator('.shop-card')).toHaveCount(3);
	await expect(page.locator('.shop-toolbar [aria-live]')).toContainText('3 peças em preparação');
	await page.locator('.shop-card .product-image').first().click();
	await expect(page).toHaveURL(/\/loja\/peca\//);
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(page.locator('.gallery .main-image img')).toBeVisible();
	await expect(page.locator('meta[name="robots"][content="noindex,follow"]')).toHaveCount(1);
	expect(
		await page
			.locator('meta[name="robots"]')
			.evaluateAll((tags) => tags.every((tag) => tag.getAttribute('content')?.includes('noindex')))
	).toBe(true);
	await assertShowcaseOnly(page);
});

test('Todas as 15 coleções estão acessíveis sem duplicar páginas das peças', async ({ page }) => {
	await page.goto('/loja');
	const nav = page.getByRole('navigation', { name: 'Coleções da Loja dos Signos', exact: true });
	await nav.locator('summary').click();
	await expect(nav.getByRole('link')).toHaveCount(15);
	await expect(nav.getByRole('link', { name: /acessórios/i })).toBeVisible();
	await expect(nav.getByRole('link', { name: /Premium/ })).toBeVisible();
	await nav.getByRole('link', { name: /Namorados e Sinastria/ }).click();
	await expect(page).toHaveURL(/\/loja\/colecao\/casal$/);
	await expect(page.locator('.shop-card')).toHaveCount(24);
	await assertShowcaseOnly(page);
	await page.getByRole('combobox', { name: 'Seu signo', exact: true }).selectOption('Áries');
	await page.getByRole('combobox', { name: 'Signo do par', exact: true }).selectOption('Câncer');
	await expect(page.locator('.shop-card')).toHaveCount(3);
	await page
		.getByRole('combobox', { name: 'Tipo de peça', exact: true })
		.selectOption('Regata de casal');
	await expect(page.locator('.shop-card')).toHaveCount(1);
	await page
		.getByRole('navigation', { name: 'Coleções da Loja dos Signos', exact: true })
		.getByRole('link', { name: /Premium/ })
		.click();
	await expect(page.locator('.shop-card')).toHaveCount(24);
	await expect(page.getByRole('combobox', { name: 'Tipo de peça', exact: true })).toHaveValue('');
	const pieceHref = await page.locator('.shop-card .product-image').first().getAttribute('href');
	await page
		.getByRole('navigation', { name: 'Coleções da Loja dos Signos', exact: true })
		.locator('summary')
		.click();
	await page
		.getByRole('navigation', { name: 'Coleções da Loja dos Signos', exact: true })
		.getByRole('link', { name: /Áries/ })
		.click();
	await expect(page).toHaveURL(/\/loja\/signo\/aries$/);
	await expect(page.locator('.shop-card')).toHaveCount(14);
	await expect(page.locator(`.shop-card .product-image[href="${pieceHref}"]`)).toHaveCount(1);
	await assertShowcaseOnly(page);
});

test('Galeria troca vistas e cores; caminhos inexistentes retornam 404', async ({ page }) => {
	await page.goto('/loja/peca/cropped-aries');
	const image = page.locator('.gallery .main-image img');
	const initial = await image.getAttribute('src');
	await page.getByRole('button', { name: 'No corpo', exact: true }).click();
	await expect(image).not.toHaveAttribute('src', initial!);
	await page.getByRole('button', { name: 'Branco', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Frente da peça', exact: true })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await expect(image).toHaveAttribute('src', /branco-produto/);
	await expect(image).toHaveAttribute('alt', /branco/);
	for (const path of [
		'/loja/peca/inexistente',
		'/loja/colecao/inexistente',
		'/loja/signo/inexistente'
	]) {
		expect((await page.goto(path))?.status()).toBe(404);
	}
});

test('Rotas de comércio permanecem bloqueadas no ambiente publicado de teste', async ({
	request
}) => {
	const catalog = await request.get('/api/shop/catalog');
	expect(catalog.status()).toBe(503);
	expect(await catalog.json()).toMatchObject({ code: 'physical_commerce_disabled' });
	const cart = await request.post('/api/shop/cart', { data: {} });
	expect(cart.status()).toBe(503);
	expect(await cart.json()).toMatchObject({ code: 'physical_commerce_disabled' });
	expect((await request.post('/api/shop/diagnostic', { data: {} })).status()).toBe(404);
});

for (const width of [1440, 820, 390, 320]) {
	test(`Loja e detalhes cabem na viewport de ${width}px`, async ({ page }, testInfo) => {
		await page.setViewportSize({ width, height: 900 });
		for (const path of ['/loja', '/loja/colecao/casal', '/loja/peca/cropped-aries']) {
			await page.goto(path);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
			).toBe(false);
			await page.screenshot({ path: testInfo.outputPath(`${path.split('/').pop()}-${width}.png`) });
		}
	});
}

for (const width of [1440, 390]) {
	test(`Vitrine e detalhes acessíveis em ${width}px`, async ({ page }, testInfo) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/loja');
		if (width < 761) await page.getByRole('button', { name: /^Filtros/ }).click();
		const category = page.getByRole('combobox', { name: 'Tipo de peça', exact: true });
		await expect(category).toBeEnabled({ timeout: 30_000 });
		await category.focus();
		await expect(category).toBeFocused();
		await page.keyboard.press('r');
		await page.keyboard.press('Enter');
		await page.keyboard.press('Tab');
		await scanAccessibility(page, testInfo);
		if (width < 761) {
			await page.keyboard.press('Escape');
			await expect(page.getByRole('button', { name: /^Filtros/ })).toBeFocused();
			await scanAccessibility(page, testInfo);
		}
		await page.goto('/loja/peca/cropped-aries');
		await scanAccessibility(page, testInfo);
	});
}

test('Busca sem acentos, carregamento incremental e recuperação da busca vazia', async ({
	page
}) => {
	await page.goto('/loja');
	await expect(page.locator('.shop-card')).toHaveCount(24);
	await page.getByRole('button', { name: 'Carregar mais peças' }).click();
	await expect(page.locator('.shop-card')).toHaveCount(48);
	const search = page.getByRole('searchbox', { name: 'Buscar peça ou signo' });
	await search.fill('caneca cancer');
	await expect(page.locator('.shop-card')).toHaveCount(1);
	await expect(page.locator('.shop-card')).toContainText('Câncer');
	await search.fill('nada-encontrado-xyz');
	await expect(page.getByRole('heading', { name: 'Nenhuma peça por aqui.' })).toBeVisible();
	await page
		.locator('.catalog-empty')
		.getByRole('button', { name: 'Limpar filtros e busca' })
		.click();
	await expect(search).toHaveValue('');
	await expect(page.locator('.shop-card')).toHaveCount(24);
});

test('Filtros móveis combinam signos e aplicam sem perder o resultado', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/loja/colecao/casal');
	await page.getByRole('button', { name: /^Filtros/ }).click();
	const dialog = page.getByRole('dialog', { name: 'Filtrar peças' });
	await dialog.getByRole('combobox', { name: 'Seu signo', exact: true }).selectOption('Câncer');
	await dialog.getByRole('combobox', { name: 'Signo do par' }).selectOption('Áries');
	await dialog.getByRole('combobox', { name: 'Tipo de peça' }).selectOption('Regata de casal');
	await dialog.getByRole('button', { name: 'Ver 1 peça', exact: true }).click();
	await expect(dialog).not.toBeVisible();
	await expect(page.locator('.shop-card')).toHaveCount(1);
	await expect(page.locator('.shop-card')).toContainText('Áries + Câncer');
	await page.getByRole('button', { name: /^Filtros/ }).click();
	await page.setViewportSize({ width: 820, height: 900 });
	await expect(dialog).not.toBeVisible();
	await expect(page.locator('.shop-card')).toHaveCount(1);
});
