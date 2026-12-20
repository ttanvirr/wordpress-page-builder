/**
 * Pure drop-intent resolution helpers for cross-iframe container drag-and-drop.
 *
 * Kept strictly React-free so slot geometry and post-removal index adjustments
 * stay deterministic and directly unit-testable.
 */

import { isDescendant } from '../document/operations';
import type { WppbDocument } from '../types/document';
import type { Point, Rect } from './iframeCoordinates';

export type DropPlacement = 'before' | 'after' | 'inside';

export type DropAxis = 'vertical' | 'horizontal';

export interface DropIntent {
	/** ID of the element hovered directly (null when targeting root canvas). */
	targetId: string | null;
	/** Destination parent ID (null = rootIds). */
	parentId: string | null;
	/** Zero-based pre-removal insertion index in destination list. */
	index: number;
	/** Visual placement relative to `targetId`. */
	placement: DropPlacement;
	/** Flow axis of destination parent (`vertical` = column flow, horizontal bar). */
	axis: DropAxis;
}

export const ROOT_DROP_ID = 'wppb-canvas-root-drop';

/**
 * Determine whether two drop intents are equivalent (avoids redundant React renders).
 *
 * @param a First intent (or null).
 * @param b Second intent (or null).
 * @return True when identical.
 */
export function isSameDropIntent(
	a: DropIntent | null,
	b: DropIntent | null
): boolean {
	if ( a === b ) {
		return true;
	}
	if ( ! a || ! b ) {
		return false;
	}
	return (
		a.targetId === b.targetId &&
		a.parentId === b.parentId &&
		a.index === b.index &&
		a.placement === b.placement &&
		a.axis === b.axis
	);
}

/**
 * Resolve the flow axis of a parent container (`column` -> vertical stacking
 * with horizontal drop bars; `row` -> horizontal stacking with vertical bars).
 *
 * @param doc      Document tree.
 * @param parentId Parent element ID, or null for document root (vertical).
 * @return Flow axis.
 */
export function getParentAxis(
	doc: WppbDocument,
	parentId: string | null
): DropAxis {
	if ( parentId === null ) {
		return 'vertical';
	}
	const parent = doc.elements[ parentId ];
	const direction = parent?.styles?.desktop?.flexDirection;
	return direction === 'row' || direction === 'row-reverse'
		? 'horizontal'
		: 'vertical';
}

/**
 * Convert a pre-removal insertion slot into the post-removal index expected by
 * `moveElement()` when reordering inside the same parent.
 *
 * @param doc            Document tree.
 * @param activeId       Element being moved.
 * @param targetParentId Destination parent ID (`null` = root).
 * @param preRemovalSlot Insertion slot in the destination list before removal.
 * @return Post-removal insertion index.
 */
export function resolvePostRemovalIndex(
	doc: WppbDocument,
	activeId: string,
	targetParentId: string | null,
	preRemovalSlot: number
): number {
	const element = doc.elements[ activeId ];
	if ( ! element || element.parentId !== targetParentId ) {
		return preRemovalSlot;
	}

	const siblings =
		targetParentId === null
			? doc.rootIds
			: doc.elements[ targetParentId ]?.children ?? [];
	const currentIndex = siblings.indexOf( activeId );

	if ( currentIndex !== -1 && currentIndex < preRemovalSlot ) {
		return preRemovalSlot - 1;
	}

	return preRemovalSlot;
}

/**
 * Compute the drop intent when dragging over a specific container or root canvas.
 *
 * - Hovering the outer edge zone (22% clamped to 14–28px) along the parent's
 *   main axis targets `before`/`after` that container inside its parent.
 * - Hovering the inner body targets `inside` that container (appending at end).
 * - Rejects dropping an existing element into itself or its own descendants.
 *
 * @param doc          Current document tree.
 * @param activeId     Dragged element ID (or null for palette insertions).
 * @param overId       Hovered droppable ID (`ROOT_DROP_ID` or an element ID).
 * @param overRect     Hovered droppable's bounding box in parent-viewport space.
 * @param pointerPoint Current pointer coordinates in parent-viewport space.
 * @param rootRects    Optional ordered rects of root elements for root slot picking.
 * @return Computed `DropIntent`, or null when the target is invalid.
 */
export function computeDropIntent(
	doc: WppbDocument,
	activeId: string | null,
	overId: string | null,
	overRect: Rect | null,
	pointerPoint: Point | null,
	rootRects?: ReadonlyArray< { id: string; rect: Rect } >
): DropIntent | null {
	if ( ! overId ) {
		return null;
	}

	// Root canvas fallback drop zone.
	if ( overId === ROOT_DROP_ID ) {
		if ( ! pointerPoint || ! rootRects || rootRects.length === 0 ) {
			return {
				targetId: null,
				parentId: null,
				index: doc.rootIds.length,
				placement: 'inside',
				axis: 'vertical',
			};
		}

		for ( let i = 0; i < rootRects.length; i++ ) {
			const entry = rootRects[ i ];
			if ( ! entry ) {
				continue;
			}
			const midpointY = entry.rect.top + entry.rect.height / 2;
			if ( pointerPoint.y < midpointY ) {
				return {
					targetId: entry.id,
					parentId: null,
					index: i,
					placement: 'before',
					axis: 'vertical',
				};
			}
		}

		const lastEntry = rootRects[ rootRects.length - 1 ];
		return {
			targetId: lastEntry?.id ?? null,
			parentId: null,
			index: doc.rootIds.length,
			placement: lastEntry ? 'after' : 'inside',
			axis: 'vertical',
		};
	}

	const hoveredNode = doc.elements[ overId ];
	if ( ! hoveredNode ) {
		return null;
	}

	// Prevent self-drop or cycle-creating drops into own descendants.
	if (
		activeId &&
		( activeId === overId || isDescendant( doc, activeId, overId ) )
	) {
		return null;
	}

	const parentId = hoveredNode.parentId;
	const parentAxis = getParentAxis( doc, parentId );
	const siblingList =
		parentId === null
			? doc.rootIds
			: doc.elements[ parentId ]?.children ?? [];
	const siblingIndex = siblingList.indexOf( overId );

	if ( overRect && pointerPoint && siblingIndex !== -1 ) {
		const isHorizontalParent = parentAxis === 'horizontal';
		const mainStart = isHorizontalParent ? overRect.left : overRect.top;
		const mainSize = isHorizontalParent ? overRect.width : overRect.height;
		const pointerPos = isHorizontalParent ? pointerPoint.x : pointerPoint.y;
		const edgeBand = Math.max( 14, Math.min( 28, mainSize * 0.22 ) );

		if ( mainSize > edgeBand * 2 ) {
			if ( pointerPos <= mainStart + edgeBand ) {
				return {
					targetId: overId,
					parentId,
					index: siblingIndex,
					placement: 'before',
					axis: parentAxis,
				};
			}

			if ( pointerPos >= mainStart + mainSize - edgeBand ) {
				return {
					targetId: overId,
					parentId,
					index: siblingIndex + 1,
					placement: 'after',
					axis: parentAxis,
				};
			}
		}
	}

	// Only containers accept children inside them.
	if ( hoveredNode.type === 'container' ) {
		return {
			targetId: overId,
			parentId: overId,
			index: hoveredNode.children.length,
			placement: 'inside',
			axis: getParentAxis( doc, overId ),
		};
	}

	return {
		targetId: overId,
		parentId,
		index: siblingIndex === -1 ? siblingList.length : siblingIndex + 1,
		placement: 'after',
		axis: parentAxis,
	};
}
