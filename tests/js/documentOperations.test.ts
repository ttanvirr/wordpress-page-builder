import {
	MAX_NESTING_DEPTH,
	createContainerElement,
	duplicateElement,
	getDescendantIds,
	getElementDepth,
	getSubtreeMaxHeight,
	insertElement,
	isDescendant,
	moveElement,
	removeElement,
	validateDocumentInvariants,
} from '../../src/document/operations';
import {
	createStarterDocument,
	type WppbDocument,
} from '../../src/types/document';
import {
	ELEMENT_ID_REGEX,
	generateElementId,
	isValidElementId,
} from '../../src/utils/id';

function mustInsert(
	doc: WppbDocument,
	id: string,
	parentId: string | null = null,
	index?: number,
	type = 'container'
): WppbDocument {
	const base = createContainerElement( id, { label: `Node ${ id }` } );
	const node = { ...base, type };
	const res = insertElement( doc, node, parentId, index );
	if ( ! res.ok ) {
		throw new Error( `Expected insert to succeed: ${ res.error.message }` );
	}
	return res.document;
}

describe( 'id utils', () => {
	it( 'generates unique schema-compliant element IDs avoiding collisions', () => {
		const existing = new Set< string >();
		for ( let i = 0; i < 50; i++ ) {
			const id = generateElementId( existing );
			expect( id ).toMatch( ELEMENT_ID_REGEX );
			expect( isValidElementId( id ) ).toBe( true );
			expect( existing.has( id ) ).toBe( false );
			existing.add( id );
		}

		expect( isValidElementId( 'bad-id' ) ).toBe( false );
		expect( isValidElementId( 'el_short' ) ).toBe( false );
		expect( isValidElementId( 'el_UPPER1234' ) ).toBe( false );
		expect( isValidElementId( 'el_valid1234' ) ).toBe( true );
	} );
} );

describe( 'document operations', () => {
	it( 'inserts root and nested containers up to depth 10 and blocks depth 11 without mutating input', () => {
		let doc = createStarterDocument( 42 );
		let parentId: string | null = null;

		for ( let level = 1; level <= MAX_NESTING_DEPTH; level++ ) {
			const id = `el_level${ String( level ).padStart( 4, '0' ) }`;
			const beforeSnapshot = JSON.stringify( doc );
			const res = insertElement(
				doc,
				createContainerElement( id ),
				parentId
			);

			expect( res.ok ).toBe( true );
			expect( JSON.stringify( doc ) ).toBe( beforeSnapshot );
			if ( ! res.ok ) {
				return;
			}
			doc = res.document;
			expect( getElementDepth( doc, id ) ).toBe( level );
			parentId = id;
		}

		expect( validateDocumentInvariants( doc ) ).toEqual( [] );

		// Attempting to insert an 11th level must fail cleanly.
		const overflow = insertElement(
			doc,
			createContainerElement( 'el_overflow1' ),
			parentId
		);
		expect( overflow.ok ).toBe( false );
		if ( ! overflow.ok ) {
			expect( overflow.error.code ).toBe( 'max_depth_exceeded' );
		}
		expect( doc.elements.el_overflow1 ).toBeUndefined();
	} );

	it( 'rejects invalid IDs, duplicate IDs, and missing parents on insert', () => {
		const doc = mustInsert( createStarterDocument( 1 ), 'el_root0001' );

		const badId = insertElement(
			doc,
			createContainerElement( 'not-valid' )
		);
		expect( badId.ok ).toBe( false );
		if ( ! badId.ok ) {
			expect( badId.error.code ).toBe( 'invalid_element_id' );
		}

		const dupId = insertElement(
			doc,
			createContainerElement( 'el_root0001' )
		);
		expect( dupId.ok ).toBe( false );
		if ( ! dupId.ok ) {
			expect( dupId.error.code ).toBe( 'duplicate_element_id' );
		}

		const missingParent = insertElement(
			doc,
			createContainerElement( 'el_child001' ),
			'el_missing1'
		);
		expect( missingParent.ok ).toBe( false );
		if ( ! missingParent.ok ) {
			expect( missingParent.error.code ).toBe( 'parent_not_found' );
		}
	} );

	it( 'prevents cycles when moving an element into itself or a descendant', () => {
		let doc = createStarterDocument( 1 );
		doc = mustInsert( doc, 'el_parent01' );
		doc = mustInsert( doc, 'el_child001', 'el_parent01' );
		doc = mustInsert( doc, 'el_grandch1', 'el_child001' );

		expect( isDescendant( doc, 'el_parent01', 'el_grandch1' ) ).toBe(
			true
		);
		expect( isDescendant( doc, 'el_parent01', 'el_parent01' ) ).toBe(
			false
		);

		const selfMove = moveElement( doc, 'el_parent01', 'el_parent01' );
		expect( selfMove.ok ).toBe( false );
		if ( ! selfMove.ok ) {
			expect( selfMove.error.code ).toBe( 'cycle_detected' );
		}

		const descendantMove = moveElement( doc, 'el_parent01', 'el_grandch1' );
		expect( descendantMove.ok ).toBe( false );
		if ( ! descendantMove.ok ) {
			expect( descendantMove.error.code ).toBe( 'cycle_detected' );
		}
	} );

	it( 'blocks moving a multi-level subtree if any descendant would exceed depth 10', () => {
		let doc = createStarterDocument( 1 );
		let parentId: string | null = null;
		for ( let level = 1; level <= 9; level++ ) {
			const id = `el_chain${ String( level ).padStart( 4, '0' ) }`;
			doc = mustInsert( doc, id, parentId );
			parentId = id;
		}

		// Subtree with height 1 (subroot + subchild).
		doc = mustInsert( doc, 'el_subroot1', null );
		doc = mustInsert( doc, 'el_subchld1', 'el_subroot1' );
		expect( getSubtreeMaxHeight( doc, 'el_subroot1' ) ).toBe( 1 );

		// Moving height-1 subtree under depth 9 pushes child to depth 11 -> blocked.
		const tooDeep = moveElement( doc, 'el_subroot1', 'el_chain0009' );
		expect( tooDeep.ok ).toBe( false );
		if ( ! tooDeep.ok ) {
			expect( tooDeep.error.code ).toBe( 'max_depth_exceeded' );
		}

		// Moving height-1 subtree under depth 8 puts child at depth 10 -> allowed.
		const allowed = moveElement( doc, 'el_subroot1', 'el_chain0008' );
		expect( allowed.ok ).toBe( true );
		if ( allowed.ok ) {
			expect( getElementDepth( allowed.document, 'el_subchld1' ) ).toBe(
				10
			);
			expect( validateDocumentInvariants( allowed.document ) ).toEqual(
				[]
			);
		}
	} );

	it( 'reorders siblings at start, middle, and end and reparents cleanly', () => {
		let doc = createStarterDocument( 1 );
		doc = mustInsert( doc, 'el_root0001' );
		doc = mustInsert( doc, 'el_root0002' );
		doc = mustInsert( doc, 'el_sib00001', 'el_root0001' );
		doc = mustInsert( doc, 'el_sib00002', 'el_root0001' );
		doc = mustInsert( doc, 'el_sib00003', 'el_root0001' );
		doc = mustInsert( doc, 'el_sib00004', 'el_root0001' );

		// Move index 0 to post-removal index 2.
		const toMiddle = moveElement( doc, 'el_sib00001', 'el_root0001', 2 );
		expect( toMiddle.ok ).toBe( true );
		if ( ! toMiddle.ok ) {
			return;
		}
		expect( toMiddle.document.elements.el_root0001?.children ).toEqual( [
			'el_sib00002',
			'el_sib00003',
			'el_sib00001',
			'el_sib00004',
		] );

		// Move last item to index 0.
		const toStart = moveElement(
			toMiddle.document,
			'el_sib00004',
			'el_root0001',
			0
		);
		expect( toStart.ok ).toBe( true );
		if ( ! toStart.ok ) {
			return;
		}
		expect( toStart.document.elements.el_root0001?.children ).toEqual( [
			'el_sib00004',
			'el_sib00002',
			'el_sib00003',
			'el_sib00001',
		] );

		// Reparent to second root container and clamp huge index to end.
		const reparented = moveElement(
			toStart.document,
			'el_sib00002',
			'el_root0002',
			99
		);
		expect( reparented.ok ).toBe( true );
		if ( ! reparented.ok ) {
			return;
		}
		expect( reparented.document.elements.el_root0001?.children ).toEqual( [
			'el_sib00004',
			'el_sib00003',
			'el_sib00001',
		] );
		expect( reparented.document.elements.el_root0002?.children ).toEqual( [
			'el_sib00002',
		] );
		expect( reparented.document.elements.el_sib00002?.parentId ).toBe(
			'el_root0002'
		);
		expect( validateDocumentInvariants( reparented.document ) ).toEqual(
			[]
		);
	} );

	it( 'deep-duplicates a nested container with fresh unique IDs and zero shared references', () => {
		let doc = createStarterDocument( 1 );
		doc = mustInsert( doc, 'el_hero0001' );
		doc = mustInsert( doc, 'el_inner001', 'el_hero0001' );
		doc = mustInsert(
			doc,
			'el_leaf0001',
			'el_inner001',
			undefined,
			'heading'
		);

		let seq = 0;
		const res = duplicateElement( doc, 'el_hero0001', () => {
			seq += 1;
			return `el_cloned0${ seq }`;
		} );

		expect( res.ok ).toBe( true );
		if ( ! res.ok ) {
			return;
		}

		const next = res.document;
		expect( next.rootIds ).toEqual( [ 'el_hero0001', 'el_cloned01' ] );
		expect( next.elements.el_cloned01?.parentId ).toBeNull();
		expect( next.elements.el_cloned01?.children ).toEqual( [
			'el_cloned02',
		] );
		expect( next.elements.el_cloned02?.parentId ).toBe( 'el_cloned01' );
		expect( next.elements.el_cloned02?.children ).toEqual( [
			'el_cloned03',
		] );
		expect( next.elements.el_cloned03?.parentId ).toBe( 'el_cloned02' );
		expect( next.elements.el_cloned03?.type ).toBe( 'heading' );

		// Ensure styles/content objects are distinct copies.
		expect( next.elements.el_cloned01?.styles ).not.toBe(
			next.elements.el_hero0001?.styles
		);
		expect( next.elements.el_cloned01?.content ).not.toBe(
			next.elements.el_hero0001?.content
		);
		expect( validateDocumentInvariants( next ) ).toEqual( [] );
	} );

	it( 'recursively deletes a container and all descendants leaving zero orphans', () => {
		let doc = createStarterDocument( 1 );
		doc = mustInsert( doc, 'el_keep0001' );
		doc = mustInsert( doc, 'el_drop0001' );
		doc = mustInsert( doc, 'el_drop0002', 'el_drop0001' );
		doc = mustInsert( doc, 'el_drop0003', 'el_drop0002' );

		expect( getDescendantIds( doc, 'el_drop0001' ) ).toEqual( [
			'el_drop0002',
			'el_drop0003',
		] );

		const res = removeElement( doc, 'el_drop0001' );
		expect( res.ok ).toBe( true );
		if ( ! res.ok ) {
			return;
		}

		expect( res.document.rootIds ).toEqual( [ 'el_keep0001' ] );
		expect( Object.keys( res.document.elements ) ).toEqual( [
			'el_keep0001',
		] );
		expect( validateDocumentInvariants( res.document ) ).toEqual( [] );
	} );

	it( 'detects invalid IDs, orphans, parent mismatches, duplicate refs, and cycles', () => {
		const broken: WppbDocument = {
			schemaVersion: '1.0.0',
			documentId: 9,
			settings: { pageLayout: 'default' },
			rootIds: [ 'el_parent01', 'el_parent01' ],
			elements: {
				el_parent01: {
					...createContainerElement( 'el_parent01' ),
					parentId: null,
					children: [ 'el_child001', 'el_missing1' ],
				},
				el_child001: {
					...createContainerElement( 'el_child001' ),
					parentId: null,
					children: [ 'el_parent01' ],
				},
				bad_orphan: {
					...createContainerElement( 'bad_orphan' ),
					parentId: null,
					children: [],
				},
			},
		};

		const codes = new Set(
			validateDocumentInvariants( broken ).map( ( i ) => i.code )
		);
		expect( codes.has( 'invalid_element_id' ) ).toBe( true );
		expect( codes.has( 'duplicate_child_ref' ) ).toBe( true );
		expect( codes.has( 'missing_element' ) ).toBe( true );
		expect( codes.has( 'parent_mismatch' ) ).toBe( true );
		expect( codes.has( 'cycle_detected' ) ).toBe( true );
		expect( codes.has( 'orphan_element' ) ).toBe( true );
	} );
} );
