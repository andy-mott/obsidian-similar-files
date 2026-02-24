import { TFile } from "obsidian";
import { findSimilarFiles } from "./similarity-search";
import { renderMatchList } from "./ui-renderer";
import type SimilarFilesPlugin from "./main";

export class HoverTooltipManager {
	private plugin: SimilarFilesPlugin;
	private tooltipEl: HTMLElement | null = null;
	private hideTimeout: number | null = null;
	private showTimeout: number | null = null;
	private currentPath: string | null = null;

	constructor(plugin: SimilarFilesPlugin) {
		this.plugin = plugin;
	}

	registerEvents(): void {
		this.plugin.registerDomEvent(
			document,
			"mouseover",
			this.onMouseOver.bind(this)
		);
		this.plugin.registerDomEvent(
			document,
			"mouseout",
			this.onMouseOut.bind(this)
		);
	}

	private onMouseOver(evt: MouseEvent): void {
		if (!this.plugin.settings.enableHoverTooltip) return;

		const target = evt.target as HTMLElement;
		const navFileTitle = target.closest(".nav-file-title") as HTMLElement | null;
		if (!navFileTitle) return;

		const dataPath = navFileTitle.getAttribute("data-path");
		if (!dataPath) return;

		// Don't re-show for the same file
		if (dataPath === this.currentPath && this.tooltipEl) return;

		if (this.hideTimeout !== null) {
			window.clearTimeout(this.hideTimeout);
			this.hideTimeout = null;
		}

		if (this.showTimeout !== null) {
			window.clearTimeout(this.showTimeout);
		}

		this.showTimeout = window.setTimeout(() => {
			this.showTooltip(dataPath, navFileTitle);
		}, this.plugin.settings.hoverDelay);
	}

	private onMouseOut(evt: MouseEvent): void {
		const relatedTarget = evt.relatedTarget as HTMLElement | null;

		// If moving to the tooltip itself, don't hide
		if (relatedTarget && this.tooltipEl?.contains(relatedTarget)) return;

		// If moving to another nav-file-title, let mouseover handle it
		if (relatedTarget?.closest(".nav-file-title")) return;

		if (this.showTimeout !== null) {
			window.clearTimeout(this.showTimeout);
			this.showTimeout = null;
		}

		this.hideTimeout = window.setTimeout(() => {
			this.removeTooltip();
		}, 200);
	}

	private showTooltip(dataPath: string, anchorEl: HTMLElement): void {
		const file = this.plugin.app.vault.getAbstractFileByPath(dataPath);
		if (!file || !(file instanceof TFile)) return;

		const entries = this.plugin.index.getEntries();
		const matches = findSimilarFiles(
			entries,
			file.basename,
			file,
			this.plugin.settings.maxResults
		);

		if (matches.length === 0) {
			this.removeTooltip();
			return;
		}

		this.removeTooltip();
		this.currentPath = dataPath;

		this.tooltipEl = document.createElement("div");
		this.tooltipEl.addClass("similar-files-tooltip");

		const titleEl = this.tooltipEl.createDiv({ cls: "similar-files-tooltip-title" });
		titleEl.setText("Similar files:");

		const listContainer = this.tooltipEl.createDiv({
			cls: "similar-files-tooltip-list",
		});
		renderMatchList(listContainer, matches, this.plugin.app, { compact: true });

		document.body.appendChild(this.tooltipEl);

		// Position to the right of the anchor
		const rect = anchorEl.getBoundingClientRect();
		this.tooltipEl.style.position = "fixed";
		this.tooltipEl.style.top = `${rect.top}px`;
		this.tooltipEl.style.left = `${rect.right + 8}px`;

		// If it overflows the right edge, flip to the left side
		const tooltipRect = this.tooltipEl.getBoundingClientRect();
		if (tooltipRect.right > window.innerWidth) {
			this.tooltipEl.style.left = `${rect.left - tooltipRect.width - 8}px`;
		}

		// If it overflows the bottom, shift upward
		if (tooltipRect.bottom > window.innerHeight) {
			this.tooltipEl.style.top = `${window.innerHeight - tooltipRect.height - 8}px`;
		}

		// Allow mouse to enter the tooltip
		this.tooltipEl.addEventListener("mouseenter", () => {
			if (this.hideTimeout !== null) {
				window.clearTimeout(this.hideTimeout);
				this.hideTimeout = null;
			}
		});
		this.tooltipEl.addEventListener("mouseleave", () => {
			this.hideTimeout = window.setTimeout(() => {
				this.removeTooltip();
			}, 200);
		});
	}

	private removeTooltip(): void {
		if (this.tooltipEl) {
			this.tooltipEl.remove();
			this.tooltipEl = null;
			this.currentPath = null;
		}
	}

	destroy(): void {
		if (this.showTimeout !== null) window.clearTimeout(this.showTimeout);
		if (this.hideTimeout !== null) window.clearTimeout(this.hideTimeout);
		this.removeTooltip();
	}
}
