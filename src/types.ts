import { TFile } from "obsidian";

export const VIEW_TYPE_SIMILAR_FILES = "similar-files-view";

export interface IndexEntry {
	/** Lowercase normalized name used for sorting/comparison */
	sortKey: string;
	/** Original display name (filename without extension, or alias text) */
	displayName: string;
	/** The TFile this entry refers to */
	file: TFile;
	/** Whether this entry is a filename or an alias */
	source: "filename" | "alias";
}

export interface SimilarFileMatch {
	file: TFile;
	/** The name that caused the match (filename or alias value) */
	matchedName: string;
	source: "filename" | "alias";
	/** Longest common prefix length (higher = more similar) */
	distance: number;
}

export interface SimilarFilesSettings {
	maxResults: number;
	includeAliases: boolean;
	enableHoverTooltip: boolean;
	hoverDelay: number;
	showInlineSection: boolean;
}

export const DEFAULT_SETTINGS: SimilarFilesSettings = {
	maxResults: 8,
	includeAliases: true,
	enableHoverTooltip: true,
	hoverDelay: 300,
	showInlineSection: true,
};
