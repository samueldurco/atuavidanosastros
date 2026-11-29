import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { customerOffers } from '$lib/data/product-copy';
import { isShopCommerceEligible } from '$lib/data/shop-commerce';
import { shopPreviews } from '$lib/data/shop-products';
import { createEditorialRead } from '$lib/server/editorial-registry';
import { readShopSale } from '$lib/server/shop/seller-identity';
import { physicalRecentPrefix, recentViewLimit, type RecentCatalogItem } from '$lib/recent-views';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url, setHeaders }) => {
	setHeaders({ 'cache-control': 'private, no-store' });
	const scopes = new Set(url.searchParams.get('area')?.split(','));
	const items: RecentCatalogItem[] = [];

	if (scopes.has('digital')) {
		items.push(
			...customerOffers.map<RecentCatalogItem>(({ href, name }) => ({
				scope: 'digital',
				path: href,
				title: name
			}))
		);
	}
	if (scopes.has('physical')) {
		const requested = new Set(url.searchParams.getAll('peca').slice(0, recentViewLimit));
		const sale = readShopSale(env);
		if (sale && requested.size) {
			items.push(
				...shopPreviews
					.filter(({ slug }) => requested.has(slug) && isShopCommerceEligible(slug, sale.ariesOnly))
					.map<RecentCatalogItem>(({ slug, title }) => ({
						scope: 'physical',
						path: physicalRecentPrefix + slug,
						title
					}))
			);
		}
	}
	if (scopes.has('editorial')) {
		const editorial = await createEditorialRead().summaries(
			(article) => article.kind !== 'horoscope'
		);
		items.push(
			...editorial.map<RecentCatalogItem>(({ path, title }) => ({
				scope: 'editorial',
				path,
				title
			}))
		);
	}
	return json(items);
};
