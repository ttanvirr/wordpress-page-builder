import { __ } from '@wordpress/i18n';
import type { WppbEditorConfig } from '../types/editorConfig';

export interface EditorPlaceholderProps {
	postId?: number;
	config?: Partial< WppbEditorConfig >;
}

/**
 * Minimal Phase 01 mount placeholder replaced by the full EditorShell in Phase 02.
 *
 * @param props        Component props.
 * @param props.postId Optional WordPress post ID being edited.
 * @param props.config Optional PHP bootstrap configuration payload.
 */
export function EditorPlaceholder( {
	postId,
	config,
}: EditorPlaceholderProps ): JSX.Element {
	const resolvedPostId = config?.postId ?? postId;
	const postTitle = config?.postTitle?.trim() || '';
	const postStatus = config?.postStatus || '';
	const backUrl = config?.backUrl || '';

	return (
		<div
			className="wppb-editor-shell"
			data-testid="wppb-editor-placeholder"
		>
			<h1>{ __( 'WP Page Builder', 'wp-page-builder' ) }</h1>
			{ resolvedPostId ? (
				<>
					<p data-testid="wppb-editor-post-summary">
						{ postTitle
							? `${ postTitle } (#${ resolvedPostId })`
							: `#${ resolvedPostId }` }
						{ postStatus ? ` — ${ postStatus }` : '' }
					</p>
					<p>
						{ __(
							'Editor foundation ready. Visual workspace will be mounted in Phase 02.',
							'wp-page-builder'
						) }
					</p>
				</>
			) : (
				<p>
					{ __( 'No post selected for editing.', 'wp-page-builder' ) }
				</p>
			) }
			{ backUrl ? (
				<p>
					<a href={ backUrl }>
						{ __( 'Back to WordPress', 'wp-page-builder' ) }
					</a>
				</p>
			) : null }
		</div>
	);
}
