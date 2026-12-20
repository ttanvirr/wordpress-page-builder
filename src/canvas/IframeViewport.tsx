import { useDroppable } from '@dnd-kit/core';
import { __ } from '@wordpress/i18n';
import { Plus } from 'lucide-react';
import {
	useEffect,
	useRef,
	useState,
	type MouseEvent,
	type MutableRefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { useEditorStore } from '../store/useEditorStore';
import type { DeviceMode } from '../types/document';
import { ContainerElement } from './ContainerElement';
import { ROOT_DROP_ID, type DropIntent } from './dropIntent';
import { computeFitScale } from './iframeCoordinates';

const DEVICE_WIDTHS: Record< DeviceMode, number > = {
	desktop: 1280,
	tablet: 768,
	mobile: 375,
};

const STAGE_HORIZONTAL_PADDING = 48;
const DEFAULT_CANVAS_HEIGHT = 720;

const FALLBACK_CANVAS_CSS = `
html, body {
	margin: 0;
	padding: 0;
	min-height: 100%;
	background: #ffffff;
	color: #0f172a;
	font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
	line-height: 1.5;
}
.wppb-document, .wppb-document *, .wppb-document *::before, .wppb-document *::after {
	box-sizing: border-box;
}
#wppb-canvas-root { min-height: 100vh; display: flex; flex-direction: column; }
.wppb-document-canvas { flex: 1; display: flex; flex-direction: column; gap: 16px; padding: 36px 24px 48px; }
.wppb-canvas-empty-state { margin: auto; width: 100%; max-width: 440px; padding: 36px 28px; border: 2px dashed #cbd5e1; border-radius: 8px; background: #f8fafc; text-align: center; }
.wppb-canvas-empty-title { margin: 0 0 8px; font-size: 18px; font-weight: 600; color: #0f172a; }
.wppb-canvas-empty-description { margin: 0 0 20px; font-size: 14px; color: #475569; }
.wppb-canvas-empty-cta { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 18px; border: 1px solid #2563eb; border-radius: 6px; background: #2563eb; color: #ffffff; font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
.wppb-canvas-node { position: relative; flex: 1 1 auto; gap: 12px; padding: 18px; border: 1px dashed #cbd5e1; border-radius: 4px; background: #ffffff; cursor: grab; outline: none; user-select: none; touch-action: none; }
.wppb-canvas-node.is-empty { min-height: 88px; }
.wppb-canvas-node.is-hovered { border: 1px dashed rgba(37, 99, 235, 0.55); }
.wppb-canvas-node.is-selected { border: 2px solid #2563eb; padding: 17px; }
.wppb-canvas-node.is-dragging { opacity: 0.4; }
.wppb-canvas-node.is-drop-inside { border: 2px solid #0ea5e9; background: #f0f9ff; }
.wppb-container-empty-hint { margin: auto; padding: 16px; text-align: center; color: #94a3b8; font-size: 13px; font-weight: 500; pointer-events: none; }
.wppb-selection-pill { position: absolute; top: -26px; left: -2px; display: inline-flex; align-items: center; gap: 2px; height: 24px; padding: 0 4px 0 8px; border-radius: 4px 4px 0 0; background: #2563eb; color: #ffffff; font-size: 11px; font-weight: 600; line-height: 1; z-index: 20; white-space: nowrap; }
.wppb-selection-label { margin-right: 4px; }
.wppb-selection-action { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; padding: 0; border: 0; border-radius: 3px; background: transparent; color: #ffffff; cursor: pointer; }
.wppb-drop-indicator { position: absolute; background: #0ea5e9; border-radius: 999px; pointer-events: none; z-index: 30; }
.wppb-drop-indicator.is-vertical { left: 0; right: 0; height: 3px; }
.wppb-drop-indicator.is-vertical.is-before { top: -4px; }
.wppb-drop-indicator.is-vertical.is-after { bottom: -4px; }
.wppb-drop-indicator.is-horizontal { top: 0; bottom: 0; width: 3px; }
.wppb-drop-indicator.is-horizontal.is-before { left: -4px; }
.wppb-drop-indicator.is-horizontal.is-after { right: -4px; }
.wppb-canvas-viewport-chip { display: inline-flex; align-items: center; align-self: center; margin-top: auto; padding: 4px 10px; border-radius: 999px; border: 1px solid #e2e8f0; background: #ffffff; color: #475569; font-size: 12px; font-weight: 500; }
.wppb-canvas-viewport-chip::before { content: "Active @media: Desktop (>1024px)"; }
@media (max-width: 1024px) { .wppb-canvas-viewport-chip::before { content: "Active @media: Tablet (<=1024px)"; } }
@media (max-width: 767px) { .wppb-canvas-viewport-chip::before { content: "Active @media: Mobile (<=767px)"; } }
`;

function ensureStylesheetLink( doc: Document, id: string, href: string ): void {
	let link = doc.getElementById( id ) as HTMLLinkElement | null;
	if ( ! link ) {
		link = doc.createElement( 'link' );
		link.id = id;
		link.rel = 'stylesheet';
		doc.head.appendChild( link );
	}
	if ( link.href !== href ) {
		link.href = href;
	}
}

export interface IframeViewportProps {
	iframeRef: MutableRefObject< HTMLIFrameElement | null >;
	dropIntent: DropIntent | null;
	activeDragSource: 'palette' | 'canvas' | null;
}

/**
 * Isolated same-origin `<iframe>` canvas mounted via `ReactDOM.createPortal`.
 *
 * Hosts the root droppable zone, recursive flexbox `ContainerElement` tree,
 * parent-only drag shield (ADR-005), and live auto-fit scaling (ADR-009).
 * @param root0
 * @param root0.iframeRef
 * @param root0.dropIntent
 * @param root0.activeDragSource
 */
export function IframeViewport( {
	iframeRef,
	dropIntent,
	activeDragSource,
}: IframeViewportProps ): JSX.Element {
	const activeDevice = useEditorStore( ( s ) => s.activeDevice );
	const desktopScale = useEditorStore( ( s ) => s.desktopScale );
	const viewportScale = useEditorStore( ( s ) => s.viewportScale );
	const documentId = useEditorStore( ( s ) => s.document.documentId );
	const rootIds = useEditorStore( ( s ) => s.document.rootIds );
	const frontendBaseCssUrl = useEditorStore( ( s ) => s.frontendBaseCssUrl );
	const canvasDefaultsCssUrl = useEditorStore(
		( s ) => s.canvasDefaultsCssUrl
	);
	const setDesktopScale = useEditorStore( ( s ) => s.setDesktopScale );
	const setViewportScale = useEditorStore( ( s ) => s.setViewportScale );
	const setSelectedElementId = useEditorStore(
		( s ) => s.setSelectedElementId
	);
	const addRootContainer = useEditorStore( ( s ) => s.addRootContainer );

	const stageRef = useRef< HTMLDivElement | null >( null );
	const [ mountNode, setMountNode ] = useState< HTMLElement | null >( null );

	const { setNodeRef: setRootDropRef } = useDroppable( {
		id: ROOT_DROP_ID,
		data: { kind: 'root', depth: 0 },
	} );

	// Observe central stage width so Desktop/Tablet auto-fit scale updates on
	// resize and whenever Left/Right panels collapse or expand.
	useEffect( () => {
		const stageEl = stageRef.current;
		if ( ! stageEl ) {
			return;
		}

		const updateScale = () => {
			if ( stageEl.clientWidth <= 0 ) {
				return;
			}
			const availableWidth = Math.max(
				1,
				stageEl.clientWidth - STAGE_HORIZONTAL_PADDING
			);
			const nextDesktopScale = computeFitScale(
				availableWidth,
				DEVICE_WIDTHS.desktop
			);
			setDesktopScale( nextDesktopScale );
			setViewportScale(
				computeFitScale( availableWidth, DEVICE_WIDTHS[ activeDevice ] )
			);
		};

		updateScale();

		if ( typeof ResizeObserver === 'function' ) {
			const observer = new ResizeObserver( updateScale );
			observer.observe( stageEl );
			return () => observer.disconnect();
		}

		window.addEventListener( 'resize', updateScale );
		return () => window.removeEventListener( 'resize', updateScale );
	}, [ activeDevice, setDesktopScale, setViewportScale ] );

	// Bootstrap the same-origin about:blank iframe document and isolate styles.
	useEffect( () => {
		const iframe = iframeRef.current;
		const doc = iframe?.contentDocument;
		if ( ! doc ) {
			return;
		}

		if ( frontendBaseCssUrl ) {
			ensureStylesheetLink(
				doc,
				'wppb-frontend-base-css',
				frontendBaseCssUrl
			);
		}

		if ( canvasDefaultsCssUrl ) {
			ensureStylesheetLink(
				doc,
				'wppb-canvas-defaults-css',
				canvasDefaultsCssUrl
			);
			doc.getElementById( 'wppb-canvas-inline-fallback' )?.remove();
		} else {
			let styleEl = doc.getElementById(
				'wppb-canvas-inline-fallback'
			) as HTMLStyleElement | null;
			if ( ! styleEl ) {
				styleEl = doc.createElement( 'style' );
				styleEl.id = 'wppb-canvas-inline-fallback';
				styleEl.textContent = FALLBACK_CANVAS_CSS;
				doc.head.appendChild( styleEl );
			}
		}

		let root = doc.getElementById( 'wppb-canvas-root' );
		if ( ! root ) {
			root = doc.createElement( 'div' );
			root.id = 'wppb-canvas-root';
			doc.body.appendChild( root );
		}

		setMountNode( root );

		const handleIframeKeyDown = ( event: KeyboardEvent ) => {
			if ( event.key === 'Escape' ) {
				setSelectedElementId( null );
			}
		};

		doc.addEventListener( 'keydown', handleIframeKeyDown );
		return () => doc.removeEventListener( 'keydown', handleIframeKeyDown );
	}, [
		iframeRef,
		frontendBaseCssUrl,
		canvasDefaultsCssUrl,
		setSelectedElementId,
	] );

	const virtualWidth = DEVICE_WIDTHS[ activeDevice ];
	const scale = activeDevice === 'desktop' ? desktopScale : viewportScale;
	const visualWidth = Math.round( virtualWidth * scale );
	const visualHeight = Math.round( DEFAULT_CANVAS_HEIGHT * scale );

	const handleAddContainer = () => {
		addRootContainer();
	};

	const handleCanvasBackgroundClick = ( event: MouseEvent ) => {
		if ( event.target === event.currentTarget ) {
			setSelectedElementId( null );
		}
	};

	return (
		/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */
		<main
			ref={ stageRef }
			className="wppb-editor-stage"
			aria-label={ __( 'Page canvas stage', 'wp-page-builder' ) }
			data-testid="editor-canvas-stage"
			onClick={ handleCanvasBackgroundClick }
		>
			<div
				className="wppb-editor-viewport-frame"
				style={ {
					width: `${ visualWidth }px`,
					height: `${ visualHeight }px`,
				} }
			>
				<iframe
					ref={ iframeRef }
					className="wppb-editor-iframe"
					title={ __( 'Page Builder Canvas', 'wp-page-builder' ) }
					data-testid="editor-canvas-iframe"
					style={ {
						width: `${ virtualWidth }px`,
						height: `${ DEFAULT_CANVAS_HEIGHT }px`,
						transform: `scale(${ scale })`,
					} }
				/>
				{ activeDragSource === 'palette' ? (
					<div
						className="wppb-editor-drag-shield"
						data-testid="iframe-drag-shield"
					/>
				) : null }
			</div>

			{ mountNode
				? createPortal(
						/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */
						<div
							ref={ setRootDropRef }
							className={ `wppb-document wppb-doc-${ documentId } wppb-document-canvas` }
							data-testid="editor-canvas-document"
							onClick={ handleCanvasBackgroundClick }
						>
							{ rootIds.length === 0 ? (
								<section
									className="wppb-canvas-empty-state"
									data-testid="canvas-empty-state"
								>
									<h2 className="wppb-canvas-empty-title">
										{ __(
											'Start Building Your Page',
											'wp-page-builder'
										) }
									</h2>
									<p className="wppb-canvas-empty-description">
										{ __(
											'Add a container to start structuring sections, nesting layouts, and preparing slots for widgets.',
											'wp-page-builder'
										) }
									</p>
									<button
										type="button"
										className="wppb-canvas-empty-cta"
										data-testid="canvas-add-container"
										onClick={ handleAddContainer }
									>
										<Plus size={ 16 } aria-hidden="true" />
										<span>
											{ __(
												'Add Your First Container',
												'wp-page-builder'
											) }
										</span>
									</button>
								</section>
							) : (
								rootIds.map( ( rootId ) => (
									<ContainerElement
										key={ rootId }
										elementId={ rootId }
										depth={ 1 }
										dropIntent={ dropIntent }
									/>
								) )
							) }

							<div
								className="wppb-canvas-viewport-chip"
								data-testid="canvas-media-chip"
								aria-live="polite"
							/>
						</div>,
						mountNode
				  )
				: null }
		</main>
	);
}
