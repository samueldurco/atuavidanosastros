import { createHmac, randomUUID } from 'node:crypto';
import { testShopQuoteKey } from './fixtures/shop-seller';
import { expect, test, type Page } from '@playwright/test';
import { scanAccessibility } from './fixtures/accessibility';
import reviewedOffers from '../src/lib/data/shop-reviewed-offers.json' with { type: 'json' };

const product = {
	id: 'gid://shopify/Product/1',
	handle: 'caneca-aries',
	title: 'Peça sintética somente para teste local',
	availableForSale: true,
	variants: [
		{
			id: 'gid://shopify/ProductVariant/1',
			availableForSale: true,
			price: { amount: '123.45', currencyCode: 'BRL' },
			selectedOptions: [
				{ name: 'Cor', value: 'Bone' },
				{ name: 'Tamanho', value: 'P' }
			]
		},
		{
			id: 'gid://shopify/ProductVariant/2',
			availableForSale: false,
			price: { amount: '123.45', currencyCode: 'BRL' },
			selectedOptions: [
				{ name: 'Cor', value: 'Bone' },
				{ name: 'Tamanho', value: 'M' }
			]
		},
		{
			id: 'gid://shopify/ProductVariant/3',
			availableForSale: true,
			price: { amount: '156.78', currencyCode: 'BRL' },
			selectedOptions: [
				{ name: 'Cor', value: 'Branco' },
				{ name: 'Tamanho', value: 'G' }
			]
		}
	],
	variantsPageInfo: { hasNextPage: false, endCursor: null }
};

async function openProduct(page: Page) {
	await page.route('**/api/shop/product/*', (route) =>
		route.fulfill({ json: { ok: true, product } })
	);
	await page.goto('/loja/peca/caneca-aries');
	await expect(page.getByRole('heading', { name: 'Quem vende e atende' })).toBeVisible();
	await expect(page.getByRole('form', { name: 'Comprar esta peça' })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('atv-analytics-consent', 'denied'));
});

test('Escolha explícita, disponibilidade, quantidade e encaminhamento ao checkout', async ({
	page
}) => {
	let sent: unknown;
	await page.route('**/api/shop/cart', async (route) => {
		sent = route.request().postDataJSON();
		await route.fulfill({
			json: {
				ok: true,
				checkoutUrl: 'https://checkout.example.test/pagamento-local',
				totalQuantity: 2
			}
		});
	});
	await page.route('https://checkout.example.test/**', (route) =>
		route.fulfill({ body: 'Destino fictício de homologação local' })
	);
	await openProduct(page);
	const purchase = page.getByRole('region', { name: 'Disponibilidade e compra' });
	await expect(purchase.locator('[data-checkout-assurance="shopify"]')).toContainText(
		'Checkout da loja física'
	);
	await expect(
		purchase.getByRole('link', { name: 'Shopify · plataforma do checkout' })
	).toHaveAttribute('href', 'https://www.shopify.com/');
	await expect(purchase.getByRole('button', { name: 'Comprar agora' })).toBeDisabled();
	await expect(purchase.getByRole('option', { name: /Bone · M/ })).toBeDisabled();
	await purchase.getByRole('combobox').selectOption('gid://shopify/ProductVariant/3');
	await purchase.getByRole('spinbutton').fill('2');
	await expect(purchase).toContainText('R$ 156,78');
	await expect(purchase).toContainText('Subtotal: R$ 313,56');
	await expect(purchase).toContainText('Total com frete: R$ 343,46');
	await expect(purchase).toContainText('Frete fixo de R$ 29,90 por pedido');
	await expect(purchase).toContainText('até 40 dias úteis após a aprovação do pagamento');
	await purchase.getByRole('spinbutton').fill('11');
	await expect(purchase.getByRole('button', { name: 'Comprar agora' })).toBeDisabled();
	await purchase.getByRole('spinbutton').fill('2');
	await purchase.getByRole('button', { name: 'Comprar agora' }).click();
	await expect(page).toHaveURL('https://checkout.example.test/pagamento-local');
	expect(sent).toEqual({
		lines: [{ merchandiseId: 'gid://shopify/ProductVariant/3', quantity: 2 }]
	});
});

function signQuote(
	variantId: string,
	priceBrl: number,
	nonce: string,
	expires = Math.floor(Date.now() / 1000) + 600
) {
	const payload = Buffer.from(
		JSON.stringify({
			nonce,
			expires,
			variantId,
			variantLabel: 'Natural',
			postalCode: '35160001',
			city: 'Ipatinga',
			provinceCode: 'MG',
			unit: Math.round(priceBrl * 100),
			shipping: 1400,
			service: 'Entrega de teste',
			serviceId: 'test',
			days: 9,
			rateBasis: 'local',
			sku: 'local'
		})
	).toString('base64url');
	return (
		payload +
		'.' +
		createHmac('sha256', testShopQuoteKey)
			.update('quote:' + payload)
			.digest('base64url')
	);
}

test('O checkout recusa cotação vencida, preço divergente e token de outra peça', async ({
	request,
	baseURL
}) => {
	const slug = 'caneca-aries';
	const { variantId, priceBrl } = reviewedOffers.find((offer) => offer.slug === slug)!;
	const nonce = randomUUID();
	for (const [target, token] of [
		[slug, signQuote(variantId, priceBrl, nonce, Math.floor(Date.now() / 1000) - 1)],
		[slug, signQuote(variantId, priceBrl + 1, nonce)],
		['ecobag-aries', signQuote(variantId, priceBrl, nonce)]
	]) {
		const result = await request.post('/loja/checkout/' + target, {
			form: { token },
			headers: { origin: baseURL!, accept: 'text/html' },
			maxRedirects: 0
		});
		expect(result.status()).toBe(409);
		expect(result.headers()['set-cookie']).toBeUndefined();
	}
	const allowed = await request.post('/loja/checkout/' + slug, {
		form: { token: signQuote(variantId, priceBrl, nonce) },
		headers: { origin: baseURL!, accept: 'text/html' },
		maxRedirects: 0
	});
	expect(allowed.status()).toBe(303);
	expect(allowed.headers().location).toBe('/loja/checkout/' + slug + '/' + nonce);
});

test('Ecobag usa a cotação nacional com endereço mesmo em CEP com frete fixo de canecas', async ({
	page
}) => {
	const slug = 'ecobag-aries';
	const { variantId, priceBrl } = reviewedOffers.find((offer) => offer.slug === slug)!;
	const nonce = randomUUID();
	const token = signQuote(variantId, priceBrl, nonce);
	const variant = {
		...product.variants[0],
		id: variantId,
		price: { amount: priceBrl.toFixed(2), currencyCode: 'BRL' }
	};
	let inventory: 'available' | 'unknown' | 'sold-out' = 'available';
	await page.route('**/api/shop/product/' + slug, (route) => {
		if (inventory === 'unknown') return route.fulfill({ status: 503, json: { ok: false } });
		return route.fulfill({
			json: {
				ok: true,
				product: {
					...product,
					handle: slug,
					variants: [{ ...variant, availableForSale: inventory === 'available' }]
				}
			}
		});
	});
	let quotes = 0;
	let cartCalls = 0;
	await page.route('**/api/shop/cart', (route) => {
		cartCalls++;
		return route.abort();
	});
	await page.route('**/api/shop/delivery/quote', (route) => {
		const request = route.request().postDataJSON();
		const { postalCode } = request;
		expect(request).toEqual({
			variantId,
			quantity: 1,
			postalCode: expect.stringMatching(/^(35160001|36960000)$/)
		});
		if (postalCode === '36960000') {
			return route.fulfill({ status: 422, json: { ok: false } });
		}
		quotes++;
		if (quotes === 1) return route.fulfill({ status: 503, json: { ok: false } });
		const checkoutReady = quotes >= 3;
		return route.fulfill({
			json: {
				ok: true,
				quote: {
					checkoutReady,
					token: checkoutReady ? token : undefined,
					factoryAddress: true,
					variantId,
					postalCode: '35160-001',
					unitPriceBrl: priceBrl,
					shippingBrl: 14,
					totalBrl: priceBrl + 14,
					deliveryBusinessDays: 9,
					service: 'Entrega de teste',
					city: 'Ipatinga',
					provinceCode: 'MG'
				}
			}
		});
	});
	let sent: unknown;
	await page.route('**/api/shop/delivery/checkout', (route) => {
		sent = route.request().postDataJSON();
		return route.fulfill({
			json: { ok: true, checkoutUrl: 'https://checkout.example.test/industrial-local' }
		});
	});
	await page.route('https://checkout.example.test/**', (route) =>
		route.fulfill({ body: 'Pagamento de teste' })
	);
	await page.goto('/loja');
	await page.getByRole('button', { name: 'Informe seu CEP' }).click();
	const postalDialog = page.getByRole('dialog', { name: 'CEP de entrega' });
	await postalDialog.getByLabel('Digite seu CEP').fill('35160001');
	await postalDialog.getByRole('button', { name: 'Salvar CEP' }).click();
	await page.goto('/loja/peca/' + slug);
	const purchase = page.getByRole('region', { name: 'Disponibilidade e compra' });
	await expect(purchase.getByLabel('CEP de entrega')).toHaveValue('35160-001');
	const calculate = purchase.getByRole('button', { name: 'Calcular frete' });
	await calculate.click();
	await expect(purchase.getByRole('status')).toContainText('Não foi possível calcular');
	await expect(purchase.getByRole('button', { name: /Comprar/ })).toHaveCount(0);
	await calculate.click();
	await expect(purchase).toContainText(
		'O pagamento com o frete desta cotação ainda não está disponível.'
	);
	await expect(purchase.getByRole('button', { name: /Comprar/ })).toHaveCount(0);
	await calculate.click();
	const buy = purchase.getByRole('button', { name: 'Comprar agora' });
	await expect(buy).toBeEnabled();
	await expect(purchase.getByRole('textbox', { name: /nome|rua|e-mail/i })).toHaveCount(0);
	await purchase.getByLabel('CEP de entrega').fill('36960-000');
	await expect(buy).toHaveCount(0);
	await calculate.click();
	await expect(purchase.getByRole('status')).toContainText(
		'A transportadora não confirmou uma entrega para esta peça e CEP.'
	);
	await expect(buy).toHaveCount(0);
	await purchase.getByLabel('CEP de entrega').fill('35160-001');
	await calculate.click();
	await buy.click();
	await expect(page).toHaveURL(new RegExp('/loja/checkout/' + slug + '/' + nonce + '$'));
	expect(sent).toBeUndefined();
	await page.reload();
	const summary = page.getByRole('region', { name: 'Resumo da compra' });
	await expect(summary).toContainText('35160-001');
	await expect(summary).toContainText('Natural');
	const address = page.getByRole('form', { name: 'Endereço para pagamento' });
	await expect(page.locator('[data-checkout-assurance="shopify"]')).toContainText(
		'Confira as opções disponíveis'
	);
	await expect(address).toHaveAttribute('method', 'post');
	await address.getByLabel('E-mail').fill('pessoa@example.test');
	await address.getByLabel('Nome', { exact: true }).fill('Pessoa');
	await address.getByLabel('Sobrenome').fill('Exemplo');
	await address.getByLabel('Rua ou avenida').fill('Rua de Teste');
	await address.getByLabel('Número (ou S/N)').fill('123');
	await address.getByLabel('Bairro ou localidade').fill('Centro');
	await address.getByRole('button', { name: 'Continuar para pagamento' }).click();
	await expect(page).toHaveURL('https://checkout.example.test/industrial-local');
	expect(sent).toEqual({
		token,
		email: 'pessoa@example.test',
		address: {
			firstName: 'Pessoa',
			lastName: 'Exemplo',
			address1: 'Rua de Teste, 123, Centro',
			address2: '',
			postalCode: '35160001',
			city: 'Ipatinga',
			provinceCode: 'MG'
		}
	});
	expect(cartCalls).toBe(0);
	await page.context().clearCookies();
	await page.goto('/loja/checkout/' + slug + '/' + nonce);
	await expect(page.getByRole('link', { name: 'Recalcular frete' })).toBeVisible();
	await expect(page.getByRole('form', { name: 'Endereço para pagamento' })).toHaveCount(0);

	const recent = page.getByRole('region', { name: 'Vistos recentemente' });
	const ecobagPath = '/loja/peca/' + slug;
	const recentLink = recent.getByRole('link', { name: /Ecobag.*[ÁA]ries/i });
	for (const path of ['/loja', '/']) {
		await page.goto(path);
		await expect(recentLink).toHaveAttribute('href', ecobagPath);
	}
	inventory = 'unknown';
	await page.reload();
	await expect(recentLink).toHaveAttribute('href', ecobagPath);
	inventory = 'sold-out';
	await page.goto('/loja');
	await expect
		.poll(() =>
			page.evaluate(
				(path) => localStorage.getItem('atvna:recent-views')?.includes(path) ?? false,
				ecobagPath
			)
		)
		.toBe(false);
	await expect(recentLink).toHaveCount(0);
	inventory = 'available';
	await page.goto(ecobagPath);
	await expect(purchase.getByLabel('CEP de entrega')).toBeVisible();
	await page.goto('/loja');
	await expect(recentLink).toHaveAttribute('href', ecobagPath);
	await recent.getByRole('button', { name: 'Limpar histórico' }).click();
	await expect(recent).toHaveCount(0);
	await page.goto('/loja');
	await expect(recent).toHaveCount(0);
});

test('A abertura do MVP mantém as outras peças em vitrine e apresenta as condições nacionais', async ({
	page
}) => {
	let productRequests = 0;
	await page.route('**/api/shop/product/*', (route) => {
		productRequests += 1;
		return route.fulfill({ json: { ok: true, product } });
	});
	await page.goto('/loja/peca/cropped-aries');
	await expect(page.getByRole('region', { name: 'Disponibilidade e compra' })).toContainText(
		'Esta peça ainda não está à venda'
	);
	await expect(page.getByRole('button', { name: 'Comprar agora' })).toHaveCount(0);
	expect(productRequests).toBe(0);
	await page.goto('/loja');
	await expect(page.locator('.shop-card').first()).toContainText('Ecobag Taurus');
	await expect(page.locator('.shop-card .preview-label', { hasText: 'Compra online' })).toHaveCount(
		24
	);
	await page.goto('/loja/frete');
	await expect(
		page.getByRole('heading', { name: 'Condições das peças com compra online' })
	).toBeVisible();
	await expect(page.locator('article')).toContainText('O frete é cobrado uma única vez');
	await expect(page.locator('article')).toContainText(
		'até 40 dias úteis após a aprovação do pagamento'
	);
});

test('Catálogo móvel mostra preços revisados, ordenação e filtro de compra online', async ({
	page
}, testInfo) => {
	await page.setViewportSize({ width: 390, height: 900 });
	await page.goto('/loja');
	await page.getByRole('button', { name: /^Filtros/ }).click();
	const dialog = page.getByRole('dialog', { name: 'Filtrar peças' });
	await dialog.getByRole('checkbox', { name: 'Só com compra online' }).check();
	await dialog.getByRole('button', { name: /^Ver \d+ peças$/ }).click();
	await page.getByRole('combobox', { name: 'Ordenar por' }).selectOption('price-asc');
	const first = page.locator('.shop-card').first();
	await expect(first.locator('.piece-price')).toContainText('A partir de');
	await expect(first.locator('.piece-price')).toContainText('R$');
	await expect(page.locator('.shop-card .preview-label', { hasText: 'Em preparação' })).toHaveCount(
		0
	);
	await first.scrollIntoViewIfNeeded();
	await page.screenshot({ path: testInfo.outputPath('catalogo-mobile-compra.png') });
	await scanAccessibility(page, testInfo);
});

test('Falha do carrinho permite tentar de novo sem perder seleção', async ({ page }) => {
	await page.route('**/api/shop/cart', (route) =>
		route.fulfill({ status: 503, json: { ok: false, code: 'provider_unavailable' } })
	);
	await openProduct(page);
	await page
		.getByRole('combobox', { name: /Opção da peça/ })
		.selectOption('gid://shopify/ProductVariant/1');
	await page.getByRole('button', { name: 'Comprar agora' }).click();
	await expect(page.getByRole('alert')).toContainText('Nenhum valor foi cobrado');
	await expect(page.getByRole('button', { name: 'Comprar agora' })).toBeEnabled();
	await expect(page.getByRole('combobox', { name: /Opção da peça/ })).toHaveValue(
		'gid://shopify/ProductVariant/1'
	);
});

test('Produto indisponível e falha de consulta não mostram preço ou botão de compra', async ({
	page
}) => {
	await page.route('**/api/shop/product/*', (route) =>
		route.fulfill({ json: { ok: true, product: null } })
	);
	await page.goto('/loja/peca/caneca-aries');
	await expect(page.getByRole('heading', { name: 'Quem vende e atende' })).toBeVisible();
	await expect(page.getByRole('region', { name: 'Disponibilidade e compra' })).toContainText(
		'Indisponível para compra'
	);
	await expect(page.getByRole('button', { name: 'Comprar agora' })).toHaveCount(0);
	await page.unroute('**/api/shop/product/*');
	await page.route('**/api/shop/product/*', (route) =>
		route.fulfill({ status: 503, json: { ok: false } })
	);
	await page.reload();
	await expect(page.getByRole('button', { name: 'Tentar novamente', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Comprar agora' })).toHaveCount(0);
	await page.unroute('**/api/shop/product/*');
	await page.route('**/api/shop/product/*', (route) =>
		route.fulfill({ json: { ok: true, product } })
	);
	await page.getByRole('button', { name: 'Tentar novamente', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Comprar agora' })).toBeVisible();
});

for (const width of [320, 820, 1440]) {
	test(`Compra direta acessível sem overflow em ${width}px`, async ({ page }, testInfo) => {
		await page.setViewportSize({ width, height: 1000 });
		await openProduct(page);
		await page
			.getByRole('combobox', { name: /Opção da peça/ })
			.selectOption('gid://shopify/ProductVariant/3');
		await page.getByRole('spinbutton', { name: 'Quantidade' }).fill('2');
		const purchase = page.getByRole('region', { name: 'Disponibilidade e compra' });
		await purchase.scrollIntoViewIfNeeded();
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
		).toBe(false);
		await expect(purchase.getByRole('button', { name: 'Comprar agora' })).toBeEnabled();
		await purchase.screenshot({ path: testInfo.outputPath(`compra-ficticia-local-${width}.png`) });
		await scanAccessibility(page, testInfo);
	});
}
