import { MarkdownView, TFile, setIcon } from "obsidian";
import { findSimilarFiles } from "./similarity-search";
import { renderMatchList } from "./ui-renderer";
import type SimilarFilesPlugin from "./main";

/**
 * Manages a "Similar Files" section injected at the bottom of notes,
 * like Obsidian's built-in backlinks footer.
 *
 * Approach based on the Rich Foot plugin (which solves the same problem):
 *   Reading mode  → append to `.markdown-preview-section`
 *                    + CSS override on `.markdown-preview-sizer` to flex-column
 *   Editing mode  → append to `.cm-sizer`
 *
 * Both `.markdown-preview-view` and `.markdown-reading-view` use flex layouts
 * that push appended children to the right. The trick is to go one level
 * deeper into containers that already flow vertically.
 */
export class InlineSectionManager {
	private plugin: SimilarFilesPlugin;
	private collapsed = false;

	constructor(plugin: SimilarFilesPlugin) {
		this.plugin = plugin;
	}

	update(): void {
		if (!this.plugin.settings.showInlineSection) {
			this.removeAll();
			return;
		}

		const view =
			this.plugin.app.workspace.getActiveViewOfType(MarkdownView);
		if (!view || !view.file) {
			return;
		}

		const file = view.file;
		const mode = view.getMode();

		if (mode === "preview") {
			this.injectReadingMode(view, file);
		} else {
			this.injectEditingMode(view, file);
		}
	}

	removeAll(): void {
		document
			.querySelectorAll(".similar-files-inline")
			.forEach((el) => el.remove());
	}

	/**
	 * Reading mode: append to `.markdown-preview-section` (the block
	 * container inside `.markdown-preview-sizer`).  CSS overrides the
	 * sizer to `display: flex; flex-direction: column` so our element
	 * flows below the content.  Skip sections inside embeds.
	 */
	private injectReadingMode(view: MarkdownView, file: TFile): void {
		// Clean up stale editing-mode section
		const staleEditing = view.contentEl.querySelector(
			".cm-sizer > .similar-files-inline"
		);
		if (staleEditing) staleEditing.remove();

		// Find the main preview section (not inside an embed)
		const previewSection = this.findMainPreviewSection(view);
		if (!previewSection) return;

		let sectionEl = previewSection.querySelector(
			":scope > .similar-files-inline"
		) as HTMLElement | null;

		if (!sectionEl) {
			sectionEl = document.createElement("div");
			previewSection.appendChild(sectionEl);
		}

		this.renderContent(sectionEl, file);
	}

	/**
	 * Editing / live-preview mode: append to `.cm-sizer` (the sizing
	 * container inside `.cm-scroller`).  This already flows vertically.
	 */
	private injectEditingMode(view: MarkdownView, file: TFile): void {
		// Clean up stale reading-mode section
		const staleReading = view.contentEl.querySelector(
			".markdown-preview-section > .similar-files-inline"
		);
		if (staleReading) staleReading.remove();

		const cmSizer = view.contentEl.querySelector(
			".cm-sizer"
		) as HTMLElement | null;
		if (!cmSizer) return;

		let sectionEl = cmSizer.querySelector(
			":scope > .similar-files-inline"
		) as HTMLElement | null;

		if (!sectionEl) {
			sectionEl = document.createElement("div");
			cmSizer.appendChild(sectionEl);
		}

		this.renderContent(sectionEl, file);
	}

	/**
	 * Find the main `.markdown-preview-section` that is NOT inside an
	 * embed (`.internal-embed`).  There may be multiple sections; we
	 * want the last one so our element appears at the very end.
	 */
	private findMainPreviewSection(
		view: MarkdownView
	): HTMLElement | null {
		const sections = Array.from(
			view.contentEl.querySelectorAll(".markdown-preview-section")
		);
		let last: HTMLElement | null = null;
		for (let i = 0; i < sections.length; i++) {
			if (!sections[i].closest(".internal-embed")) {
				last = sections[i] as HTMLElement;
			}
		}
		return last;
	}

	private renderContent(container: HTMLElement, file: TFile): void {
		container.empty();
		container.className = "similar-files-inline";

		const entries = this.plugin.index.getEntries();
		const matches = findSimilarFiles(
			entries,
			file.basename,
			file,
			this.plugin.settings.maxResults
		);

		const headerEl = container.createDiv({
			cls: "similar-files-inline-header",
		});

		const collapseIcon = headerEl.createSpan({
			cls: "similar-files-inline-collapse-icon",
		});
		setIcon(
			collapseIcon,
			this.collapsed ? "chevron-right" : "chevron-down"
		);

		headerEl.createSpan({
			cls: "similar-files-inline-title",
			text: "Similar Files",
		});

		const countEl = headerEl.createSpan({
			cls: "similar-files-inline-count",
		});
		countEl.setText(`${matches.length}`);

		const contentEl = container.createDiv({
			cls: "similar-files-inline-content",
		});
		if (this.collapsed) {
			contentEl.addClass("is-collapsed");
		}

		headerEl.addEventListener("click", () => {
			this.collapsed = !this.collapsed;
			setIcon(
				collapseIcon,
				this.collapsed ? "chevron-right" : "chevron-down"
			);
			contentEl.toggleClass("is-collapsed", this.collapsed);
		});

		renderMatchList(contentEl, matches, this.plugin.app);
	}
}
