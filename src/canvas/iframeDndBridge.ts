import {
	KeyboardCode,
	pointerWithin,
	type Activators,
	type ClientRect,
	type Collision,
	type CollisionDetection,
	type PointerActivationConstraint,
	type SensorInstance,
	type SensorProps,
} from '@dnd-kit/core';
import {
	getIframeGeometry,
	iframeRectToParentRect,
	iframeToParentPoint,
	toClientRect,
	type Point,
} from './iframeCoordinates';

export interface ScaledIframePointerSensorOptions {
	/** Getter returning the active canvas iframe element (or null when unmounted). */
	getIframe: () => HTMLIFrameElement | null;
	/** Optional pointer activation constraint (e.g., distance threshold before drag starts). */
	activationConstraint?: PointerActivationConstraint;
}

/**
 * Determine whether a DOM node belongs to the provided same-origin iframe document.
 *
 * @param node   Target node to inspect.
 * @param iframe Canvas iframe element.
 * @return True when the node lives inside the iframe's document.
 */
export function isNodeInIframe(
	node: EventTarget | null,
	iframe: HTMLIFrameElement | null
): boolean {
	if ( ! node || ! iframe?.contentDocument ) {
		return false;
	}

	if ( node === iframe.contentDocument ) {
		return true;
	}

	if ( 'ownerDocument' in node ) {
		return ( node as Node ).ownerDocument === iframe.contentDocument;
	}

	return false;
}

/**
 * Measure an element into parent-viewport coordinates regardless of whether it
 * lives in the parent document or inside the scaled same-origin canvas iframe.
 *
 * Compatible with `@dnd-kit/core`'s `measuring.droppable.measure` and
 * `measuring.draggable.measure` callbacks.
 *
 * @param getIframe Getter returning the active canvas iframe element.
 * @return Measurement function returning parent-viewport `ClientRect`.
 */
export function createIframeAwareMeasure(
	getIframe: () => HTMLIFrameElement | null
): ( element: Element ) => ClientRect {
	return ( element: Element ): ClientRect => {
		const rawRect = element.getBoundingClientRect();
		const iframe = getIframe();

		if ( iframe && isNodeInIframe( element, iframe ) ) {
			const geometry = getIframeGeometry( iframe );
			const projected = iframeRectToParentRect(
				{
					left: rawRect.left,
					top: rawRect.top,
					width: rawRect.width,
					height: rawRect.height,
				},
				geometry
			);
			return toClientRect( projected );
		}

		return toClientRect( {
			left: rawRect.left,
			top: rawRect.top,
			width: rawRect.width,
			height: rawRect.height,
		} );
	};
}

/**
 * Translate a PointerEvent's client coordinates into parent-viewport space.
 *
 * When the event originated inside the iframe's window, its coordinates are in
 * iframe-local (unscaled) CSS pixels and must be projected into parent space.
 *
 * @param event  Pointer event from either parent or iframe document.
 * @param iframe Active canvas iframe element (or null).
 * @return Pointer coordinates in parent-viewport CSS pixels.
 */
export function translatePointerEventToParent(
	event: PointerEvent,
	iframe: HTMLIFrameElement | null
): Point {
	const rawPoint: Point = { x: event.clientX, y: event.clientY };

	if (
		iframe?.contentWindow &&
		( event.view === iframe.contentWindow ||
			isNodeInIframe( event.target, iframe ) )
	) {
		return iframeToParentPoint( rawPoint, getIframeGeometry( iframe ) );
	}

	return rawPoint;
}

function getDistance( a: Point, b: Point ): number {
	return Math.hypot( b.x - a.x, b.y - a.y );
}

/**
 * Nested-aware `pointerWithin` collision detector.
 *
 * When multiple droppables contain the pointer (e.g., a nested container inside
 * a root container), selects the innermost match by preferring higher numeric
 * `data.depth` first, then smaller bounding-box area.
 *
 * @param args Collision detection arguments provided by `DndContext`.
 * @return Ordered list of matching collisions (empty when outside all droppables).
 */
export const nestedPointerWithin: CollisionDetection = ( args ) => {
	const hits = pointerWithin( args );
	if ( hits.length <= 1 ) {
		return hits;
	}

	const getDepth = ( collision: Collision ): number => {
		const container = args.droppableContainers.find(
			( c ) => c.id === collision.id
		);
		const depth = container?.data.current?.depth;
		return typeof depth === 'number' && Number.isFinite( depth )
			? depth
			: 0;
	};

	const getArea = ( collision: Collision ): number => {
		const rect = args.droppableRects.get( collision.id );
		if ( ! rect ) {
			return Number.POSITIVE_INFINITY;
		}
		return Math.max( 0, rect.width ) * Math.max( 0, rect.height );
	};

	return [ ...hits ].sort( ( a, b ) => {
		const depthDiff = getDepth( b ) - getDepth( a );
		if ( depthDiff !== 0 ) {
			return depthDiff;
		}
		return getArea( a ) - getArea( b );
	} );
};

/**
 * Custom `@dnd-kit/core` pointer sensor that normalizes coordinates from both
 * the parent window and a scaled same-origin canvas iframe into parent-viewport
 * CSS pixels.
 *
 * Attaches move/up/cancel listeners to both the originating document and the
 * parent document so dragging remains responsive across document boundaries.
 */
export class ScaledIframePointerSensor implements SensorInstance {
	/**
	 * Disable `@dnd-kit`'s default auto-scroll; iframe scrolling will be managed
	 * explicitly once the layout engine is integrated.
	 */
	public autoScrollEnabled = false;

	private readonly props: SensorProps< ScaledIframePointerSensorOptions >;
	private readonly initialCoordinates: Point;
	private readonly originDocument: Document;
	private readonly parentDocument: Document;
	private readonly listenedDocuments: Document[];
	private readonly listenedWindows: Window[];
	private activated = false;
	private detached = false;
	private clickSuppressTimer: ReturnType< typeof setTimeout > | null = null;

	public static activators: Activators< ScaledIframePointerSensorOptions > = [
		{
			eventName: 'onPointerDown',
			handler: ( { nativeEvent }: { nativeEvent: PointerEvent } ) => {
				if ( ! nativeEvent.isPrimary || nativeEvent.button !== 0 ) {
					return false;
				}
				return true;
			},
		},
	];

	public constructor(
		props: SensorProps< ScaledIframePointerSensorOptions >
	) {
		this.props = props;
		const pointerEvent = props.event as PointerEvent;
		const iframe = props.options.getIframe();

		this.initialCoordinates = translatePointerEventToParent(
			pointerEvent,
			iframe
		);
		this.originDocument =
			( pointerEvent.target as Node | null )?.ownerDocument ?? document;
		this.parentDocument = document;

		this.listenedDocuments =
			this.originDocument === this.parentDocument
				? [ this.parentDocument ]
				: [ this.originDocument, this.parentDocument ];

		const originWindow = this.originDocument.defaultView;
		const parentWindow = this.parentDocument.defaultView;
		this.listenedWindows = [];
		if ( originWindow ) {
			this.listenedWindows.push( originWindow );
		}
		if ( parentWindow && parentWindow !== originWindow ) {
			this.listenedWindows.push( parentWindow );
		}

		this.attach();
	}

	private attach(): void {
		for ( const doc of this.listenedDocuments ) {
			doc.addEventListener( 'pointermove', this.handleMove, {
				passive: false,
			} );
			doc.addEventListener( 'pointerup', this.handleEnd );
			doc.addEventListener( 'pointercancel', this.handleCancel );
			doc.addEventListener( 'keydown', this.handleKeydown );
		}

		for ( const win of this.listenedWindows ) {
			win.addEventListener( 'resize', this.handleCancel );
		}

		if ( this.hasDistanceConstraint() ) {
			const constraint = this.props.options.activationConstraint;
			if ( constraint ) {
				this.props.onPending(
					this.props.active,
					constraint,
					this.initialCoordinates,
					{ x: 0, y: 0 }
				);
			}
			return;
		}

		this.startDrag();
	}

	private detach(): void {
		if ( this.detached ) {
			return;
		}
		this.detached = true;

		for ( const doc of this.listenedDocuments ) {
			doc.removeEventListener( 'pointermove', this.handleMove );
			doc.removeEventListener( 'pointerup', this.handleEnd );
			doc.removeEventListener( 'pointercancel', this.handleCancel );
			doc.removeEventListener( 'keydown', this.handleKeydown );
			doc.removeEventListener(
				'selectionchange',
				this.removeTextSelection
			);
		}

		for ( const win of this.listenedWindows ) {
			win.removeEventListener( 'resize', this.handleCancel );
		}

		// Keep the click suppressor briefly so releasing a drag never fires a synthetic click.
		if ( this.activated ) {
			this.clickSuppressTimer = setTimeout( () => {
				for ( const doc of this.listenedDocuments ) {
					doc.removeEventListener(
						'click',
						this.suppressClick,
						true
					);
				}
				this.clickSuppressTimer = null;
			}, 50 );
		}
	}

	private suppressClick = ( event: MouseEvent ): void => {
		event.preventDefault();
		event.stopPropagation();
	};

	private hasDistanceConstraint(): boolean {
		const constraint = this.props.options.activationConstraint;
		return Boolean( constraint && 'distance' in constraint );
	}

	private startDrag(): void {
		this.activated = true;
		if ( this.clickSuppressTimer !== null ) {
			clearTimeout( this.clickSuppressTimer );
			this.clickSuppressTimer = null;
		}
		this.removeTextSelection();
		for ( const doc of this.listenedDocuments ) {
			doc.addEventListener( 'click', this.suppressClick, true );
			doc.addEventListener( 'selectionchange', this.removeTextSelection );
		}
		this.props.onStart( this.initialCoordinates );
	}

	private removeTextSelection = (): void => {
		for ( const win of this.listenedWindows ) {
			win.getSelection()?.removeAllRanges();
		}
	};

	private handleMove = ( event: PointerEvent ): void => {
		if ( this.detached ) {
			return;
		}

		const coordinates = translatePointerEventToParent(
			event,
			this.props.options.getIframe()
		);

		if ( ! this.activated ) {
			const constraint = this.props.options.activationConstraint;
			if ( constraint && 'distance' in constraint ) {
				const required =
					typeof constraint.distance === 'number'
						? constraint.distance
						: 0;
				const distance = getDistance(
					this.initialCoordinates,
					coordinates
				);

				if ( distance < required ) {
					this.props.onPending(
						this.props.active,
						constraint,
						this.initialCoordinates,
						{
							x: coordinates.x - this.initialCoordinates.x,
							y: coordinates.y - this.initialCoordinates.y,
						}
					);
					return;
				}

				this.startDrag();
			}
		}

		if ( event.cancelable ) {
			event.preventDefault();
		}

		this.props.onMove( coordinates );
	};

	private handleEnd = (): void => {
		if ( this.detached ) {
			return;
		}
		this.detach();
		this.props.onEnd();
	};

	private handleCancel = (): void => {
		if ( this.detached ) {
			return;
		}
		this.detach();
		this.props.onCancel();
	};

	private handleKeydown = ( event: KeyboardEvent ): void => {
		if ( event.code === KeyboardCode.Esc ) {
			event.preventDefault();
			this.handleCancel();
		}
	};
}
