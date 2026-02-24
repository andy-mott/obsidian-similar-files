import { Plugin, WorkspaceLeaf, TAbstractFile, TFile } from "obsidian";
import {
	SimilarFilesSettings,
	DEFAULT_SETTINGS,
	VIEW_TYPE_SIMILAR_FILES,
} from "./types";
import { SimilarityIndex } from "./similarity-index";
import { SimilarFilesView } from "./sidebar-view";
import { HoverTooltipManager } from "./hover-tooltip";
import { InlineSectionManager } from "./inline-section";
import { SimilarFilesSettingTab } from "./settings";

export default class SimilarFilesPlugin extends Plugin {
	settings: SimilarFilesSettings = DEFAULT_SETTINGS;
	index!: SimilarityIndex;
	private hoverManager!: HoverTooltipManager;
	private inlineManager!: InlineSectionManager;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.index = new SimilarityIndex(this.app, this.settings);

		this.hoverManager = new HoverTooltipManager(this);
		this.hoverManager.registerEvents();

		this.inlineManager = new InlineSectionManager(this);

		this.registerView(
			VIEW_TYPE_SIMILAR_FILES,
			(leaf: WorkspaceLeaf) => new SimilarFilesView(leaf, this)
		);

		this.addRibbonIcon("files", "Similar Files", () => {
			this.activateSidebarView();
		});

		this.addCommand({
			id: "open-similar-files-view",
			name: "Open Similar Files panel",
			callback: () => {
				this.activateSidebarView();
			},
		});

		this.addSettingTab(new SimilarFilesSettingTab(this.app, this));

		// Mark index dirty on file create/delete/rename
		this.registerEvent(
			this.app.vault.on("create", (file: TAbstractFile) => {
				if (file instanceof TFile) {
					this.index.markDirty();
				}
			})
		);
		this.registerEvent(
			this.app.vault.on("delete", (file: TAbstractFile) => {
				if (file instanceof TFile) {
					this.index.markDirty();
					this.refreshOpenViews();
				}
			})
		);
		this.registerEvent(
			this.app.vault.on("rename", (file: TAbstractFile) => {
				if (file instanceof TFile) {
					this.index.markDirty();
					this.refreshOpenViews();
				}
			})
		);

		// Mark dirty when frontmatter changes (aliases may have changed)
		this.registerEvent(
			this.app.metadataCache.on("changed", (file: TFile) => {
				this.index.markDirty();
				const activeFile = this.app.workspace.getActiveFile();
				if (activeFile && activeFile.path === file.path) {
					this.refreshOpenViews();
				}
			})
		);

		// Refresh sidebar + inline section when active file changes
		this.registerEvent(
			this.app.workspace.on("active-leaf-change", () => {
				this.refreshOpenViews();
				// Small delay lets the reading-mode DOM finish rendering
				setTimeout(() => this.inlineManager.update(), 100);
			})
		);

		// Also catch reading/editing mode toggles
		this.registerEvent(
			this.app.workspace.on("layout-change", () => {
				setTimeout(() => this.inlineManager.update(), 100);
			})
		);
	}

	onunload(): void {
		this.hoverManager.destroy();
		this.inlineManager.removeAll();
		this.app.workspace.detachLeavesOfType(VIEW_TYPE_SIMILAR_FILES);
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			await this.loadData()
		);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
		this.index.updateSettings(this.settings);
		this.refreshOpenViews();
		this.inlineManager.update();
	}

	private async activateSidebarView(): Promise<void> {
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_SIMILAR_FILES);
		if (leaves.length > 0) {
			this.app.workspace.revealLeaf(leaves[0]);
			return;
		}

		const leaf = this.app.workspace.getRightLeaf(false);
		if (leaf) {
			await leaf.setViewState({
				type: VIEW_TYPE_SIMILAR_FILES,
				active: true,
			});
			this.app.workspace.revealLeaf(leaf);
		}
	}

	private refreshOpenViews(): void {
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_SIMILAR_FILES);
		for (const leaf of leaves) {
			const view = leaf.view;
			if (view instanceof SimilarFilesView) {
				view.updateView();
			}
		}
	}
}
