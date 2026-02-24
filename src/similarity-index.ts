import { App, TFile } from "obsidian";
import { IndexEntry, SimilarFilesSettings } from "./types";

export class SimilarityIndex {
	private entries: IndexEntry[] = [];
	private dirty = true;
	private app: App;
	private settings: SimilarFilesSettings;

	constructor(app: App, settings: SimilarFilesSettings) {
		this.app = app;
		this.settings = settings;
	}

	markDirty(): void {
		this.dirty = true;
	}

	updateSettings(settings: SimilarFilesSettings): void {
		this.settings = settings;
		this.dirty = true;
	}

	getEntries(): IndexEntry[] {
		if (this.dirty) {
			this.rebuild();
		}
		return this.entries;
	}

	private rebuild(): void {
		const files = this.app.vault.getMarkdownFiles();
		const newEntries: IndexEntry[] = [];

		for (const file of files) {
			newEntries.push({
				sortKey: file.basename.toLowerCase().trim(),
				displayName: file.basename,
				file,
				source: "filename",
			});

			if (this.settings.includeAliases) {
				const cache = this.app.metadataCache.getFileCache(file);
				const aliases = cache?.frontmatter?.aliases;
				if (aliases) {
					const aliasList: string[] = Array.isArray(aliases)
						? aliases
						: typeof aliases === "string"
							? [aliases]
							: [];
					for (const alias of aliasList) {
						if (typeof alias === "string" && alias.trim().length > 0) {
							newEntries.push({
								sortKey: alias.toLowerCase().trim(),
								displayName: alias.trim(),
								file,
								source: "alias",
							});
						}
					}
				}
			}
		}

		newEntries.sort((a, b) => a.sortKey.localeCompare(b.sortKey));
		this.entries = newEntries;
		this.dirty = false;
	}
}
