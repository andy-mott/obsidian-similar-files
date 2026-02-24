import { ItemView, WorkspaceLeaf } from "obsidian";
import { VIEW_TYPE_SIMILAR_FILES } from "./types";
import { findSimilarFiles } from "./similarity-search";
import { renderMatchList } from "./ui-renderer";
import type SimilarFilesPlugin from "./main";

export class SimilarFilesView extends ItemView {
	private plugin: SimilarFilesPlugin;
	private headerEl: HTMLElement | null = null;
	private resultsEl: HTMLElement | null = null;

	constructor(leaf: WorkspaceLeaf, plugin: SimilarFilesPlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return VIEW_TYPE_SIMILAR_FILES;
	}

	getDisplayText(): string {
		return "Similar Files";
	}

	getIcon(): string {
		return "files";
	}

	async onOpen(): Promise<void> {
		const container = this.contentEl;
		container.empty();
		container.addClass("similar-files-sidebar");

		this.headerEl = container.createDiv({ cls: "similar-files-header" });
		this.resultsEl = container.createDiv({ cls: "similar-files-results" });

		this.updateView();
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}

	updateView(): void {
		const activeFile = this.app.workspace.getActiveFile();

		if (!this.resultsEl || !this.headerEl) return;

		if (!activeFile) {
			this.headerEl.setText("Similar Files");
			this.resultsEl.empty();
			this.resultsEl.createDiv({
				cls: "similar-files-empty",
				text: "No file is active.",
			});
			return;
		}

		this.headerEl.setText(`Similar to: ${activeFile.basename}`);

		const entries = this.plugin.index.getEntries();
		const matches = findSimilarFiles(
			entries,
			activeFile.basename,
			activeFile,
			this.plugin.settings.maxResults
		);

		renderMatchList(this.resultsEl, matches, this.app);
	}
}
