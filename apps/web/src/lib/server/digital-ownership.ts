import { customerOffers } from '$lib/data/product-copy';
import { isUuid } from '$lib/library-result';
import { withRpcDeadline } from './rpc-deadline';

const publicOfferIds = customerOffers.map(({ id }) => id);

export async function readOwnedDigitalIds(client: App.Locals['supabase'], owner?: string) {
	if (!client || !owner || !isUuid(owner)) return [];
	try {
		const { data, error } = await withRpcDeadline((signal) =>
			client
				.from('entitlements')
				.select('product_id,starts_at,ends_at')
				.eq('user_id', owner)
				.eq('state', 'ACTIVE')
				.not('purchase_id', 'is', null)
				.in('product_id', publicOfferIds)
				.abortSignal(signal)
		);
		if (error || !data) return [];
		const now = Date.now();
		return [
			...new Set(
				data
					.filter(
						({ starts_at, ends_at }) =>
							(!starts_at || Date.parse(starts_at) <= now) &&
							(!ends_at || Date.parse(ends_at) > now)
					)
					.map(({ product_id }) => product_id as string)
			)
		];
	} catch {
		return [];
	}
}
