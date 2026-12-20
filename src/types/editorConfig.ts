export interface WppbEditorConfig {
	postId: number;
	postTitle: string;
	postStatus: string;
	canPublish: boolean;
	backUrl: string;
	previewUrl: string;
	restUrl: string;
	restNonce: string;
	pluginVersion: string;
	frontendBaseCssUrl?: string;
	canvasDefaultsCssUrl?: string;
}

declare global {
	interface Window {
		wppbEditorConfig?: Partial< WppbEditorConfig >;
	}
}
