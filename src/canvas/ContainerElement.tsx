import { useDraggable, useDroppable } from '@dnd-kit/core';
import { ArrowUp, Copy, Trash2 } from 'lucide-react';
import {
	useCallback,
	useState,
	type CSSProperties,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent as ReactPointerEvent,
} from 'react';
import { useEditorStore } from '../store/useEditorStore';
import type { DropIntent } from './dropIntent';

const ALLOWED_CONTAINER_TAGS = [
	'div',
	'section',
	'article',
	'header',
	'footer',
	'main',
] as const;

type ContainerTag = ( typeof ALLOWED_CONTAINER_TAGS )[ number ];

function resolveContainerTag( rawTag: unknown ): ContainerTag {
	if (
		typeof rawTag === 'string' &&
		( ALLOWED_CONTAINER_TAGS as readonly string[] ).includes( rawTag )
	) {
		return rawTag as ContainerTag;
	}
	return 'div';
}

function readDesktopFlexStyle(
	styles: Record< string, unknown >
): CSSProperties {
	const direction = styles.flexDirection;
	const validDirection =
		direction === 'row' ||
		direction === 'column' ||
		direction === 'row-reverse' ||
		direction === 'column-reverse'
			? direction
			: 'column';

	const inline: CSSProperties = {
		display: 'flex',
		flexDirection: validDirection,
	};

	if ( typeof styles.flexWrap === 'string' ) {
		inline.flexWrap = styles.flexWrap as CSSProperties[ 'flexWrap' ];
	}
	if ( typeof styles.justifyContent === 'string' ) {
		inline.justifyContent = styles.justifyContent;
	}
	if ( typeof styles.alignItems === 'string' ) {
		inline.alignItems = styles.alignItems;
	}

	return inline;
}

export interface ContainerElementProps {
	elementId: string;
	depth: number;
	dropIntent: DropIntent | null;
}

/**
 * Recursive editor-canvas `Container` element with flexbox layout rendering,
 * hover/selection overlays, floating quick actions, drop indicators, and
 * keyboard-accessible selection.
 * @param root0
 * @param root0.elementId
 * @param root0.depth
 * @param root0.dropIntent
 */
export function ContainerElement( {
	elementId,
	depth,
	dropIntent,
}: ContainerElementProps ): JSX.Element | null {
	const element = useEditorStore( ( s ) => s.document.elements[ elementId ] );
	const isSelected = useEditorStore(
		( s ) => s.selectedElementId === elementId
	);
	const setSelectedElementId = useEditorStore(
		( s ) => s.setSelectedElementId
	);
	const selectParent = useEditorStore( ( s ) => s.selectParent );
	const duplicateElement = useEditorStore( ( s ) => s.duplicateElement );
	const removeElement = useEditorStore( ( s ) => s.removeElement );

	const [ isHovered, setIsHovered ] = useState( false );

	const label = element?.meta?.label?.trim() || 'Container';

	const {
		attributes,
		listeners,
		setNodeRef: setDraggableRef,
		isDragging,
	} = useDraggable( {
		id: elementId,
		data: {
			source: 'canvas',
			elementType: element?.type ?? 'container',
			label,
		},
	} );

	const { setNodeRef: setDroppableRef } = useDroppable( {
		id: elementId,
		data: {
			kind: 'container',
			depth,
		},
	} );

	const setCombinedRef = useCallback(
		( node: HTMLElement | null ) => {
			setDraggableRef( node );
			setDroppableRef( node );
		},
		[ setDraggableRef, setDroppableRef ]
	);

	if ( ! element ) {
		return null;
	}

	const Tag = resolveContainerTag( element.content.htmlTag );
	const isTargeted = dropIntent?.targetId === elementId;
	const showBeforeBar = isTargeted && dropIntent?.placement === 'before';
	const showAfterBar = isTargeted && dropIntent?.placement === 'after';
	const showInsideHighlight =
		isTargeted && dropIntent?.placement === 'inside';
	const dropAxis = dropIntent?.axis ?? 'vertical';

	const classes = [
		'wppb-element',
		`wppb-el-${ elementId }`,
		'wppb-container',
		'wppb-canvas-node',
		element.children.length === 0 ? 'is-empty' : '',
		isHovered && ! isSelected ? 'is-hovered' : '',
		isSelected ? 'is-selected' : '',
		isDragging ? 'is-dragging' : '',
		showInsideHighlight ? 'is-drop-inside' : '',
	]
		.filter( Boolean )
		.join( ' ' );

	const handleSelectClick = ( event: MouseEvent ) => {
		event.stopPropagation();
		setSelectedElementId( elementId );
	};

	const handleKeyDown = ( event: KeyboardEvent ) => {
		if ( event.key === 'Enter' || event.key === ' ' ) {
			event.preventDefault();
			event.stopPropagation();
			setSelectedElementId( elementId );
		} else if ( event.key === 'Escape' ) {
			event.stopPropagation();
			setSelectedElementId( null );
		}
	};

	const stopPointer = ( event: ReactPointerEvent ) => {
		event.stopPropagation();
	};

	const handleSelectParent = ( event: MouseEvent ) => {
		event.stopPropagation();
		selectParent();
	};

	const handleDuplicate = ( event: MouseEvent ) => {
		event.stopPropagation();
		duplicateElement( elementId );
	};

	const handleDelete = ( event: MouseEvent ) => {
		event.stopPropagation();
		removeElement( elementId );
	};

	const hasParent = element.parentId !== null;
	const flexStyle = readDesktopFlexStyle( element.styles.desktop );

	return (
		<Tag
			ref={ setCombinedRef }
			className={ classes }
			style={ flexStyle }
			{ ...attributes }
			{ ...listeners }
			role="region"
			tabIndex={ 0 }
			aria-label={ `${ label } (Depth ${ depth })` }
			data-testid={ `canvas-node-${ elementId }` }
			data-element-id={ elementId }
			data-depth={ depth }
			data-selected={ isSelected ? 'true' : 'false' }
			onClick={ handleSelectClick }
			onKeyDown={ handleKeyDown }
			onMouseOver={ ( e ) => {
				e.stopPropagation();
				setIsHovered( true );
			} }
			onMouseOut={ ( e ) => {
				e.stopPropagation();
				setIsHovered( false );
			} }
		>
			{ showBeforeBar ? (
				<span
					className={ `wppb-drop-indicator is-before is-${ dropAxis }` }
					data-testid={ `drop-indicator-${ elementId }-before` }
					aria-hidden="true"
				/>
			) : null }

			{ isSelected ? (
				<div
					role="toolbar"
					aria-label={ `${ label } actions` }
					className="wppb-selection-pill"
					data-testid={ `selection-pill-${ elementId }` }
					onPointerDown={ stopPointer }
				>
					<span className="wppb-selection-label">{ label }</span>
					{ hasParent ? (
						<button
							type="button"
							className="wppb-selection-action"
							aria-label="Select parent"
							title="Select parent"
							data-testid={ `action-select-parent-${ elementId }` }
							onPointerDown={ stopPointer }
							onClick={ handleSelectParent }
						>
							<ArrowUp size={ 12 } aria-hidden="true" />
						</button>
					) : null }
					<button
						type="button"
						className="wppb-selection-action"
						aria-label="Duplicate element"
						title="Duplicate"
						data-testid={ `action-duplicate-${ elementId }` }
						onPointerDown={ stopPointer }
						onClick={ handleDuplicate }
					>
						<Copy size={ 12 } aria-hidden="true" />
					</button>
					<button
						type="button"
						className="wppb-selection-action is-danger"
						aria-label="Delete element"
						title="Delete"
						data-testid={ `action-delete-${ elementId }` }
						onPointerDown={ stopPointer }
						onClick={ handleDelete }
					>
						<Trash2 size={ 12 } aria-hidden="true" />
					</button>
				</div>
			) : null }

			{ element.children.length === 0 ? (
				<div
					className="wppb-container-empty-hint"
					data-testid={ `empty-hint-${ elementId }` }
				>
					Drop elements here
				</div>
			) : (
				element.children.map( ( childId ) => (
					<ContainerElement
						key={ childId }
						elementId={ childId }
						depth={ depth + 1 }
						dropIntent={ dropIntent }
					/>
				) )
			) }

			{ showAfterBar ? (
				<span
					className={ `wppb-drop-indicator is-after is-${ dropAxis }` }
					data-testid={ `drop-indicator-${ elementId }-after` }
					aria-hidden="true"
				/>
			) : null }
		</Tag>
	);
}
