/**
 * Normalized v1.0.0 document schema types (ADR-006).
 *
 * Kept strictly React-free so store logic, document operations (Phase 03),
 * and style compilation (Phase 05) share one pure contract.
 */

export const WPPB_SCHEMA_VERSION = '1.0.0' as const;

export type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export type ElementStyles = Record< string, unknown >;

export interface ElementResponsiveStyles {
	desktop: ElementStyles;
	tablet: ElementStyles;
	mobile: ElementStyles;
}

export interface ElementNode {
	id: string;
	type: string;
	parentId: string | null;
	children: string[];
	content: Record< string, unknown >;
	styles: ElementResponsiveStyles;
	meta?: {
		label?: string;
	};
}

export interface DocumentSettings {
	pageLayout: 'default';
}

export interface WppbDocument {
	schemaVersion: typeof WPPB_SCHEMA_VERSION;
	documentId: number;
	settings: DocumentSettings;
	rootIds: string[];
	elements: Record< string, ElementNode >;
}

/**
 * Create an empty valid starter document for a WordPress post ID.
 *
 * @param documentId WordPress post ID (defaults to 0 when unattached).
 * @return Normalized empty v1.0.0 document.
 */
export function createStarterDocument( documentId = 0 ): WppbDocument {
	return {
		schemaVersion: WPPB_SCHEMA_VERSION,
		documentId,
		settings: {
			pageLayout: 'default',
		},
		rootIds: [],
		elements: {},
	};
}
