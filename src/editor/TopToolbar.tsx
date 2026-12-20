import { __, sprintf } from '@wordpress/i18n';
import {
	ArrowLeft,
	Eye,
	Monitor,
	PanelLeft,
	PanelRight,
	Save,
	Send,
	Smartphone,
	Tablet,
} from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import type { DeviceMode } from '../types/document';

const DEVICE_META: ReadonlyArray< {
	mode: DeviceMode;
	width: number;
	label: string;
} > = [
	{
		mode: 'desktop',
		width: 1280,
		label: __( 'Desktop', 'wp-page-builder' ),
	},
	{
		mode: 'tablet',
		width: 768,
		label: __( 'Tablet', 'wp-page-builder' ),
	},
	{
		mode: 'mobile',
		width: 375,
		label: __( 'Mobile', 'wp-page-builder' ),
	},
];

function renderDeviceIcon( mode: DeviceMode ): JSX.Element {
	if ( mode === 'tablet' ) {
		return <Tablet size={ 15 } aria-hidden="true" />;
	}
	if ( mode === 'mobile' ) {
		return <Smartphone size={ 15 } aria-hidden="true" />;
	}
	return <Monitor size={ 15 } aria-hidden="true" />;
}

/**
 * Top 52px editor toolbar containing navigation, panel toggles, document status,
 * responsive viewport controls with auto-fit scale readout, Preview, and
 * status-aware placeholder Save Draft / Publish / Update actions.
 */
export function TopToolbar(): JSX.Element {
	const postId = useEditorStore( ( s ) => s.document.documentId );
	const postTitle = useEditorStore( ( s ) => s.postTitle );
	const postStatus = useEditorStore( ( s ) => s.postStatus );
	const canPublish = useEditorStore( ( s ) => s.canPublish );
	const backUrl = useEditorStore( ( s ) => s.backUrl );
	const previewUrl = useEditorStore( ( s ) => s.previewUrl );
	const activeDevice = useEditorStore( ( s ) => s.activeDevice );
	const desktopScale = useEditorStore( ( s ) => s.desktopScale );
	const viewportScale = useEditorStore( ( s ) => s.viewportScale );
	const isDirty = useEditorStore( ( s ) => s.isDirty );
	const saveStatus = useEditorStore( ( s ) => s.saveStatus );
	const isLeftPanelOpen = useEditorStore( ( s ) => s.isLeftPanelOpen );
	const isRightPanelOpen = useEditorStore( ( s ) => s.isRightPanelOpen );

	const setActiveDevice = useEditorStore( ( s ) => s.setActiveDevice );
	const toggleLeftPanel = useEditorStore( ( s ) => s.toggleLeftPanel );
	const toggleRightPanel = useEditorStore( ( s ) => s.toggleRightPanel );
	const showNotice = useEditorStore( ( s ) => s.showNotice );

	const displayTitle =
		postTitle ||
		( postId
			? sprintf(
					/* translators: %d: WordPress post ID. */
					__( 'Page #%d', 'wp-page-builder' ),
					postId
			  )
			: __( 'Untitled Page', 'wp-page-builder' ) );

	const activeWidth =
		DEVICE_META.find( ( d ) => d.mode === activeDevice )?.width ?? 1280;
	const scalePercent = Math.round(
		( activeDevice === 'desktop' ? desktopScale : viewportScale ) * 100
	);

	const isPublished = postStatus === 'publish';
	const isSaving = saveStatus === 'saving';

	const handlePlaceholderSave = ( actionLabel: string ) => {
		showNotice(
			sprintf(
				/* translators: %s: Action name such as Save Draft, Publish, or Update. */
				__(
					'%s will connect to the REST API in Phase 06 (Persistence).',
					'wp-page-builder'
				),
				actionLabel
			),
			'info'
		);
	};

	const handlePreviewClick = () => {
		if ( ! previewUrl ) {
			showNotice(
				__(
					'Preview URL is unavailable until a WordPress post is loaded.',
					'wp-page-builder'
				),
				'info'
			);
		}
	};

	return (
		<header className="wppb-editor-toolbar" role="banner">
			<div className="wppb-editor-toolbar-left">
				{ backUrl ? (
					<a
						href={ backUrl }
						className="wppb-editor-icon-btn"
						aria-label={ __(
							'Back to WordPress',
							'wp-page-builder'
						) }
						title={ __( 'Back to WordPress', 'wp-page-builder' ) }
					>
						<ArrowLeft size={ 16 } aria-hidden="true" />
					</a>
				) : (
					<button
						type="button"
						className="wppb-editor-icon-btn"
						aria-label={ __(
							'Back to WordPress',
							'wp-page-builder'
						) }
						title={ __( 'Back to WordPress', 'wp-page-builder' ) }
						onClick={ () =>
							showNotice(
								__(
									'No WordPress return URL configured in this session.',
									'wp-page-builder'
								),
								'info'
							)
						}
					>
						<ArrowLeft size={ 16 } aria-hidden="true" />
					</button>
				) }

				<span className="wppb-editor-divider-v" aria-hidden="true" />

				<button
					type="button"
					className={ `wppb-editor-icon-btn${
						isLeftPanelOpen ? ' is-active' : ''
					}` }
					aria-label={ __(
						'Toggle elements panel',
						'wp-page-builder'
					) }
					title={ __( 'Toggle elements panel', 'wp-page-builder' ) }
					aria-expanded={ isLeftPanelOpen }
					aria-controls="wppb-editor-left-panel"
					data-testid="toggle-left-panel"
					onClick={ toggleLeftPanel }
				>
					<PanelLeft size={ 16 } aria-hidden="true" />
				</button>

				<div className="wppb-editor-doc-meta">
					<h1
						className="wppb-editor-doc-title"
						title={ displayTitle }
					>
						{ displayTitle }
					</h1>
					<span
						className="wppb-editor-status-badge"
						data-testid="editor-post-status"
					>
						{ postStatus }
					</span>
					{ isDirty ? (
						<span
							className="wppb-editor-dirty-dot"
							title={ __( 'Unsaved changes', 'wp-page-builder' ) }
							aria-label={ __(
								'Unsaved changes',
								'wp-page-builder'
							) }
						/>
					) : null }
				</div>
			</div>

			<div className="wppb-editor-toolbar-center">
				<div
					className="wppb-editor-device-group"
					role="group"
					aria-label={ __( 'Preview viewport', 'wp-page-builder' ) }
				>
					{ DEVICE_META.map( ( item ) => {
						const isActive = activeDevice === item.mode;
						const title = `${ item.label } (${ item.width }px)`;

						return (
							<button
								key={ item.mode }
								type="button"
								className={ `wppb-editor-device-btn${
									isActive ? ' is-active' : ''
								}` }
								aria-label={ title }
								title={ title }
								aria-pressed={ isActive }
								data-testid={ `viewport-${ item.mode }` }
								onClick={ () => setActiveDevice( item.mode ) }
							>
								{ renderDeviceIcon( item.mode ) }
								<span>{ item.label }</span>
							</button>
						);
					} ) }
				</div>
				<span
					className="wppb-editor-scale-readout"
					data-testid="viewport-scale-readout"
				>
					{ `${ activeWidth }px · ${ scalePercent }%` }
				</span>
			</div>

			<div className="wppb-editor-toolbar-right">
				{ previewUrl ? (
					<a
						href={ previewUrl }
						target="_blank"
						rel="noopener noreferrer"
						className="wppb-editor-btn"
						aria-label={ __( 'Preview page', 'wp-page-builder' ) }
						title={ __(
							'Preview page in a new tab',
							'wp-page-builder'
						) }
					>
						<Eye size={ 14 } aria-hidden="true" />
						<span>{ __( 'Preview', 'wp-page-builder' ) }</span>
					</a>
				) : (
					<button
						type="button"
						className="wppb-editor-btn"
						onClick={ handlePreviewClick }
					>
						<Eye size={ 14 } aria-hidden="true" />
						<span>{ __( 'Preview', 'wp-page-builder' ) }</span>
					</button>
				) }

				{ isPublished ? (
					<button
						type="button"
						className="wppb-editor-btn wppb-editor-btn-primary"
						disabled={ isSaving }
						data-testid="action-update"
						onClick={ () =>
							handlePlaceholderSave(
								__( 'Update', 'wp-page-builder' )
							)
						}
					>
						<Save size={ 14 } aria-hidden="true" />
						<span>
							{ isSaving
								? __( 'Updating…', 'wp-page-builder' )
								: __( 'Update', 'wp-page-builder' ) }
						</span>
					</button>
				) : (
					<>
						<button
							type="button"
							className={ `wppb-editor-btn${
								canPublish ? '' : ' wppb-editor-btn-primary'
							}` }
							disabled={ isSaving }
							data-testid="action-save-draft"
							onClick={ () =>
								handlePlaceholderSave(
									__( 'Save Draft', 'wp-page-builder' )
								)
							}
						>
							<Save size={ 14 } aria-hidden="true" />
							<span>
								{ isSaving
									? __( 'Saving…', 'wp-page-builder' )
									: __( 'Save Draft', 'wp-page-builder' ) }
							</span>
						</button>
						{ canPublish ? (
							<button
								type="button"
								className="wppb-editor-btn wppb-editor-btn-primary"
								disabled={ isSaving }
								data-testid="action-publish"
								onClick={ () =>
									handlePlaceholderSave(
										__( 'Publish', 'wp-page-builder' )
									)
								}
							>
								<Send size={ 14 } aria-hidden="true" />
								<span>
									{ __( 'Publish', 'wp-page-builder' ) }
								</span>
							</button>
						) : null }
					</>
				) }

				<span className="wppb-editor-divider-v" aria-hidden="true" />

				<button
					type="button"
					className={ `wppb-editor-icon-btn${
						isRightPanelOpen ? ' is-active' : ''
					}` }
					aria-label={ __(
						'Toggle inspector panel',
						'wp-page-builder'
					) }
					title={ __( 'Toggle inspector panel', 'wp-page-builder' ) }
					aria-expanded={ isRightPanelOpen }
					aria-controls="wppb-editor-right-panel"
					data-testid="toggle-right-panel"
					onClick={ toggleRightPanel }
				>
					<PanelRight size={ 16 } aria-hidden="true" />
				</button>
			</div>
		</header>
	);
}
