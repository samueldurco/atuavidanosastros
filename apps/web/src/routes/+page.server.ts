import { createEditorialRead } from '$lib/server/editorial-registry';
import { customerOffers } from '$lib/data/product-copy';
import { readOwnedDigitalIds } from '$lib/server/digital-ownership';
import { editorialTopic } from '$lib/data/editorial-topics';
import { homeCatalogHighlights } from '$lib/server/home-catalog-highlights';
import type { PageServerLoad } from './$types';
import { commercialCheckoutEnabled } from '$lib/server/atv-plus-commercial-page';

export const load: PageServerLoad = async ({ platform, locals, parent }) => {
	const { user } = await parent();
	const [articles, ownedDigitalIds] = await Promise.all([
		createEditorialRead().summaries((item) => item.kind !== 'horoscope'),
		readOwnedDigitalIds(locals.supabase, user?.id)
	]);
	const topics = new Set<string>();
	const varied = articles.filter((item) => {
		const topic = editorialTopic(item.path);
		if (!topic || topics.has(topic)) return false;
		topics.add(topic);
		return true;
	});
	const owned = new Set(ownedDigitalIds);
	const digitalDiscovery = ['birth-chart', 'tarot-situation-challenge-advice', 'dream-reading']
		.map((id) => customerOffers.find((offer) => offer.id === id && offer.state === 'ACTIVE'))
		.find((offer) => offer && !owned.has(offer.id));
	return {
		ownedDigitalIds,
		digitalDiscovery: digitalDiscovery && {
			title: digitalDiscovery.name,
			href: digitalDiscovery.href
		},
		subscriptionCheckoutEnabled: commercialCheckoutEnabled(platform),
		...homeCatalogHighlights(),
		articles: [...varied, ...articles.filter((item) => !varied.includes(item))].slice(0, 3)
	};
};
