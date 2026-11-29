import { error, redirect } from '@sveltejs/kit';
import { editorialTopic, editorialTopicPaths, guideJourneys } from '$lib/data/editorial-topics';
import {
	articleSeo,
	belongsToEditorialHub,
	canonicalPair,
	hubDocuments,
	hubSeo,
	signWithHoroscope
} from './editorial';
import { createEditorialRead } from './editorial-registry';
import type { EditorialAssetFetch } from './dated-horoscope-archive';
import type { EditorialHub } from '$lib/seo';

export async function loadEditorialHub(path: EditorialHub) {
	const documents = await createEditorialRead().summaries(
		(document) =>
			belongsToEditorialHub(document, path) ||
			(path === '/signos' && signWithHoroscope(document) !== null)
	);
	return { documents: hubDocuments(documents, path), seo: hubSeo(path, documents) };
}
export async function loadEditorialDocument(path: string, fetchAsset?: EditorialAssetFetch) {
	const read = createEditorialRead();
	const pair = path.match(/^\/compatibilidade\/([a-z]+)-([a-z]+)$/);
	const canonical = pair ? canonicalPair(pair[1], pair[2]) : path;
	if (!canonical) error(404, 'Esta leitura ainda não está publicada.');
	const document = await read.document(canonical, fetchAsset);
	if (!document) error(404, 'Esta leitura ainda não está publicada.');
	if (canonical !== path) redirect(301, document.path);
	const topic = editorialTopic(document.path);
	const relatedPaths = new Set([
		...(guideJourneys[document.path]?.connectedGuides ?? []),
		...(topic ? editorialTopicPaths[topic] : [])
	]);
	relatedPaths.delete(document.path);
	const available = relatedPaths.size
		? await read.summaries((entry) => relatedPaths.has(entry.path))
		: [];
	const related = [...relatedPaths]
		.map((candidate) => available.find((entry) => entry.path === candidate))
		.filter((entry) => entry !== undefined)
		.slice(0, 3)
		.map(({ path, title }) => ({ path, title }));
	return { document, related, seo: articleSeo(document) };
}
