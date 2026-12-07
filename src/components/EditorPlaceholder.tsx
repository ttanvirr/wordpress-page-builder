import { __ } from '@wordpress/i18n';

export interface EditorPlaceholderProps {
	postId?: number;
}

/**
 * Minimal Phase 01 mount placeholder replaced by the full EditorShell in Phase 02.
 *
 * @param props        Component props.
 * @param props.postId Optional WordPress post ID being edited.
 */
export function EditorPlaceholder( {
	postId,
}: EditorPlaceholderProps ): JSX.Element {
	return (
		<div
			className="wppb-editor-shell"
			data-testid="wppb-editor-placeholder"
		>
			<h1>{ __( 'WP Page Builder', 'wp-page-builder' ) }</h1>
			<p>
				{ postId
					? __(
							'Editor foundation ready. Visual workspace will be mounted in Phase 02.',
							'wp-page-builder'
					  )
					: __( 'No post selected for editing.', 'wp-page-builder' ) }
			</p>
		</div>
	);
}
