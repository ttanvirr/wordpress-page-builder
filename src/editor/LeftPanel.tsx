import { useDraggable } from '@dnd-kit/core';
import { __ } from '@wordpress/i18n';
import {
	AlignLeft,
	Box,
	Image,
	Minus,
	MousePointerClick,
	MoveVertical,
	Search,
	Square,
	Star,
	Type,
	Video,
} from 'lucide-react';
import { useState } from 'react';
import { createContainerElement } from '../document/operations';
import { useEditorStore } from '../store/useEditorStore';

interface CatalogItem {
	key: string;
	label: string;
	category: 'layout' | 'basic' | 'media';
	icon: JSX.Element;
}

const CATALOG_ITEMS: readonly CatalogItem[] = [
	{
		key: 'container',
		label: __( 'Container', 'wp-page-builder' ),
		category: 'layout',
		icon: <Box size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'heading',
		label: __( 'Heading', 'wp-page-builder' ),
		category: 'basic',
		icon: <Type size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'text',
		label: __( 'Text', 'wp-page-builder' ),
		category: 'basic',
		icon: <AlignLeft size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'button',
		label: __( 'Button', 'wp-page-builder' ),
		category: 'basic',
		icon: <MousePointerClick size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'divider',
		label: __( 'Divider', 'wp-page-builder' ),
		category: 'basic',
		icon: <Minus size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'spacer',
		label: __( 'Spacer', 'wp-page-builder' ),
		category: 'basic',
		icon: <MoveVertical size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'icon',
		label: __( 'Icon', 'wp-page-builder' ),
		category: 'basic',
		icon: <Star size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'icon-box',
		label: __( 'Icon Box', 'wp-page-builder' ),
		category: 'basic',
		icon: <Square size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'image',
		label: __( 'Image', 'wp-page-builder' ),
		category: 'media',
		icon: <Image size={ 18 } aria-hidden="true" />,
	},
	{
		key: 'video',
		label: __( 'Video', 'wp-page-builder' ),
		category: 'media',
		icon: <Video size={ 18 } aria-hidden="true" />,
	},
];

const CATEGORIES: ReadonlyArray< {
	id: CatalogItem[ 'category' ];
	label: string;
} > = [
	{ id: 'layout', label: __( 'Layout', 'wp-page-builder' ) },
	{ id: 'basic', label: __( 'Basic', 'wp-page-builder' ) },
	{ id: 'media', label: __( 'Media', 'wp-page-builder' ) },
];

function DraggableContainerCard( {
	item,
	onInsert,
}: {
	item: CatalogItem;
	onInsert: () => void;
} ): JSX.Element {
	const { attributes, listeners, setNodeRef, isDragging } = useDraggable( {
		id: 'palette-container',
		data: {
			source: 'palette',
			elementType: 'container',
			label: item.label,
		},
	} );

	return (
		<button
			ref={ setNodeRef }
			type="button"
			className={ `wppb-editor-widget-card is-interactive${
				isDragging ? ' is-dragging' : ''
			}` }
			data-testid="catalog-container"
			onClick={ onInsert }
			{ ...attributes }
			{ ...listeners }
		>
			{ item.icon }
			<span>{ item.label }</span>
		</button>
	);
}

/**
 * Collapsible 260px Left Panel displaying the live draggable/clickable
 * `Container` layout primitive plus upcoming Phase 04 widget placeholders.
 */
export function LeftPanel(): JSX.Element | null {
	const isOpen = useEditorStore( ( s ) => s.isLeftPanelOpen );
	const selectedElementId = useEditorStore( ( s ) => s.selectedElementId );
	const elements = useEditorStore( ( s ) => s.document.elements );
	const insertElement = useEditorStore( ( s ) => s.insertElement );
	const showNotice = useEditorStore( ( s ) => s.showNotice );
	const [ query, setQuery ] = useState( '' );

	if ( ! isOpen ) {
		return null;
	}

	const normalizedQuery = query.trim().toLowerCase();
	const filtered = normalizedQuery
		? CATALOG_ITEMS.filter( ( item ) =>
				item.label.toLowerCase().includes( normalizedQuery )
		  )
		: CATALOG_ITEMS;

	const handleContainerInsert = () => {
		const selectedNode = selectedElementId
			? elements[ selectedElementId ]
			: undefined;
		const targetParentId =
			selectedNode && selectedNode.type === 'container'
				? selectedNode.id
				: null;

		insertElement( createContainerElement(), targetParentId );
	};

	const handleUpcomingWidgetClick = ( label: string ) => {
		showNotice(
			`${ label } ${ __(
				'widget activates in Phase 04 (Widget System).',
				'wp-page-builder'
			) }`,
			'info'
		);
	};

	return (
		<aside
			id="wppb-editor-left-panel"
			className="wppb-editor-panel wppb-editor-panel-left"
			aria-label={ __( 'Elements library', 'wp-page-builder' ) }
			data-testid="editor-left-panel"
		>
			<div className="wppb-editor-panel-header">
				<h2 className="wppb-editor-panel-title">
					{ __( 'Elements', 'wp-page-builder' ) }
				</h2>
			</div>

			<div className="wppb-editor-panel-scroll">
				<div className="wppb-editor-search-wrap">
					<Search
						size={ 14 }
						className="wppb-editor-search-icon"
						aria-hidden="true"
					/>
					<input
						id="wppb-editor-widget-search"
						name="wppb_widget_search"
						type="search"
						className="wppb-editor-search-input"
						value={ query }
						onChange={ ( e ) => setQuery( e.target.value ) }
						placeholder={ __(
							'Search elements…',
							'wp-page-builder'
						) }
						aria-label={ __(
							'Search elements',
							'wp-page-builder'
						) }
					/>
				</div>

				<p className="wppb-editor-panel-note">
					{ __(
						'Drag or click Container to build nested flexbox layouts. Widgets activate in Phase 04.',
						'wp-page-builder'
					) }
				</p>

				{ filtered.length === 0 ? (
					<p className="wppb-editor-empty-filter">
						{ __( 'No matching elements.', 'wp-page-builder' ) }
					</p>
				) : (
					CATEGORIES.map( ( cat ) => {
						const items = filtered.filter(
							( item ) => item.category === cat.id
						);
						if ( items.length === 0 ) {
							return null;
						}

						return (
							<section key={ cat.id } aria-label={ cat.label }>
								<h3 className="wppb-editor-category-label">
									{ cat.label }
								</h3>
								<div className="wppb-editor-widget-grid">
									{ items.map( ( item ) =>
										item.key === 'container' ? (
											<DraggableContainerCard
												key={ item.key }
												item={ item }
												onInsert={
													handleContainerInsert
												}
											/>
										) : (
											<button
												key={ item.key }
												type="button"
												className="wppb-editor-widget-card"
												data-testid={ `catalog-${ item.key }` }
												onClick={ () =>
													handleUpcomingWidgetClick(
														item.label
													)
												}
											>
												{ item.icon }
												<span>{ item.label }</span>
											</button>
										)
									) }
								</div>
							</section>
						);
					} )
				) }
			</div>
		</aside>
	);
}
