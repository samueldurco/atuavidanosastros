import { readOwnedDigitalIds } from '$lib/server/digital-ownership';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent, locals }) => {
	const { user } = await parent();
	return { ownedDigitalIds: await readOwnedDigitalIds(locals.supabase, user?.id) };
};
