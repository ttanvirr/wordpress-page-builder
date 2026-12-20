import {
	ROOT_DROP_ID,
	computeDropIntent,
	getParentAxis,
	isSameDropIntent,
	resolvePostRemovalIndex,
} from '../../src/canvas/dropIntent';
import {
	createContainerElement,
	insertElement,
} from '../../src/document/operations';
import {
	createStarterDocument,
	type WppbDocument,
} from '../../src/types/document';

function buildFixtureDoc(): WppbDocument {
	let doc = createStarterDocument( 1 );
	const r1 = insertElement(
		doc,
		createContainerElement( 'el_root0001' ),
		null
	);
	if ( ! r1.ok ) {
		throw new Error( r1.error.message );
	}
	doc = r1.document;

	const c1 = insertElement(
		doc,
		{
			...createContainerElement( 'el_child001' ),
			styles: {
				desktop: { display: 'flex', flexDirection: 'row' },
				tablet: {},
				mobile: {},
			},
		},
		'el_root0001'
	);
	if ( ! c1.ok ) {
		throw new Error( c1.error.message );
	}
	doc = c1.document;

	const gc1 = insertElement(
		doc,
		createContainerElement( 'el_grandch1' ),
		'el_child001'
	);
	if ( ! gc1.ok ) {
		throw new Error( gc1.error.message );
	}
	doc = gc1.document;

	const gc2 = insertElement(
		doc,
		createContainerElement( 'el_grandch2' ),
		'el_child001'
	);
	if ( ! gc2.ok ) {
		throw new Error( gc2.error.message );
	}
	return gc2.document;
}

describe( 'dropIntent', () => {
	it( 'resolves parent flow axis from desktop flexDirection', () => {
		const doc = buildFixtureDoc();
		expect( getParentAxis( doc, null ) ).toBe( 'vertical' );
		expect( getParentAxis( doc, 'el_root0001' ) ).toBe( 'vertical' );
		expect( getParentAxis( doc, 'el_child001' ) ).toBe( 'horizontal' );
	} );

	it( 'computes before/inside/after for vertical column containers', () => {
		const doc = buildFixtureDoc();
		const rect = { left: 100, top: 100, width: 400, height: 200 };

		expect(
			computeDropIntent( doc, null, 'el_root0001', rect, {
				x: 200,
				y: 110,
			} )
		).toEqual( {
			targetId: 'el_root0001',
			parentId: null,
			index: 0,
			placement: 'before',
			axis: 'vertical',
		} );

		expect(
			computeDropIntent( doc, null, 'el_root0001', rect, {
				x: 200,
				y: 200,
			} )
		).toEqual( {
			targetId: 'el_root0001',
			parentId: 'el_root0001',
			index: 1,
			placement: 'inside',
			axis: 'vertical',
		} );

		expect(
			computeDropIntent( doc, null, 'el_root0001', rect, {
				x: 200,
				y: 295,
			} )
		).toEqual( {
			targetId: 'el_root0001',
			parentId: null,
			index: 1,
			placement: 'after',
			axis: 'vertical',
		} );
	} );

	it( 'uses horizontal edges for children inside a row container', () => {
		const doc = buildFixtureDoc();
		const rect = { left: 100, top: 100, width: 200, height: 120 };

		expect(
			computeDropIntent( doc, 'el_grandch2', 'el_grandch1', rect, {
				x: 110,
				y: 160,
			} )
		).toEqual( {
			targetId: 'el_grandch1',
			parentId: 'el_child001',
			index: 0,
			placement: 'before',
			axis: 'horizontal',
		} );

		expect(
			computeDropIntent( doc, 'el_grandch2', 'el_grandch1', rect, {
				x: 295,
				y: 160,
			} )
		).toEqual( {
			targetId: 'el_grandch1',
			parentId: 'el_child001',
			index: 1,
			placement: 'after',
			axis: 'horizontal',
		} );
	} );

	it( 'returns null when hovering self or own descendant (cycle guard)', () => {
		const doc = buildFixtureDoc();
		const rect = { left: 0, top: 0, width: 300, height: 200 };

		expect(
			computeDropIntent( doc, 'el_root0001', 'el_root0001', rect, {
				x: 150,
				y: 100,
			} )
		).toBeNull();
		expect(
			computeDropIntent( doc, 'el_root0001', 'el_grandch1', rect, {
				x: 150,
				y: 100,
			} )
		).toBeNull();
	} );

	it( 'resolves root canvas drop positions from rootRects midpoints', () => {
		const doc = buildFixtureDoc();
		const rootRects = [
			{
				id: 'el_root0001',
				rect: { left: 20, top: 40, width: 600, height: 120 },
			},
		];

		expect(
			computeDropIntent(
				doc,
				null,
				ROOT_DROP_ID,
				null,
				{ x: 100, y: 60 },
				rootRects
			)
		).toMatchObject( {
			targetId: 'el_root0001',
			parentId: null,
			index: 0,
			placement: 'before',
		} );

		expect(
			computeDropIntent(
				doc,
				null,
				ROOT_DROP_ID,
				null,
				{ x: 100, y: 220 },
				rootRects
			)
		).toMatchObject( {
			targetId: 'el_root0001',
			parentId: null,
			index: 1,
			placement: 'after',
		} );
	} );

	it( 'adjusts pre-removal index for same-parent forward reorders', () => {
		const doc = buildFixtureDoc();
		// Moving first child (index 0) to slot after second child (slot 2) -> post-removal index 1.
		expect(
			resolvePostRemovalIndex( doc, 'el_grandch1', 'el_child001', 2 )
		).toBe( 1 );
		// Moving backward (index 1 -> slot 0) keeps index 0.
		expect(
			resolvePostRemovalIndex( doc, 'el_grandch2', 'el_child001', 0 )
		).toBe( 0 );
		// Reparenting into a different parent keeps slot unchanged.
		expect(
			resolvePostRemovalIndex( doc, 'el_grandch1', 'el_root0001', 2 )
		).toBe( 2 );
	} );

	it( 'compares drop intents accurately', () => {
		const a = {
			targetId: 'el_root0001',
			parentId: null,
			index: 0,
			placement: 'before' as const,
			axis: 'vertical' as const,
		};
		expect( isSameDropIntent( a, { ...a } ) ).toBe( true );
		expect( isSameDropIntent( a, { ...a, index: 1 } ) ).toBe( false );
		expect( isSameDropIntent( null, a ) ).toBe( false );
	} );
} );
