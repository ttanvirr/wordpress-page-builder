import { act, render, screen } from '@testing-library/react';
import { EditorPlaceholder } from '../../src/components/EditorPlaceholder';
import { mountEditor } from '../../src/editor';

describe( 'EditorPlaceholder', () => {
	it( 'renders the ready message when a postId is provided', () => {
		render( <EditorPlaceholder postId={ 42 } /> );

		expect(
			screen.getByRole( 'heading', { name: 'WP Page Builder' } )
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'Editor foundation ready. Visual workspace will be mounted in Phase 02.'
			)
		).toBeInTheDocument();
	} );

	it( 'renders a fallback message when no postId is provided', () => {
		render( <EditorPlaceholder /> );

		expect(
			screen.getByText( 'No post selected for editing.' )
		).toBeInTheDocument();
	} );
} );

describe( 'mountEditor', () => {
	it( 'returns null when target container does not exist', () => {
		expect( mountEditor( null ) ).toBeNull();
	} );

	it( 'mounts the placeholder into a target DOM node using data-post-id', () => {
		const container = document.createElement( 'div' );
		container.dataset.postId = '108';
		document.body.appendChild( container );

		let root: ReturnType< typeof mountEditor > = null;
		act( () => {
			root = mountEditor( container );
		} );

		expect( root ).not.toBeNull();
		expect(
			screen.getByTestId( 'wppb-editor-placeholder' )
		).toBeInTheDocument();
		expect(
			screen.getByText(
				'Editor foundation ready. Visual workspace will be mounted in Phase 02.'
			)
		).toBeInTheDocument();

		act( () => {
			root?.unmount();
		} );
		container.remove();
	} );
} );
