import { App, PluginSettingTab, Setting } from "obsidian";
import type SimilarFilesPlugin from "./main";

export class SimilarFilesSettingTab extends PluginSettingTab {
	plugin: SimilarFilesPlugin;

	constructor(app: App, plugin: SimilarFilesPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Number of results")
			.setDesc("Maximum number of similar files to display (1-20).")
			.addSlider((slider) =>
				slider
					.setLimits(1, 20, 1)
					.setValue(this.plugin.settings.maxResults)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.maxResults = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Include aliases")
			.setDesc("Also match against aliases defined in file frontmatter.")
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.includeAliases)
					.onChange(async (value) => {
						this.plugin.settings.includeAliases = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Show at bottom of notes")
			.setDesc(
				"Show a collapsible similar files section at the bottom of notes, like the built-in backlinks."
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.showInlineSection)
					.onChange(async (value) => {
						this.plugin.settings.showInlineSection = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Enable hover tooltip")
			.setDesc(
				"Show a tooltip with similar files when hovering over files in the file explorer."
			)
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.enableHoverTooltip)
					.onChange(async (value) => {
						this.plugin.settings.enableHoverTooltip = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Hover delay")
			.setDesc("How long to hover before the tooltip appears (100-1000ms).")
			.addSlider((slider) =>
				slider
					.setLimits(100, 1000, 50)
					.setValue(this.plugin.settings.hoverDelay)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.hoverDelay = value;
						await this.plugin.saveSettings();
					})
			);
	}
}
