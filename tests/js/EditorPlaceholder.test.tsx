import { act, render, screen } from '@testing-library/react';
import { EditorPlaceholder } from '../../src/components/EditorPlaceholder';
import { mountEditor } from '../../src/editor';
import { useEditorStore } from '../../src/store/useEditorStore';

describe( 'EditorPlaceholder', () => {
	it( 'renders the ready message when a postId is provided', () => {
		render( <EditorPlaceholder postId={ 42 } /> );

		expect(
			screen.getByRole( 'heading', { name: 'WP Page Builder' } )
		).toBeInTheDocument();
		expect(
			screen.getByTestId( 'wppb-editor-post-summary' )
		).toHaveTextContent( '#42' );
		expect(
			screen.getByText(
				'Editor foundation ready. Visual workspace will be mounted in Phase 02.'
			)
		).toBeInTheDocument();
	} );

	it( 'renders post title, status, and Back to WordPress link from bootstrap config', () => {
		render(
			<EditorPlaceholder
				config={ {
					postId: 77,
					postTitle: 'About Us',
					postStatus: 'draft',
					backUrl:
						'https://example.local/wp-admin/post.php?post=77&action=edit',
				} }
			/>
		);

		expect(
			screen.getByTestId( 'wppb-editor-post-summary' )
		).toHaveTextContent( 'About Us (#77) — draft' );
		expect(
			screen.getByRole( 'link', { name: 'Back to WordPress' } )
		).toHaveAttribute(
			'href',
			'https://example.local/wp-admin/post.php?post=77&action=edit'
		);
	} );

	it( 'renders a fallback message when no postId is provided', () => {
		render( <EditorPlaceholder /> );

		expect(
			screen.getByText( 'No post selected for editing.' )
		).toBeInTheDocument();
	} );
} );

describe( 'mountEditor', () => {
	afterEach( () => {
		delete window.wppbEditorConfig;
		useEditorStore.getState().resetStore();
	} );

	it( 'returns null when target container does not exist', () => {
		expect( mountEditor( null ) ).toBeNull();
	} );

	it( 'mounts EditorShell and hydrates the store from window.wppbEditorConfig', () => {
		window.wppbEditorConfig = {
			postId: 108,
			postTitle: 'Home Page',
			postStatus: 'publish',
			canPublish: true,
			backUrl:
				'https://example.local/wp-admin/post.php?post=108&action=edit',
		};

		const container = document.createElement( 'div' );
		document.body.appendChild( container );

		let root: ReturnType< typeof mountEditor > = null;
		act( () => {
			root = mountEditor( container );
		} );

		expect( root ).not.toBeNull();
		expect( screen.getByTestId( 'wppb-editor-shell' ) ).toBeInTheDocument();
		expect(
			screen.getByRole( 'heading', { name: 'Home Page' } )
		).toBeInTheDocument();
		expect( screen.getByTestId( 'editor-post-status' ) ).toHaveTextContent(
			'publish'
		);
		expect( useEditorStore.getState().document.documentId ).toBe( 108 );

		act( () => {
			root?.unmount();
		} );
		container.remove();
	} );

	it( 'falls back to data-post-id when window.wppbEditorConfig is absent', () => {
		const container = document.createElement( 'div' );
		container.dataset.postId = '204';
		document.body.appendChild( container );

		let root: ReturnType< typeof mountEditor > = null;
		act( () => {
			root = mountEditor( container );
		} );

		expect( root ).not.toBeNull();
		expect( useEditorStore.getState().document.documentId ).toBe( 204 );
		expect(
			screen.getByRole( 'heading', { name: 'Page #204' } )
		).toBeInTheDocument();

		act( () => {
			root?.unmount();
		} );
		container.remove();
	} );
} );
