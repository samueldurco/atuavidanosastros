import { browser } from '$app/environment';

export type RecentScope = 'digital' | 'physical' | 'editorial';
export type RecentReference = { scope: RecentScope; path: string; viewedAt: number };
export type RecentCatalogItem = {
	scope: RecentScope;
	path: string;
	title: string;
};

export const recentStorageKey = 'atvna:recent-views';
export const recentChangedEvent = 'atvna:recent-views-changed';
export const recentViewLimit = 20;
export const physicalRecentPrefix = '/loja/peca/';
const maxAge = 30 * 24 * 60 * 60 * 1000;

function isRecentReference(value: unknown, now: number): value is RecentReference {
	if (!value || typeof value !== 'object') return false;
	const { scope, path, viewedAt } = value as Partial<RecentReference>;
	return (
		(scope === 'digital' || scope === 'physical' || scope === 'editorial') &&
		typeof path === 'string' &&
		/^\/[a-z0-9][a-z0-9/-]*$/.test(path) &&
		typeof viewedAt === 'number' &&
		viewedAt >= now - maxAge &&
		viewedAt <= now
	);
}

function saveRecentViews(views: RecentReference[], notify = true) {
	try {
		if (views.length) localStorage.setItem(recentStorageKey, JSON.stringify(views));
		else localStorage.removeItem(recentStorageKey);
		if (notify) window.dispatchEvent(new Event(recentChangedEvent));
	} catch {
		// History is optional on browsers that block storage.
	}
}

export function readRecentViews(): RecentReference[] {
	if (!browser) return [];
	try {
		const saved: unknown = JSON.parse(localStorage.getItem(recentStorageKey) ?? '[]');
		if (!Array.isArray(saved)) {
			saveRecentViews([], false);
			return [];
		}
		const now = Date.now();
		const views = saved
			.filter((item) => isRecentReference(item, now))
			.filter((item, index, list) => list.findIndex((entry) => entry.path === item.path) === index)
			.slice(0, recentViewLimit);
		if (views.length !== saved.length) saveRecentViews(views, false);
		return views;
	} catch {
		saveRecentViews([], false);
		return [];
	}
}

export function trackRecentView(scope: RecentScope, path: string) {
	if (!browser) return;
	const viewedAt = Date.now();
	const entry = { scope, path: path.replace(/\/$/, ''), viewedAt };
	if (!isRecentReference(entry, viewedAt)) return;
	const remaining = readRecentViews().filter((previous) => previous.path !== entry.path);
	saveRecentViews([entry, ...remaining].slice(0, recentViewLimit));
}

export function clearRecentViews(scopes: readonly RecentScope[]) {
	if (!browser) return;
	saveRecentViews(readRecentViews().filter((view) => !scopes.includes(view.scope)));
}

export function pruneRecentViews(unavailable: readonly RecentReference[]) {
	if (!unavailable.length) return;
	const checked = new Map(unavailable.map(({ path, viewedAt }) => [path, viewedAt]));
	const views = readRecentViews();
	const remaining = views.filter(({ path, viewedAt }) => checked.get(path) !== viewedAt);
	if (remaining.length !== views.length) saveRecentViews(remaining);
}
