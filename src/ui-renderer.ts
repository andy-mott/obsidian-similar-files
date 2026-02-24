import { App, setIcon } from "obsidian";
import { SimilarFileMatch } from "./types";

export function renderMatchList(
	container: HTMLElement,
	matches: SimilarFileMatch[],
	app: App,
	options?: { compact?: boolean }
): void {
	container.empty();

	if (matches.length === 0) {
		const emptyEl = container.createDiv({ cls: "similar-files-empty" });
		emptyEl.setText("No similar files found.");
		return;
	}

	const listEl = container.createEl("div", { cls: "similar-files-list" });

	for (const match of matches) {
		const rowEl = listEl.createDiv({ cls: "similar-files-row" });

		const iconEl = rowEl.createSpan({ cls: "similar-files-icon" });
		setIcon(iconEl, "file-text");

		const infoEl = rowEl.createDiv({ cls: "similar-files-info" });

		const nameEl = infoEl.createDiv({ cls: "similar-files-name" });
		nameEl.createSpan({ text: match.matchedName });

		const badgeEl = nameEl.createSpan({
			cls: `similar-files-badge similar-files-badge-${match.source}`,
		});
		badgeEl.setText(match.source === "alias" ? "alias" : "name");

		if (match.source === "alias") {
			const fileNameEl = infoEl.createDiv({ cls: "similar-files-alias-of" });
			fileNameEl.createSpan({ cls: "similar-files-alias-of-arrow", text: "↳ " });
			fileNameEl.createSpan({ text: match.file.basename });
		}

		if (!options?.compact) {
			const pathEl = infoEl.createDiv({ cls: "similar-files-path" });
			pathEl.setText(match.file.path);
		}

		rowEl.addEventListener("click", (evt) => {
			evt.preventDefault();
			const leaf = app.workspace.getLeaf(false);
			leaf.openFile(match.file);
		});
	}
}
