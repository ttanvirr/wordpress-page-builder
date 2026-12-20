import { useEditorStore } from '../../src/store/useEditorStore';
import { WPPB_SCHEMA_VERSION } from '../../src/types/document';

describe( 'useEditorStore', () => {
	afterEach( () => {
		useEditorStore.getState().resetStore();
	} );

	it( 'hydrates starter document and metadata from bootstrap config', () => {
		useEditorStore.getState().hydrateFromConfig( {
			postId: 42,
			postTitle: '  Services  ',
			postStatus: 'draft',
			canPublish: true,
			backUrl: 'https://example.local/wp-admin/post.php?post=42',
			previewUrl: 'https://example.local/?page_id=42&preview=true',
			frontendBaseCssUrl:
				'https://example.local/assets/frontend-base.css',
			canvasDefaultsCssUrl:
				'https://example.local/assets/canvas-defaults.css',
		} );

		const state = useEditorStore.getState();
		expect( state.document.schemaVersion ).toBe( WPPB_SCHEMA_VERSION );
		expect( state.document.documentId ).toBe( 42 );
		expect( state.document.rootIds ).toEqual( [] );
		expect( state.postTitle ).toBe( 'Services' );
		expect( state.postStatus ).toBe( 'draft' );
		expect( state.canPublish ).toBe( true );
		expect( state.frontendBaseCssUrl ).toBe(
			'https://example.local/assets/frontend-base.css'
		);
		expect( state.canvasDefaultsCssUrl ).toBe(
			'https://example.local/assets/canvas-defaults.css'
		);
	} );

	it( 'toggles panels and switches active device mode', () => {
		const store = useEditorStore.getState();
		expect( store.isLeftPanelOpen ).toBe( true );
		expect( store.isRightPanelOpen ).toBe( true );

		store.toggleLeftPanel();
		store.toggleRightPanel();
		store.setActiveDevice( 'tablet' );

		const next = useEditorStore.getState();
		expect( next.isLeftPanelOpen ).toBe( false );
		expect( next.isRightPanelOpen ).toBe( false );
		expect( next.activeDevice ).toBe( 'tablet' );
	} );

	it( 'clamps desktop auto-fit scale safely between 0.25 and 1', () => {
		const store = useEditorStore.getState();

		store.setDesktopScale( 0.1 );
		expect( useEditorStore.getState().desktopScale ).toBe( 0.25 );

		store.setDesktopScale( 2 );
		expect( useEditorStore.getState().desktopScale ).toBe( 1 );

		store.setDesktopScale( Number.NaN );
		expect( useEditorStore.getState().desktopScale ).toBe( 1 );

		store.setDesktopScale( 0.625 );
		expect( useEditorStore.getState().desktopScale ).toBe( 0.625 );
	} );

	it( 'tracks notices and resets cleanly', () => {
		useEditorStore.getState().showNotice( 'Saved!', 'success' );
		expect( useEditorStore.getState().notice ).toEqual( {
			message: 'Saved!',
			tone: 'success',
		} );

		useEditorStore.getState().clearNotice();
		expect( useEditorStore.getState().notice ).toBeNull();
	} );

	it( 'adds, duplicates, moves, selects parent, and removes containers cleanly', () => {
		const rootRes = useEditorStore.getState().addRootContainer();
		expect( rootRes.ok ).toBe( true );
		if ( ! rootRes.ok ) {
			return;
		}
		const rootId = rootRes.affectedId;
		expect( useEditorStore.getState().selectedElementId ).toBe( rootId );
		expect( useEditorStore.getState().isDirty ).toBe( true );

		const childRes = useEditorStore.getState().insertElement(
			{
				id: 'el_child001',
				type: 'container',
				parentId: null,
				children: [],
				content: { htmlTag: 'div' },
				styles: { desktop: {}, tablet: {}, mobile: {} },
			},
			rootId
		);
		expect( childRes.ok ).toBe( true );
		expect( useEditorStore.getState().selectedElementId ).toBe(
			'el_child001'
		);

		useEditorStore.getState().selectParent();
		expect( useEditorStore.getState().selectedElementId ).toBe( rootId );

		const dupRes = useEditorStore.getState().duplicateElement( rootId );
		expect( dupRes.ok ).toBe( true );
		expect( useEditorStore.getState().document.rootIds.length ).toBe( 2 );

		// Cycle move surfaces error notice without mutating tree.
		const badMove = useEditorStore
			.getState()
			.moveElement( rootId, 'el_child001' );
		expect( badMove.ok ).toBe( false );
		expect( useEditorStore.getState().notice?.tone ).toBe( 'error' );

		// Removing parent while descendant is selected falls back to null (parent of root).
		useEditorStore.getState().setSelectedElementId( 'el_child001' );
		const rmRes = useEditorStore.getState().removeElement( rootId );
		expect( rmRes.ok ).toBe( true );
		expect( useEditorStore.getState().selectedElementId ).toBeNull();
		expect( useEditorStore.getState().document.rootIds.length ).toBe( 1 );
		expect(
			useEditorStore.getState().document.elements.el_child001
		).toBeUndefined();
	} );
} );
