import { expect, test } from '@playwright/test';

test('a navegação compacta reaparece ao subir e preserva o submenu em uso', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/leituras');
	const header = page.locator('header.approved-header');
	const account = header.getByRole('link', { name: 'Entre ou cadastre-se' });
	const shop = header.locator('[aria-controls="nav-loja"]');
	await expect(account).toHaveAttribute('href', '/entrar');
	await expect(shop).toBeEnabled();
	await expect(header).not.toHaveClass(/compact-scroll/);

	const scrollTo = async (top: number) => {
		await page.evaluate((target) => window.scrollTo({ top: target, behavior: 'instant' }), top);
		await expect
			.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - top))
			.toBeLessThanOrEqual(12);
		await page.evaluate(() => new Promise(requestAnimationFrame));
	};

	await scrollTo(900);
	await expect(header).not.toHaveClass(/compact-scroll/);
	await scrollTo(720);
	await expect(header).toHaveClass(/compact-scroll/);
	await shop.focus();
	await page.keyboard.press('Enter');
	const panel = header.locator('#nav-loja');
	await expect(panel.getByRole('link', { name: /Loja dos Signos/ })).toHaveAttribute(
		'href',
		'/loja'
	);
	await expect(panel.getByRole('link', { name: /Livraria/ })).toHaveAttribute(
		'href',
		'/loja/livraria'
	);
	await scrollTo(820);
	await expect(header).toHaveClass(/compact-scroll/);
	await expect(panel).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(shop).toBeFocused();
	await expect(panel).toHaveCount(0);
	await page.keyboard.press('Tab');
	await page.keyboard.press('Tab');
	await scrollTo(980);
	await expect(header).not.toHaveClass(/compact-scroll/);
	await scrollTo(0);
	await expect(account).toBeInViewport();
});

test('vistos recentemente ordena, separa, limpa e descarta destinos inválidos', async ({
	page
}) => {
	const digital = '/produtos/mapa-astral-completo';
	const editorial = '/noticias/2026/10/perguntas-para-o-tarot';
	const history = page.getByRole('region', { name: 'Vistos recentemente' });
	const destinations = () =>
		history
			.getByRole('link')
			.evaluateAll((links) => links.map((link) => link.getAttribute('href')));
	const storedDestinations = () =>
		page.evaluate(() =>
			JSON.parse(localStorage.getItem('atvna:recent-views') ?? '[]').map(
				(entry: { path: string }) => entry.path
			)
		);

	await page.goto('/');
	await expect(history).toHaveCount(0);
	await page.goto(digital);
	await expect.poll(storedDestinations).toEqual([digital]);
	await page.goto(editorial);
	await expect.poll(storedDestinations).toEqual([editorial, digital]);
	await page.goto('/');
	await expect.poll(destinations).toEqual([editorial, digital]);
	await page.reload();
	await expect.poll(destinations).toEqual([editorial, digital]);

	await page.goto(digital);
	await expect.poll(storedDestinations).toEqual([digital, editorial]);
	await page.evaluate(() => {
		const key = 'atvna:recent-views';
		localStorage.setItem(
			key,
			JSON.stringify([
				{ path: '/produtos/produto-retirado', scope: 'digital', viewedAt: Date.now() },
				{
					path: '/produtos/registro-vencido',
					scope: 'digital',
					viewedAt: Date.now() - 31 * 86400000
				},
				...JSON.parse(localStorage.getItem(key) ?? '[]')
			])
		);
	});
	await page.goto('/');
	await expect.poll(destinations).toEqual([digital, editorial]);
	await expect.poll(storedDestinations).toEqual([digital, editorial]);

	await page.goto('/leituras');
	await expect.poll(destinations).toEqual([digital]);
	await history.getByRole('button', { name: 'Limpar histórico' }).click();
	await expect(history).toHaveCount(0);
	await page.goto('/');
	await expect.poll(destinations).toEqual([editorial]);
	await history.getByRole('button', { name: 'Limpar histórico' }).click();
	await expect(history).toHaveCount(0);
});
