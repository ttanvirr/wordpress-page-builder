import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react';
import { EditorShell } from '../../src/editor/EditorShell';
import { useEditorStore } from '../../src/store/useEditorStore';

describe( 'EditorShell', () => {
	afterEach( () => {
		cleanup();
		act( () => {
			useEditorStore.getState().resetStore();
		} );
	} );

	it( 'renders toolbar, panels, Page Settings empty state, and portal canvas empty state', () => {
		useEditorStore.getState().hydrateFromConfig( {
			postId: 55,
			postTitle: 'Contact Us',
			postStatus: 'draft',
			canPublish: true,
			backUrl:
				'https://example.local/wp-admin/post.php?post=55&action=edit',
			previewUrl: 'https://example.local/?page_id=55&preview=true',
		} );

		render( <EditorShell /> );

		expect( screen.getByTestId( 'wppb-editor-shell' ) ).toBeInTheDocument();
		expect(
			screen.getByRole( 'heading', { name: 'Contact Us' } )
		).toBeInTheDocument();
		expect( screen.getByTestId( 'editor-left-panel' ) ).toBeInTheDocument();
		expect(
			screen.getByTestId( 'editor-right-panel' )
		).toBeInTheDocument();
		expect(
			screen.getByRole( 'heading', { name: 'Page Settings' } )
		).toBeInTheDocument();

		const iframe = screen.getByTestId(
			'editor-canvas-iframe'
		) as HTMLIFrameElement;
		expect( iframe.style.width ).toBe( '1280px' );

		const canvas = within( iframe.contentDocument!.body );
		expect(
			canvas.getByTestId( 'canvas-empty-state' )
		).toBeInTheDocument();
		expect(
			canvas.getByRole( 'button', { name: 'Add Your First Container' } )
		).toBeInTheDocument();

		// Draft post with publish permission shows both Save Draft and Publish.
		expect( screen.getByTestId( 'action-save-draft' ) ).toBeInTheDocument();
		expect( screen.getByTestId( 'action-publish' ) ).toBeInTheDocument();
		expect(
			screen.queryByTestId( 'action-update' )
		).not.toBeInTheDocument();
	} );

	it( 'shows Update for published posts and hides Publish when user lacks publish permission', () => {
		useEditorStore.getState().hydrateFromConfig( {
			postId: 61,
			postTitle: 'Published Page',
			postStatus: 'publish',
			canPublish: true,
		} );

		const { rerender } = render( <EditorShell /> );
		expect( screen.getByTestId( 'action-update' ) ).toBeInTheDocument();
		expect(
			screen.queryByTestId( 'action-save-draft' )
		).not.toBeInTheDocument();

		act( () => {
			useEditorStore.getState().hydrateFromConfig( {
				postId: 62,
				postTitle: 'Contributor Draft',
				postStatus: 'draft',
				canPublish: false,
			} );
		} );
		rerender( <EditorShell /> );
		expect( screen.getByTestId( 'action-save-draft' ) ).toBeInTheDocument();
		expect(
			screen.queryByTestId( 'action-publish' )
		).not.toBeInTheDocument();
	} );

	it( 'toggles left and right panels cleanly', () => {
		render( <EditorShell /> );

		const leftToggle = screen.getByTestId( 'toggle-left-panel' );
		const rightToggle = screen.getByTestId( 'toggle-right-panel' );

		fireEvent.click( leftToggle );
		expect( leftToggle ).toHaveAttribute( 'aria-expanded', 'false' );
		expect(
			screen.queryByTestId( 'editor-left-panel' )
		).not.toBeInTheDocument();

		fireEvent.click( rightToggle );
		expect( rightToggle ).toHaveAttribute( 'aria-expanded', 'false' );
		expect(
			screen.queryByTestId( 'editor-right-panel' )
		).not.toBeInTheDocument();

		fireEvent.click( leftToggle );
		expect( screen.getByTestId( 'editor-left-panel' ) ).toBeInTheDocument();
	} );

	it( 'switches Desktop, Tablet, and Mobile viewports and updates scale readout', () => {
		useEditorStore.getState().setDesktopScale( 0.56 );
		render( <EditorShell /> );

		const iframe = screen.getByTestId(
			'editor-canvas-iframe'
		) as HTMLIFrameElement;
		expect(
			screen.getByTestId( 'viewport-scale-readout' )
		).toHaveTextContent( '1280px · 56%' );

		fireEvent.click( screen.getByTestId( 'viewport-tablet' ) );
		expect( iframe.style.width ).toBe( '768px' );
		expect(
			screen.getByTestId( 'viewport-scale-readout' )
		).toHaveTextContent( '768px · 100%' );

		fireEvent.click( screen.getByTestId( 'viewport-mobile' ) );
		expect( iframe.style.width ).toBe( '375px' );
		expect(
			screen.getByTestId( 'viewport-scale-readout' )
		).toHaveTextContent( '375px · 100%' );
	} );

	it( 'filters left panel catalog items and emits honest placeholder notices', () => {
		render( <EditorShell /> );

		const search = screen.getByLabelText( 'Search elements' );
		fireEvent.change( search, { target: { value: 'vid' } } );
		expect( screen.getByTestId( 'catalog-video' ) ).toBeInTheDocument();
		expect(
			screen.queryByTestId( 'catalog-heading' )
		).not.toBeInTheDocument();

		fireEvent.click( screen.getByTestId( 'action-save-draft' ) );
		expect( screen.getByTestId( 'editor-notice-toast' ) ).toHaveTextContent(
			'Phase 06 (Persistence)'
		);
	} );

	it( 'injects frontend-base and canvas-defaults stylesheet links into the iframe when configured', () => {
		useEditorStore.getState().hydrateFromConfig( {
			postId: 88,
			frontendBaseCssUrl:
				'https://example.local/wp-content/plugins/wp-page-builder/assets/css/frontend-base.css?ver=0.1.0',
			canvasDefaultsCssUrl:
				'https://example.local/wp-content/plugins/wp-page-builder/assets/css/canvas-defaults.css?ver=0.1.0',
		} );

		render( <EditorShell /> );

		const iframe = screen.getByTestId(
			'editor-canvas-iframe'
		) as HTMLIFrameElement;
		const iframeDoc = iframe.contentDocument!;

		expect(
			iframeDoc.getElementById( 'wppb-frontend-base-css' )
		).toHaveAttribute(
			'href',
			'https://example.local/wp-content/plugins/wp-page-builder/assets/css/frontend-base.css?ver=0.1.0'
		);
		expect(
			iframeDoc.getElementById( 'wppb-canvas-defaults-css' )
		).toHaveAttribute(
			'href',
			'https://example.local/wp-content/plugins/wp-page-builder/assets/css/canvas-defaults.css?ver=0.1.0'
		);
		// Ensure iframe CSS never leaked into parent document head.
		expect(
			document.getElementById( 'wppb-frontend-base-css' )
		).toBeNull();
		expect(
			document.getElementById( 'wppb-canvas-defaults-css' )
		).toBeNull();
	} );

	it( 'adds, nests, updates direction, selects parent, duplicates, and deletes containers', () => {
		render( <EditorShell /> );

		const iframe = screen.getByTestId(
			'editor-canvas-iframe'
		) as HTMLIFrameElement;
		const canvas = within( iframe.contentDocument!.body );

		// Add first root container from empty canvas CTA.
		fireEvent.click( canvas.getByTestId( 'canvas-add-container' ) );
		const rootId = useEditorStore.getState().document.rootIds[ 0 ]!;
		expect( rootId ).toBeDefined();
		expect(
			canvas.getByTestId( `selection-pill-${ rootId }` )
		).toBeInTheDocument();
		expect( screen.getByTestId( 'inspector-depth' ) ).toHaveTextContent(
			'1 / 10'
		);

		// Clicking Left Panel Container while root is selected nests inside it.
		fireEvent.click( screen.getByTestId( 'catalog-container' ) );
		const childId =
			useEditorStore.getState().document.elements[ rootId ]!
				.children[ 0 ]!;
		expect( childId ).toBeDefined();
		expect( screen.getByTestId( 'inspector-depth' ) ).toHaveTextContent(
			'2 / 10'
		);

		// Switch direction to Row via RightPanel inspector.
		fireEvent.click( screen.getByTestId( 'direction-row' ) );
		expect(
			useEditorStore.getState().document.elements[ childId ]!.styles
				.desktop.flexDirection
		).toBe( 'row' );
		expect(
			canvas.getByTestId( `canvas-node-${ childId }` ).style.flexDirection
		).toBe( 'row' );

		// Select Parent from floating selection pill.
		fireEvent.click(
			canvas.getByTestId( `action-select-parent-${ childId }` )
		);
		expect( useEditorStore.getState().selectedElementId ).toBe( rootId );

		// Duplicate root container via pill button.
		fireEvent.click( canvas.getByTestId( `action-duplicate-${ rootId }` ) );
		expect( useEditorStore.getState().document.rootIds.length ).toBe( 2 );

		// Delete duplicated container via Escape + click + Delete.
		const dupId = useEditorStore.getState().document.rootIds[ 1 ]!;
		fireEvent.keyDown( window, { key: 'Escape' } );
		expect( useEditorStore.getState().selectedElementId ).toBeNull();

		fireEvent.click( canvas.getByTestId( `canvas-node-${ dupId }` ) );
		fireEvent.click( canvas.getByTestId( `action-delete-${ dupId }` ) );
		expect( useEditorStore.getState().document.rootIds ).toEqual( [
			rootId,
		] );
	} );
} );
