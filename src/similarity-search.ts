import { TFile } from "obsidian";
import { IndexEntry, SimilarFileMatch } from "./types";

function commonPrefixLength(a: string, b: string): number {
	const len = Math.min(a.length, b.length);
	let i = 0;
	while (i < len && a.charCodeAt(i) === b.charCodeAt(i)) {
		i++;
	}
	return i;
}

function binarySearch(entries: IndexEntry[], key: string): number {
	let lo = 0;
	let hi = entries.length;
	while (lo < hi) {
		const mid = (lo + hi) >>> 1;
		if (entries[mid].sortKey.localeCompare(key) < 0) {
			lo = mid + 1;
		} else {
			hi = mid;
		}
	}
	return lo;
}

export function findSimilarFiles(
	entries: IndexEntry[],
	queryName: string,
	excludeFile: TFile,
	maxResults: number
): SimilarFileMatch[] {
	if (entries.length === 0) return [];

	const queryKey = queryName.toLowerCase().trim();
	const insertIdx = binarySearch(entries, queryKey);

	const results: SimilarFileMatch[] = [];
	const seenPaths = new Set<string>();
	seenPaths.add(excludeFile.path);

	let left = insertIdx - 1;
	let right = insertIdx;

	while (results.length < maxResults && (left >= 0 || right < entries.length)) {
		// Skip already-seen files
		while (left >= 0 && seenPaths.has(entries[left].file.path)) {
			left--;
		}
		while (right < entries.length && seenPaths.has(entries[right].file.path)) {
			right++;
		}

		if (left < 0 && right >= entries.length) break;

		let chooseLeft: boolean;
		if (left < 0) {
			chooseLeft = false;
		} else if (right >= entries.length) {
			chooseLeft = true;
		} else {
			const leftPrefix = commonPrefixLength(queryKey, entries[left].sortKey);
			const rightPrefix = commonPrefixLength(queryKey, entries[right].sortKey);
			if (leftPrefix !== rightPrefix) {
				chooseLeft = leftPrefix > rightPrefix;
			} else {
				// Tiebreak: pick the one closer in localeCompare distance
				const leftDist = Math.abs(queryKey.localeCompare(entries[left].sortKey));
				const rightDist = Math.abs(queryKey.localeCompare(entries[right].sortKey));
				chooseLeft = leftDist <= rightDist;
			}
		}

		const entry = chooseLeft ? entries[left] : entries[right];
		if (chooseLeft) left--;
		else right++;

		seenPaths.add(entry.file.path);
		results.push({
			file: entry.file,
			matchedName: entry.displayName,
			source: entry.source,
			distance: commonPrefixLength(queryKey, entry.sortKey),
		});
	}

	// Sort by distance descending (longer common prefix = more similar = first)
	results.sort((a, b) => b.distance - a.distance);

	return results;
}
