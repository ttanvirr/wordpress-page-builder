import {
	createIframeAwareMeasure,
	isNodeInIframe,
	nestedPointerWithin,
	translatePointerEventToParent,
} from '../../src/canvas/iframeDndBridge';
import type {
	CollisionDescriptor,
	CollisionDetection,
	DroppableContainer,
} from '@dnd-kit/core';

function mockIframe(
	rect: { left: number; top: number; width: number; height: number },
	offsetWidth: number
): { iframe: HTMLIFrameElement; doc: Document } {
	const iframe = document.createElement( 'iframe' );
	document.body.appendChild( iframe );

	jest.spyOn( iframe, 'getBoundingClientRect' ).mockReturnValue( {
		...rect,
		right: rect.left + rect.width,
		bottom: rect.top + rect.height,
		x: rect.left,
		y: rect.top,
		toJSON: () => rect,
	} );
	Object.defineProperty( iframe, 'offsetWidth', {
		configurable: true,
		value: offsetWidth,
	} );

	return { iframe, doc: iframe.contentDocument! };
}

describe( 'iframeDndBridge', () => {
	afterEach( () => {
		document.body.innerHTML = '';
		jest.restoreAllMocks();
	} );

	it( 'identifies nodes belonging to a same-origin iframe document', () => {
		const { iframe, doc } = mockIframe(
			{ left: 260, top: 52, width: 640, height: 500 },
			1280
		);
		const parentNode = document.createElement( 'div' );
		const iframeNode = doc.createElement( 'div' );
		doc.body.appendChild( iframeNode );

		expect( isNodeInIframe( iframeNode, iframe ) ).toBe( true );
		expect( isNodeInIframe( doc, iframe ) ).toBe( true );
		expect( isNodeInIframe( parentNode, iframe ) ).toBe( false );
		expect( isNodeInIframe( null, iframe ) ).toBe( false );
	} );

	it( 'projects iframe element measurements into parent-viewport space while leaving parent elements untouched', () => {
		const { iframe, doc } = mockIframe(
			{ left: 260, top: 52, width: 640, height: 500 },
			1280
		);

		const iframeNode = doc.createElement( 'div' );
		doc.body.appendChild( iframeNode );
		jest.spyOn( iframeNode, 'getBoundingClientRect' ).mockReturnValue( {
			left: 40,
			top: 100,
			width: 400,
			height: 200,
			right: 440,
			bottom: 300,
			x: 40,
			y: 100,
			toJSON: () => ( {} ),
		} );

		const parentNode = document.createElement( 'div' );
		jest.spyOn( parentNode, 'getBoundingClientRect' ).mockReturnValue( {
			left: 16,
			top: 80,
			width: 220,
			height: 44,
			right: 236,
			bottom: 124,
			x: 16,
			y: 80,
			toJSON: () => ( {} ),
		} );

		const measure = createIframeAwareMeasure( () => iframe );
		expect( measure( iframeNode ) ).toMatchObject( {
			left: 280,
			top: 102,
			width: 200,
			height: 100,
		} );
		expect( measure( parentNode ) ).toMatchObject( {
			left: 16,
			top: 80,
			width: 220,
			height: 44,
		} );
	} );

	it( 'translates PointerEvent coordinates from iframe window into parent space', () => {
		const { iframe, doc } = mockIframe(
			{ left: 260, top: 52, width: 640, height: 500 },
			1280
		);

		const iframeNode = doc.createElement( 'div' );
		doc.body.appendChild( iframeNode );

		const iframeEvent = {
			clientX: 200,
			clientY: 160,
			target: iframeNode,
			view: iframe.contentWindow,
		} as unknown as PointerEvent;

		const parentEvent = {
			clientX: 310,
			clientY: 120,
			target: document.body,
			view: window,
		} as unknown as PointerEvent;

		expect( translatePointerEventToParent( iframeEvent, iframe ) ).toEqual(
			{
				x: 360,
				y: 132,
			}
		);
		expect( translatePointerEventToParent( parentEvent, iframe ) ).toEqual(
			{
				x: 310,
				y: 120,
			}
		);
	} );

	it( 'prefers the deepest and smallest nested droppable containing the pointer', () => {
		const makeContainer = ( id: string, depth: number ) =>
			( {
				id,
				data: { current: { depth } },
			} ) as unknown as DroppableContainer;

		const droppableRects: Parameters< CollisionDetection >[ 0 ][ 'droppableRects' ] =
			new Map( [
				[
					'zone-a',
					{
						left: 100,
						top: 100,
						right: 500,
						bottom: 400,
						width: 400,
						height: 300,
					},
				],
				[
					'zone-nested',
					{
						left: 140,
						top: 160,
						right: 460,
						bottom: 300,
						width: 320,
						height: 140,
					},
				],
			] );

		const collisions = nestedPointerWithin( {
			active: {
				id: 'drag-1',
				data: { current: {} },
				rect: { current: { initial: null, translated: null } },
			},
			collisionRect: {
				left: 200,
				top: 200,
				right: 220,
				bottom: 220,
				width: 20,
				height: 20,
			},
			droppableRects,
			droppableContainers: [
				makeContainer( 'zone-a', 0 ),
				makeContainer( 'zone-nested', 1 ),
			],
			pointerCoordinates: { x: 210, y: 210 },
		} );

		expect( collisions.length ).toBe( 2 );
		expect( ( collisions[ 0 ] as CollisionDescriptor ).id ).toBe(
			'zone-nested'
		);
	} );
} );
