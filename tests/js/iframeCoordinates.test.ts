import {
	computeFitScale,
	getEffectiveIframeScale,
	iframeRectToParentRect,
	iframeToParentPoint,
	isPointInsideIframe,
	normalizeScale,
	parentToIframePoint,
	toClientRect,
	toDomRect,
	type IframeGeometry,
} from '../../src/canvas/iframeCoordinates';

describe( 'iframeCoordinates', () => {
	const scaledGeometry: IframeGeometry = {
		rect: { left: 280, top: 68, width: 640, height: 400 },
		scale: 0.5,
		borderLeft: 0,
		borderTop: 0,
	};

	it( 'normalizes invalid scales to 1', () => {
		expect( normalizeScale( 0 ) ).toBe( 1 );
		expect( normalizeScale( -0.5 ) ).toBe( 1 );
		expect( normalizeScale( Number.NaN ) ).toBe( 1 );
		expect( normalizeScale( Number.POSITIVE_INFINITY ) ).toBe( 1 );
		expect( normalizeScale( 0.56 ) ).toBe( 0.56 );
	} );

	it( 'computes Desktop auto-fit scale without upscaling above 1', () => {
		expect( computeFitScale( 1400, 1280 ) ).toBe( 1 );
		expect( computeFitScale( 1280, 1280 ) ).toBe( 1 );
		expect( computeFitScale( 720, 1280 ) ).toBeCloseTo( 0.5625, 4 );
		expect( computeFitScale( 100, 1280, 0.25 ) ).toBe( 0.25 );
		expect( computeFitScale( 0, 1280 ) ).toBe( 1 );
	} );

	it( 'derives effective scale from rendered width versus offsetWidth', () => {
		expect( getEffectiveIframeScale( 716.8, 1280 ) ).toBeCloseTo( 0.56, 4 );
		expect( getEffectiveIframeScale( 0, 1280 ) ).toBe( 1 );
		expect( getEffectiveIframeScale( 640, 0 ) ).toBe( 1 );
	} );

	it( 'round-trips points cleanly between iframe-local and parent viewport spaces', () => {
		const localPoint = { x: 240, y: 180 };
		const parentPoint = iframeToParentPoint( localPoint, scaledGeometry );

		expect( parentPoint ).toEqual( { x: 400, y: 158 } );
		expect( parentToIframePoint( parentPoint, scaledGeometry ) ).toEqual(
			localPoint
		);
	} );

	it( 'accounts for iframe borders when translating coordinates', () => {
		const bordered: IframeGeometry = {
			rect: { left: 100, top: 50, width: 644, height: 404 },
			scale: 0.5,
			borderLeft: 2,
			borderTop: 4,
			clientWidth: 1280,
			clientHeight: 800,
		};

		const parentPoint = iframeToParentPoint( { x: 100, y: 50 }, bordered );
		expect( parentPoint ).toEqual( { x: 151, y: 77 } );
		expect( parentToIframePoint( parentPoint, bordered ) ).toEqual( {
			x: 100,
			y: 50,
		} );
	} );

	it( 'projects iframe element rects accurately into parent viewport coordinates', () => {
		const localRect = { left: 60, top: -120, width: 1160, height: 220 };
		const projected = iframeRectToParentRect( localRect, scaledGeometry );

		// Negative top simulates an element partially scrolled above the iframe viewport.
		expect( projected ).toEqual( {
			left: 310,
			top: 8,
			width: 580,
			height: 110,
		} );
	} );

	it( 'hit-tests whether parent pointer lies inside iframe content bounds', () => {
		expect( isPointInsideIframe( { x: 280, y: 68 }, scaledGeometry ) ).toBe(
			true
		);
		expect(
			isPointInsideIframe( { x: 920, y: 468 }, scaledGeometry )
		).toBe( true );
		expect( isPointInsideIframe( { x: 279, y: 68 }, scaledGeometry ) ).toBe(
			false
		);
		expect(
			isPointInsideIframe( { x: 921, y: 200 }, scaledGeometry )
		).toBe( false );
	} );

	it( 'builds a plain enumerable ClientRect compatible with object spread in @dnd-kit/core', () => {
		const rect = toClientRect( {
			left: 10,
			top: 20,
			width: 100,
			height: 40,
		} );
		const spread = { ...rect };

		expect( spread ).toEqual( {
			left: 10,
			top: 20,
			right: 110,
			bottom: 60,
			width: 100,
			height: 40,
		} );
	} );

	it( 'builds a DOMRect-compatible object with right/bottom edges', () => {
		const domRect = toDomRect( {
			left: 10,
			top: 20,
			width: 100,
			height: 40,
		} );

		expect( domRect.left ).toBe( 10 );
		expect( domRect.top ).toBe( 20 );
		expect( domRect.right ).toBe( 110 );
		expect( domRect.bottom ).toBe( 60 );
		expect( domRect.width ).toBe( 100 );
		expect( domRect.height ).toBe( 40 );
	} );
} );
