import { createRoot, type Root } from 'react-dom/client';
import { EditorPlaceholder } from './components/EditorPlaceholder';

/**
 * Mount the WP Page Builder editor application into a DOM container.
 *
 * @param container Target root DOM element.
 * @param postId    Optional WordPress post ID read from container data attribute.
 * @return Mounted React root instance, or null when container is unavailable.
 */
export function mountEditor(
	container: HTMLElement | null,
	postId?: number
): Root | null {
	if ( ! container ) {
		return null;
	}

	const resolvedPostId =
		postId ??
		( container.dataset.postId
			? Number.parseInt( container.dataset.postId, 10 )
			: undefined );

	const root = createRoot( container );
	root.render(
		<EditorPlaceholder
			postId={
				resolvedPostId && ! Number.isNaN( resolvedPostId )
					? resolvedPostId
					: undefined
			}
		/>
	);

	return root;
}

if ( typeof document !== 'undefined' ) {
	const rootEl = document.getElementById( 'wppb-editor-root' );
	if ( rootEl ) {
		mountEditor( rootEl );
	}
}
