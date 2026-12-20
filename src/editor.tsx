import { createRoot, type Root } from 'react-dom/client';
import { EditorShell } from './editor/EditorShell';
import { useEditorStore } from './store/useEditorStore';
import './styles/tokens.css';
import './styles/editor.css';
import type { WppbEditorConfig } from './types/editorConfig';

/**
 * Read the PHP-provided editor bootstrap configuration from `window.wppbEditorConfig`.
 *
 * @return Partial bootstrap configuration when present, or undefined.
 */
export function getBootstrapConfig(): Partial< WppbEditorConfig > | undefined {
	if ( typeof window === 'undefined' ) {
		return undefined;
	}

	return window.wppbEditorConfig;
}

/**
 * Mount the WP Page Builder editor application into a DOM container.
 *
 * @param container Target root DOM element.
 * @param postId    Optional WordPress post ID override.
 * @param config    Optional bootstrap configuration override.
 * @return Mounted React root instance, or null when container is unavailable.
 */
export function mountEditor(
	container: HTMLElement | null,
	postId?: number,
	config?: Partial< WppbEditorConfig >
): Root | null {
	if ( ! container ) {
		return null;
	}

	const resolvedConfig = config ?? getBootstrapConfig();
	const parsedAttrId = container.dataset.postId
		? Number.parseInt( container.dataset.postId, 10 )
		: undefined;

	const resolvedPostId =
		postId ??
		resolvedConfig?.postId ??
		( parsedAttrId && ! Number.isNaN( parsedAttrId )
			? parsedAttrId
			: undefined );

	useEditorStore
		.getState()
		.hydrateFromConfig( resolvedConfig, resolvedPostId );

	const root = createRoot( container );
	root.render( <EditorShell /> );

	return root;
}

if ( typeof document !== 'undefined' ) {
	const rootEl = document.getElementById( 'wppb-editor-root' );
	if ( rootEl ) {
		mountEditor( rootEl );
	}
}
