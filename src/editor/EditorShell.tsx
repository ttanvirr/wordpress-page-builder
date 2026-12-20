import {
	DndContext,
	DragOverlay,
	MeasuringStrategy,
	useDndContext,
	useSensor,
	useSensors,
	type DragEndEvent,
	type DragMoveEvent,
	type DragStartEvent,
} from '@dnd-kit/core';
import { __ } from '@wordpress/i18n';
import { X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { IframeViewport } from '../canvas/IframeViewport';
import {
	ROOT_DROP_ID,
	computeDropIntent,
	isSameDropIntent,
	resolvePostRemovalIndex,
	type DropIntent,
} from '../canvas/dropIntent';
import {
	ScaledIframePointerSensor,
	createIframeAwareMeasure,
	nestedPointerWithin,
	translatePointerEventToParent,
} from '../canvas/iframeDndBridge';
import type { Point, Rect } from '../canvas/iframeCoordinates';
import { createContainerElement } from '../document/operations';
import { useEditorStore } from '../store/useEditorStore';
import { LeftPanel } from './LeftPanel';
import { RightPanel } from './RightPanel';
import { TopToolbar } from './TopToolbar';

function IframeScrollSync( {
	iframeRef,
}: {
	iframeRef: React.RefObject< HTMLIFrameElement | null >;
} ): null {
	const { measureDroppableContainers } = useDndContext();
	const rootIds = useEditorStore( ( s ) => s.document.rootIds );
	const elements = useEditorStore( ( s ) => s.document.elements );

	useEffect( () => {
		const win = iframeRef.current?.contentWindow;
		if ( ! win ) {
			return;
		}

		const handleScroll = () => {
			const ids = [ ROOT_DROP_ID, ...Object.keys( elements ) ];
			measureDroppableContainers( ids );
		};

		win.addEventListener( 'scroll', handleScroll, { passive: true } );
		return () => win.removeEventListener( 'scroll', handleScroll );
	}, [ iframeRef, measureDroppableContainers, rootIds, elements ] );

	return null;
}

interface ActiveDragState {
	id: string;
	label: string;
	source: 'palette' | 'canvas';
}

/**
 * Full-viewport visual editor workbench composing the Top Toolbar, collapsible
 * Left/Right Panels, isolated scaled Iframe Canvas, cross-iframe DnD context
 * (`ADR-005`), and accessible status notice region.
 */
export function EditorShell(): JSX.Element {
	const notice = useEditorStore( ( s ) => s.notice );
	const clearNotice = useEditorStore( ( s ) => s.clearNotice );
	const setSelectedElementId = useEditorStore(
		( s ) => s.setSelectedElementId
	);
	const insertElement = useEditorStore( ( s ) => s.insertElement );
	const moveElement = useEditorStore( ( s ) => s.moveElement );

	const iframeRef = useRef< HTMLIFrameElement | null >( null );
	const pointerStartRef = useRef< Point | null >( null );
	const latestIntentRef = useRef< DropIntent | null >( null );

	const [ activeDrag, setActiveDrag ] = useState< ActiveDragState | null >(
		null
	);
	const [ dropIntent, setDropIntent ] = useState< DropIntent | null >( null );

	const getIframe = useCallback( () => iframeRef.current, [] );
	const iframeAwareMeasure = useMemo(
		() => createIframeAwareMeasure( getIframe ),
		[ getIframe ]
	);

	const measuring = useMemo(
		() => ( {
			droppable: {
				measure: iframeAwareMeasure,
				strategy: MeasuringStrategy.Always,
			},
			draggable: {
				measure: iframeAwareMeasure,
			},
		} ),
		[ iframeAwareMeasure ]
	);

	const sensors = useSensors(
		useSensor( ScaledIframePointerSensor, {
			getIframe,
			activationConstraint: { distance: 5 },
		} )
	);

	// Auto-dismiss non-error status notices after 4 seconds.
	useEffect( () => {
		if ( ! notice || notice.tone === 'error' ) {
			return;
		}
		const timer = window.setTimeout( clearNotice, 4000 );
		return () => window.clearTimeout( timer );
	}, [ notice, clearNotice ] );

	// Escape in parent shell clears current element selection.
	useEffect( () => {
		const handleKeyDown = ( event: KeyboardEvent ) => {
			if ( event.key === 'Escape' && ! activeDrag ) {
				setSelectedElementId( null );
			}
		};
		window.addEventListener( 'keydown', handleKeyDown );
		return () => window.removeEventListener( 'keydown', handleKeyDown );
	}, [ activeDrag, setSelectedElementId ] );

	const computeCurrentIntent = useCallback(
		(
			overId: string | null,
			overRect: Rect | null,
			delta: Point,
			source: 'palette' | 'canvas',
			activeId: string
		): DropIntent | null => {
			const doc = useEditorStore.getState().document;
			const start = pointerStartRef.current;
			const pointerPoint = start
				? { x: start.x + delta.x, y: start.y + delta.y }
				: null;

			const rootRects: Array< { id: string; rect: Rect } > = [];
			if (
				overId === ROOT_DROP_ID &&
				iframeRef.current?.contentDocument
			) {
				const iframeDoc = iframeRef.current.contentDocument;
				for ( const rootId of doc.rootIds ) {
					const el = iframeDoc.querySelector(
						`[data-element-id="${ rootId }"]`
					);
					if ( el ) {
						const r = iframeAwareMeasure( el );
						rootRects.push( {
							id: rootId,
							rect: {
								left: r.left,
								top: r.top,
								width: r.width,
								height: r.height,
							},
						} );
					}
				}
			}

			return computeDropIntent(
				doc,
				source === 'canvas' ? activeId : null,
				overId,
				overRect,
				pointerPoint,
				rootRects
			);
		},
		[ iframeAwareMeasure ]
	);

	const updateIntentIfChanged = useCallback( ( next: DropIntent | null ) => {
		if ( ! isSameDropIntent( latestIntentRef.current, next ) ) {
			latestIntentRef.current = next;
			setDropIntent( next );
		}
	}, [] );

	const handleDragStart = ( event: DragStartEvent ) => {
		const source =
			event.active.data.current?.source === 'canvas'
				? 'canvas'
				: 'palette';
		const label =
			typeof event.active.data.current?.label === 'string'
				? event.active.data.current.label
				: 'Container';

		if ( event.activatorEvent instanceof Event ) {
			const ptr = event.activatorEvent as PointerEvent;
			if ( typeof ptr.clientX === 'number' ) {
				pointerStartRef.current = translatePointerEventToParent(
					ptr,
					iframeRef.current
				);
			}
		}

		setActiveDrag( {
			id: String( event.active.id ),
			label,
			source,
		} );
	};

	const handleDragMove = ( event: DragMoveEvent ) => {
		if ( ! activeDrag ) {
			return;
		}
		const overId = event.over ? String( event.over.id ) : null;
		const overRect = event.over?.rect
			? {
					left: event.over.rect.left,
					top: event.over.rect.top,
					width: event.over.rect.width,
					height: event.over.rect.height,
			  }
			: null;

		updateIntentIfChanged(
			computeCurrentIntent(
				overId,
				overRect,
				event.delta,
				activeDrag.source,
				activeDrag.id
			)
		);
	};

	const resetDragState = () => {
		pointerStartRef.current = null;
		latestIntentRef.current = null;
		setActiveDrag( null );
		setDropIntent( null );
	};

	const handleDragEnd = ( event: DragEndEvent ) => {
		const currentDrag = activeDrag;
		const overId = event.over ? String( event.over.id ) : null;
		const overRect = event.over?.rect
			? {
					left: event.over.rect.left,
					top: event.over.rect.top,
					width: event.over.rect.width,
					height: event.over.rect.height,
			  }
			: null;

		const intent = currentDrag
			? computeCurrentIntent(
					overId,
					overRect,
					event.delta,
					currentDrag.source,
					currentDrag.id
			  ) ?? latestIntentRef.current
			: null;

		resetDragState();

		if ( ! currentDrag || ! intent ) {
			return;
		}

		if ( currentDrag.source === 'palette' ) {
			insertElement(
				createContainerElement(),
				intent.parentId,
				intent.index
			);
			return;
		}

		const doc = useEditorStore.getState().document;
		const targetIndex = resolvePostRemovalIndex(
			doc,
			currentDrag.id,
			intent.parentId,
			intent.index
		);
		moveElement( currentDrag.id, intent.parentId, targetIndex );
	};

	return (
		<DndContext
			sensors={ sensors }
			collisionDetection={ nestedPointerWithin }
			measuring={ measuring }
			onDragStart={ handleDragStart }
			onDragMove={ handleDragMove }
			onDragEnd={ handleDragEnd }
			onDragCancel={ resetDragState }
		>
			<IframeScrollSync iframeRef={ iframeRef } />

			<div className="wppb-editor-shell" data-testid="wppb-editor-shell">
				<TopToolbar />

				<div className="wppb-editor-body-grid">
					<LeftPanel />
					<IframeViewport
						iframeRef={ iframeRef }
						dropIntent={ dropIntent }
						activeDragSource={ activeDrag?.source ?? null }
					/>
					<RightPanel />
				</div>

				<div
					className="wppb-editor-toast-region"
					aria-live={
						notice?.tone === 'error' ? 'assertive' : 'polite'
					}
				>
					{ notice ? (
						<div
							className={ `wppb-editor-toast${
								notice.tone === 'error' ? ' is-error' : ''
							}${
								notice.tone === 'success' ? ' is-success' : ''
							}` }
							role={
								notice.tone === 'error' ? 'alert' : 'status'
							}
							data-testid="editor-notice-toast"
						>
							<span>{ notice.message }</span>
							<button
								type="button"
								className="wppb-editor-icon-btn"
								style={ { width: '22px', height: '22px' } }
								aria-label={ __(
									'Dismiss notification',
									'wp-page-builder'
								) }
								onClick={ clearNotice }
							>
								<X size={ 13 } aria-hidden="true" />
							</button>
						</div>
					) : null }
				</div>
			</div>

			<DragOverlay dropAnimation={ null }>
				{ activeDrag ? (
					<div className="wppb-editor-drag-overlay">
						{ activeDrag.label }
					</div>
				) : null }
			</DragOverlay>
		</DndContext>
	);
}
