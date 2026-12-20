import { __ } from '@wordpress/i18n';
import { ArrowUp, Copy, Settings, Trash2 } from 'lucide-react';
import { MAX_NESTING_DEPTH, getElementDepth } from '../document/operations';
import { useEditorStore } from '../store/useEditorStore';

const CONTAINER_HTML_TAGS = [
	'div',
	'section',
	'article',
	'header',
	'footer',
	'main',
] as const;

/**
 * Collapsible 300px Right Panel displaying "Page Settings" when nothing is
 * selected, or minimal Container layout controls during Phase 03.
 */
export function RightPanel(): JSX.Element | null {
	const isOpen = useEditorStore( ( s ) => s.isRightPanelOpen );
	const selectedElementId = useEditorStore( ( s ) => s.selectedElementId );
	const document = useEditorStore( ( s ) => s.document );
	const postTitle = useEditorStore( ( s ) => s.postTitle );
	const postStatus = useEditorStore( ( s ) => s.postStatus );
	const backUrl = useEditorStore( ( s ) => s.backUrl );

	const selectParent = useEditorStore( ( s ) => s.selectParent );
	const duplicateElement = useEditorStore( ( s ) => s.duplicateElement );
	const removeElement = useEditorStore( ( s ) => s.removeElement );
	const updateElement = useEditorStore( ( s ) => s.updateElement );

	if ( ! isOpen ) {
		return null;
	}

	const selectedNode = selectedElementId
		? document.elements[ selectedElementId ]
		: undefined;
	const selectedDepth = selectedNode
		? getElementDepth( document, selectedNode.id )
		: null;

	const currentTag =
		typeof selectedNode?.content.htmlTag === 'string'
			? selectedNode.content.htmlTag
			: 'div';
	const currentDirection =
		selectedNode?.styles.desktop.flexDirection === 'row' ? 'row' : 'column';
	const currentLabel = selectedNode?.meta?.label ?? 'Container';

	return (
		<aside
			id="wppb-editor-right-panel"
			className="wppb-editor-panel wppb-editor-panel-right"
			aria-label={ __( 'Inspector', 'wp-page-builder' ) }
			data-testid="editor-right-panel"
		>
			<div className="wppb-editor-panel-header">
				<h2 className="wppb-editor-panel-title">
					{ selectedNode
						? __( 'Container Settings', 'wp-page-builder' )
						: __( 'Page Settings', 'wp-page-builder' ) }
				</h2>
				<Settings size={ 14 } aria-hidden="true" />
			</div>

			<div className="wppb-editor-panel-scroll">
				{ selectedNode ? (
					<>
						<div className="wppb-editor-inspector-actions">
							<button
								type="button"
								className="wppb-editor-btn"
								disabled={ selectedNode.parentId === null }
								data-testid="inspector-select-parent"
								onClick={ selectParent }
							>
								<ArrowUp size={ 13 } aria-hidden="true" />
								<span>
									{ __( 'Parent', 'wp-page-builder' ) }
								</span>
							</button>
							<button
								type="button"
								className="wppb-editor-btn"
								data-testid="inspector-duplicate"
								onClick={ () =>
									duplicateElement( selectedNode.id )
								}
							>
								<Copy size={ 13 } aria-hidden="true" />
								<span>
									{ __( 'Duplicate', 'wp-page-builder' ) }
								</span>
							</button>
							<button
								type="button"
								className="wppb-editor-btn wppb-editor-btn-danger"
								data-testid="inspector-delete"
								onClick={ () =>
									removeElement( selectedNode.id )
								}
							>
								<Trash2 size={ 13 } aria-hidden="true" />
								<span>
									{ __( 'Delete', 'wp-page-builder' ) }
								</span>
							</button>
						</div>

						<div className="wppb-editor-settings-group">
							<div className="wppb-editor-field">
								<label
									htmlFor="wppb-container-label"
									className="wppb-editor-settings-label"
								>
									{ __( 'Label', 'wp-page-builder' ) }
								</label>
								<input
									id="wppb-container-label"
									type="text"
									className="wppb-editor-input"
									value={ currentLabel }
									onChange={ ( e ) =>
										updateElement( selectedNode.id, {
											meta: { label: e.target.value },
										} )
									}
								/>
							</div>

							<div className="wppb-editor-field">
								<label
									htmlFor="wppb-container-tag"
									className="wppb-editor-settings-label"
								>
									{ __( 'HTML Tag', 'wp-page-builder' ) }
								</label>
								<select
									id="wppb-container-tag"
									className="wppb-editor-select"
									value={ currentTag }
									onChange={ ( e ) =>
										updateElement( selectedNode.id, {
											content: {
												htmlTag: e.target.value,
											},
										} )
									}
								>
									{ CONTAINER_HTML_TAGS.map( ( tag ) => (
										<option key={ tag } value={ tag }>
											{ `<${ tag }>` }
										</option>
									) ) }
								</select>
							</div>

							<div className="wppb-editor-field">
								<span className="wppb-editor-settings-label">
									{ __(
										'Flex Direction',
										'wp-page-builder'
									) }
								</span>
								<div
									className="wppb-editor-segmented"
									role="group"
									aria-label={ __(
										'Flex direction',
										'wp-page-builder'
									) }
								>
									<button
										type="button"
										className={ `wppb-editor-segmented-btn${
											currentDirection === 'column'
												? ' is-active'
												: ''
										}` }
										data-testid="direction-column"
										aria-pressed={
											currentDirection === 'column'
										}
										onClick={ () =>
											updateElement( selectedNode.id, {
												desktopStyles: {
													flexDirection: 'column',
												},
											} )
										}
									>
										{ __( 'Column', 'wp-page-builder' ) }
									</button>
									<button
										type="button"
										className={ `wppb-editor-segmented-btn${
											currentDirection === 'row'
												? ' is-active'
												: ''
										}` }
										data-testid="direction-row"
										aria-pressed={
											currentDirection === 'row'
										}
										onClick={ () =>
											updateElement( selectedNode.id, {
												desktopStyles: {
													flexDirection: 'row',
												},
											} )
										}
									>
										{ __( 'Row', 'wp-page-builder' ) }
									</button>
								</div>
							</div>

							<div className="wppb-editor-settings-row">
								<span className="wppb-editor-settings-label">
									{ __( 'Nesting Depth', 'wp-page-builder' ) }
								</span>
								<span
									className="wppb-editor-settings-value"
									data-testid="inspector-depth"
								>
									{ selectedDepth !== null
										? `${ selectedDepth } / ${ MAX_NESTING_DEPTH }`
										: '—' }
								</span>
							</div>
						</div>

						<p className="wppb-editor-panel-note">
							{ __(
								'Full Content and Style tabs (spacing, colors, typography, borders) arrive in Phases 04–05.',
								'wp-page-builder'
							) }
						</p>
					</>
				) : (
					<>
						<div className="wppb-editor-settings-group">
							<div className="wppb-editor-settings-row">
								<span className="wppb-editor-settings-label">
									{ __(
										'Document Title',
										'wp-page-builder'
									) }
								</span>
								<span className="wppb-editor-settings-value">
									{ postTitle ||
										__(
											'Untitled Page',
											'wp-page-builder'
										) }
								</span>
							</div>

							<div className="wppb-editor-settings-row">
								<span className="wppb-editor-settings-label">
									{ __( 'Post ID', 'wp-page-builder' ) }
								</span>
								<span className="wppb-editor-settings-value">
									{ document.documentId > 0
										? `#${ document.documentId }`
										: '—' }
								</span>
							</div>

							<div className="wppb-editor-settings-row">
								<span className="wppb-editor-settings-label">
									{ __( 'Status', 'wp-page-builder' ) }
								</span>
								<span className="wppb-editor-settings-value is-status">
									{ postStatus }
								</span>
							</div>

							<div className="wppb-editor-settings-row">
								<span className="wppb-editor-settings-label">
									{ __(
										'Schema Version',
										'wp-page-builder'
									) }
								</span>
								<span className="wppb-editor-settings-value">
									{ document.schemaVersion }
								</span>
							</div>
						</div>

						<p className="wppb-editor-panel-note">
							{ __(
								'Select a container on the canvas to adjust label, HTML tag, flexbox direction, or duplicate/delete it.',
								'wp-page-builder'
							) }
						</p>

						{ backUrl ? (
							<a href={ backUrl } className="wppb-editor-btn">
								{ __(
									'Back to WordPress Editor',
									'wp-page-builder'
								) }
							</a>
						) : null }
					</>
				) }
			</div>
		</aside>
	);
}
