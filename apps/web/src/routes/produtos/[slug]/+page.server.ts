import { productDefinitionForSlug } from '@atv/domain';
import { guidePathForOffer } from '$lib/data/editorial-topics';
import { readOwnedDigitalIds } from '$lib/server/digital-ownership';
import { publishedEditorialDocument } from '$lib/server/editorial-registry';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, parent, locals }) => {
	const { user } = await parent();
	const product = productDefinitionForSlug(params.slug);
	const guidePath = product?.slug === params.slug ? guidePathForOffer(product.id) : undefined;
	const [ownedDigitalIds, guide] = await Promise.all([
		readOwnedDigitalIds(locals.supabase, user?.id),
		guidePath ? publishedEditorialDocument(guidePath) : undefined
	]);
	return {
		ownedDigitalIds,
		learningGuide: guide?.kind === 'guide' ? { path: guide.path, title: guide.title } : null
	};
};
