/**
 * Pure, immutable normalized document tree operations (ADR-006).
 *
 * Strictly React-free so layout logic is fast, deterministic, and reusable
 * across drag-and-drop handlers, toolbar actions, and future undo/redo (Phase 09).
 *
 * Depth convention:
 * - Root elements (`parentId === null`) sit at depth `1`.
 * - Children of a root element sit at depth `2`, etc.
 * - Maximum allowed depth is `MAX_NESTING_DEPTH` (`10`).
 */

import type { ElementNode, WppbDocument } from '../types/document';
import { generateElementId, isValidElementId } from '../utils/id';

export const MAX_NESTING_DEPTH = 10;

export type OperationErrorCode =
	| 'element_not_found'
	| 'parent_not_found'
	| 'invalid_element_id'
	| 'duplicate_element_id'
	| 'cycle_detected'
	| 'max_depth_exceeded';

export interface OperationError {
	code: OperationErrorCode;
	message: string;
}

export type OperationSuccess = {
	ok: true;
	document: WppbDocument;
	affectedId: string;
};

export type OperationFailure = {
	ok: false;
	error: OperationError;
};

export type OperationResult = OperationSuccess | OperationFailure;

export interface DocumentInvariantIssue {
	code:
		| 'invalid_element_id'
		| 'missing_element'
		| 'duplicate_child_ref'
		| 'parent_mismatch'
		| 'orphan_element'
		| 'cycle_detected'
		| 'max_depth_exceeded';
	elementId: string;
	message: string;
}

function deepClone< T >( value: T ): T {
	if ( value === null || typeof value !== 'object' ) {
		return value;
	}

	if ( Array.isArray( value ) ) {
		return value.map( ( item ) => deepClone( item ) ) as unknown as T;
	}

	const copy: Record< string, unknown > = {};
	for ( const [ key, entry ] of Object.entries(
		value as Record< string, unknown >
	) ) {
		copy[ key ] = deepClone( entry );
	}
	return copy as T;
}

function clampIndex( index: number | undefined, length: number ): number {
	if ( index === undefined || ! Number.isFinite( index ) ) {
		return length;
	}
	return Math.max( 0, Math.min( Math.trunc( index ), length ) );
}

function fail( code: OperationErrorCode, message: string ): OperationFailure {
	return { ok: false, error: { code, message } };
}

function cloneNodeWithParent(
	node: ElementNode,
	parentId: string | null,
	children: string[] = [ ...node.children ]
): ElementNode {
	return {
		...node,
		parentId,
		children,
	};
}

/**
 * Create a fresh normalized flexbox `container` element node.
 *
 * @param id              Optional explicit element ID (auto-generated when omitted).
 * @param options         Optional label and HTML tag overrides.
 * @param options.label
 * @param options.htmlTag
 * @return Normalized container node ready for `insertElement()`.
 */
export function createContainerElement(
	id?: string,
	options?: { label?: string; htmlTag?: string }
): ElementNode {
	return {
		id: id ?? generateElementId(),
		type: 'container',
		parentId: null,
		children: [],
		content: {
			htmlTag: options?.htmlTag ?? 'div',
		},
		styles: {
			desktop: {
				display: 'flex',
				flexDirection: 'column',
			},
			tablet: {},
			mobile: {},
		},
		meta: {
			label: options?.label ?? 'Container',
		},
	};
}

/**
 * Compute the 1-based nesting depth of an existing element (root = 1).
 *
 * Guards against corrupted cyclic trees and returns `null` when the element
 * does not exist or participates in a cycle.
 *
 * @param doc       Document tree.
 * @param elementId Target element ID.
 * @return 1-based depth, or `null` if unreachable/cyclic.
 */
export function getElementDepth(
	doc: WppbDocument,
	elementId: string
): number | null {
	const visited = new Set< string >();
	let currentId: string | null = elementId;
	let depth = 0;

	while ( currentId !== null ) {
		if ( visited.has( currentId ) ) {
			return null;
		}
		const node: ElementNode | undefined = doc.elements[ currentId ];
		if ( ! node ) {
			return null;
		}
		visited.add( currentId );
		depth += 1;
		currentId = node.parentId;
	}

	return depth;
}

/**
 * Compute the maximum downward height from an element to its deepest descendant
 * (a leaf or childless element has height `0`).
 *
 * @param doc       Document tree.
 * @param elementId Root element ID of the subtree.
 * @return Subtree height (0 for leaf nodes).
 */
export function getSubtreeMaxHeight(
	doc: WppbDocument,
	elementId: string
): number {
	const visited = new Set< string >();

	const measure = ( id: string ): number => {
		if ( visited.has( id ) ) {
			return 0;
		}
		const node = doc.elements[ id ];
		if ( ! node || node.children.length === 0 ) {
			return 0;
		}

		visited.add( id );
		let maxChildHeight = 0;
		for ( const childId of node.children ) {
			if ( ! doc.elements[ childId ] ) {
				continue;
			}
			const childHeight = 1 + measure( childId );
			if ( childHeight > maxChildHeight ) {
				maxChildHeight = childHeight;
			}
		}
		visited.delete( id );

		return maxChildHeight;
	};

	return measure( elementId );
}

/**
 * Collect all descendant IDs beneath `elementId` in pre-order (excludes `elementId`).
 *
 * @param doc       Document tree.
 * @param elementId Ancestor element ID.
 * @return Ordered list of unique descendant IDs.
 */
export function getDescendantIds(
	doc: WppbDocument,
	elementId: string
): string[] {
	const result: string[] = [];
	const visited = new Set< string >( [ elementId ] );

	const walk = ( currentId: string ) => {
		const node: ElementNode | undefined = doc.elements[ currentId ];
		if ( ! node ) {
			return;
		}

		for ( const childId of node.children ) {
			if ( visited.has( childId ) ) {
				continue;
			}
			visited.add( childId );
			result.push( childId );
			walk( childId );
		}
	};

	walk( elementId );
	return result;
}

/**
 * Check whether `candidateId` is a strict descendant of `ancestorId`.
 *
 * @param doc         Document tree.
 * @param ancestorId  Potential ancestor element ID.
 * @param candidateId Potential descendant element ID.
 * @return True when `candidateId` appears beneath `ancestorId`.
 */
export function isDescendant(
	doc: WppbDocument,
	ancestorId: string,
	candidateId: string
): boolean {
	if ( ancestorId === candidateId ) {
		return false;
	}
	return getDescendantIds( doc, ancestorId ).includes( candidateId );
}

/**
 * Insert a new element into root (`parentId = null`) or inside an existing parent.
 *
 * @param doc      Source document (never mutated).
 * @param element  New element node (must have a unique valid ID and empty `children`).
 * @param parentId Target parent ID, or `null` to insert at document root.
 * @param index    Optional insertion index (defaults to appending at end).
 * @return Structured operation result with updated document or error details.
 */
export function insertElement(
	doc: WppbDocument,
	element: ElementNode,
	parentId: string | null = null,
	index?: number
): OperationResult {
	if ( ! isValidElementId( element.id ) ) {
		return fail(
			'invalid_element_id',
			`Element ID "${ element.id }" does not match the required format.`
		);
	}

	if ( Object.prototype.hasOwnProperty.call( doc.elements, element.id ) ) {
		return fail(
			'duplicate_element_id',
			`Element ID "${ element.id }" already exists in the document.`
		);
	}

	let parentDepth = 0;
	if ( parentId !== null ) {
		if ( ! doc.elements[ parentId ] ) {
			return fail(
				'parent_not_found',
				`Parent element "${ parentId }" does not exist.`
			);
		}
		const resolvedDepth = getElementDepth( doc, parentId );
		if ( resolvedDepth === null ) {
			return fail(
				'cycle_detected',
				`Parent element "${ parentId }" is part of an invalid or cyclic branch.`
			);
		}
		parentDepth = resolvedDepth;
	}

	if ( parentDepth + 1 > MAX_NESTING_DEPTH ) {
		return fail(
			'max_depth_exceeded',
			`Maximum nesting depth of ${ MAX_NESTING_DEPTH } levels cannot be exceeded.`
		);
	}

	const insertedNode: ElementNode = {
		id: element.id,
		type: element.type,
		parentId,
		children: [],
		content: deepClone( element.content ),
		styles: deepClone( element.styles ),
		...( element.meta ? { meta: deepClone( element.meta ) } : {} ),
	};

	const nextElements: Record< string, ElementNode > = {
		...doc.elements,
		[ insertedNode.id ]: insertedNode,
	};

	if ( parentId === null ) {
		const nextRootIds = [ ...doc.rootIds ];
		const insertAt = clampIndex( index, nextRootIds.length );
		nextRootIds.splice( insertAt, 0, insertedNode.id );

		return {
			ok: true,
			affectedId: insertedNode.id,
			document: {
				...doc,
				rootIds: nextRootIds,
				elements: nextElements,
			},
		};
	}

	const parentNode = doc.elements[ parentId ];
	if ( ! parentNode ) {
		return fail(
			'parent_not_found',
			`Parent element "${ parentId }" does not exist.`
		);
	}

	const nextChildren = [ ...parentNode.children ];
	const insertAt = clampIndex( index, nextChildren.length );
	nextChildren.splice( insertAt, 0, insertedNode.id );
	nextElements[ parentId ] = cloneNodeWithParent(
		parentNode,
		parentNode.parentId,
		nextChildren
	);

	return {
		ok: true,
		affectedId: insertedNode.id,
		document: {
			...doc,
			elements: nextElements,
		},
	};
}

/**
 * Move an existing element (and its subtree) to a new parent and/or sibling index.
 *
 * `targetIndex` specifies the zero-based insertion slot in the destination list
 * **after** removing `elementId` from its source list, clamped to valid bounds.
 *
 * @param doc            Source document (never mutated).
 * @param elementId      ID of the element to move.
 * @param targetParentId Destination parent ID, or `null` for document root.
 * @param targetIndex    Optional post-removal insertion index (defaults to end).
 * @return Structured operation result with updated document or error details.
 */
export function moveElement(
	doc: WppbDocument,
	elementId: string,
	targetParentId: string | null,
	targetIndex?: number
): OperationResult {
	const element = doc.elements[ elementId ];
	if ( ! element ) {
		return fail(
			'element_not_found',
			`Element "${ elementId }" does not exist.`
		);
	}

	if ( targetParentId === elementId ) {
		return fail(
			'cycle_detected',
			'An element cannot be moved inside itself.'
		);
	}

	if ( targetParentId !== null ) {
		if ( ! doc.elements[ targetParentId ] ) {
			return fail(
				'parent_not_found',
				`Target parent "${ targetParentId }" does not exist.`
			);
		}
		if ( isDescendant( doc, elementId, targetParentId ) ) {
			return fail(
				'cycle_detected',
				'An element cannot be moved inside one of its own descendants.'
			);
		}
	}

	let targetParentDepth = 0;
	if ( targetParentId !== null ) {
		const resolvedDepth = getElementDepth( doc, targetParentId );
		if ( resolvedDepth === null ) {
			return fail(
				'cycle_detected',
				`Target parent "${ targetParentId }" is part of an invalid or cyclic branch.`
			);
		}
		targetParentDepth = resolvedDepth;
	}

	const subtreeHeight = getSubtreeMaxHeight( doc, elementId );
	if ( targetParentDepth + 1 + subtreeHeight > MAX_NESTING_DEPTH ) {
		return fail(
			'max_depth_exceeded',
			`Moving this element here would exceed the maximum nesting depth of ${ MAX_NESTING_DEPTH } levels.`
		);
	}

	const sourceParentId = element.parentId;
	const nextElements: Record< string, ElementNode > = { ...doc.elements };
	let nextRootIds = [ ...doc.rootIds ];

	// Remove from source container / root list.
	if ( sourceParentId === null ) {
		nextRootIds = nextRootIds.filter( ( id ) => id !== elementId );
	} else {
		const sourceParent = nextElements[ sourceParentId ];
		if ( sourceParent ) {
			nextElements[ sourceParentId ] = cloneNodeWithParent(
				sourceParent,
				sourceParent.parentId,
				sourceParent.children.filter( ( id ) => id !== elementId )
			);
		}
	}

	// Insert into destination container / root list.
	if ( targetParentId === null ) {
		const insertAt = clampIndex( targetIndex, nextRootIds.length );
		nextRootIds.splice( insertAt, 0, elementId );
	} else {
		const targetParent = nextElements[ targetParentId ];
		if ( ! targetParent ) {
			return fail(
				'parent_not_found',
				`Target parent "${ targetParentId }" does not exist.`
			);
		}
		const updatedChildren = [ ...targetParent.children ];
		const insertAt = clampIndex( targetIndex, updatedChildren.length );
		updatedChildren.splice( insertAt, 0, elementId );
		nextElements[ targetParentId ] = cloneNodeWithParent(
			targetParent,
			targetParent.parentId,
			updatedChildren
		);
	}

	nextElements[ elementId ] = cloneNodeWithParent( element, targetParentId );

	return {
		ok: true,
		affectedId: elementId,
		document: {
			...doc,
			rootIds: nextRootIds,
			elements: nextElements,
		},
	};
}

/**
 * Recursively remove an element and all of its descendants from the document.
 *
 * Guarantees zero orphan entries remain in `elements`.
 *
 * @param doc       Source document (never mutated).
 * @param elementId Element ID to delete.
 * @return Structured operation result with updated document or error details.
 */
export function removeElement(
	doc: WppbDocument,
	elementId: string
): OperationResult {
	const element = doc.elements[ elementId ];
	if ( ! element ) {
		return fail(
			'element_not_found',
			`Element "${ elementId }" does not exist.`
		);
	}

	const toDelete = new Set< string >( [
		elementId,
		...getDescendantIds( doc, elementId ),
	] );

	const nextElements: Record< string, ElementNode > = {};
	for ( const [ id, node ] of Object.entries( doc.elements ) ) {
		if ( ! toDelete.has( id ) ) {
			nextElements[ id ] = node;
		}
	}

	let nextRootIds = doc.rootIds;
	if ( element.parentId === null ) {
		nextRootIds = doc.rootIds.filter( ( id ) => id !== elementId );
	} else {
		const parentNode = nextElements[ element.parentId ];
		if ( parentNode ) {
			nextElements[ element.parentId ] = cloneNodeWithParent(
				parentNode,
				parentNode.parentId,
				parentNode.children.filter( ( id ) => id !== elementId )
			);
		}
	}

	return {
		ok: true,
		affectedId: elementId,
		document: {
			...doc,
			rootIds: nextRootIds,
			elements: nextElements,
		},
	};
}

/**
 * Deep-clone an element and all descendants with freshly generated unique IDs,
 * inserting the clone immediately after the original sibling.
 *
 * @param doc         Source document (never mutated).
 * @param elementId   ID of the element to duplicate.
 * @param idGenerator Optional ID factory (primarily for deterministic testing).
 * @return Structured operation result (`affectedId` is the new cloned root ID).
 */
export function duplicateElement(
	doc: WppbDocument,
	elementId: string,
	idGenerator?: ( existing: ReadonlySet< string > ) => string
): OperationResult {
	const sourceNode = doc.elements[ elementId ];
	if ( ! sourceNode ) {
		return fail(
			'element_not_found',
			`Element "${ elementId }" does not exist.`
		);
	}

	const usedIds = new Set< string >( Object.keys( doc.elements ) );
	const nextId = (): string => {
		const candidate = idGenerator
			? idGenerator( usedIds )
			: generateElementId( usedIds );
		usedIds.add( candidate );
		return candidate;
	};

	const clonedNodes: Record< string, ElementNode > = {};
	const visited = new Set< string >();

	const cloneSubtree = (
		nodeId: string,
		newParentId: string | null
	): string | null => {
		if ( visited.has( nodeId ) ) {
			return null;
		}
		const node = doc.elements[ nodeId ];
		if ( ! node ) {
			return null;
		}

		visited.add( nodeId );
		const newId = nextId();
		if ( ! isValidElementId( newId ) ) {
			visited.delete( nodeId );
			return null;
		}

		const newChildIds: string[] = [];
		for ( const childId of node.children ) {
			const clonedChildId = cloneSubtree( childId, newId );
			if ( clonedChildId ) {
				newChildIds.push( clonedChildId );
			}
		}
		visited.delete( nodeId );

		clonedNodes[ newId ] = {
			id: newId,
			type: node.type,
			parentId: newParentId,
			children: newChildIds,
			content: deepClone( node.content ),
			styles: deepClone( node.styles ),
			...( node.meta ? { meta: deepClone( node.meta ) } : {} ),
		};

		return newId;
	};

	const clonedRootId = cloneSubtree( elementId, sourceNode.parentId );
	if ( ! clonedRootId ) {
		return fail(
			'invalid_element_id',
			'Generated element ID was invalid during duplication.'
		);
	}

	const nextElements: Record< string, ElementNode > = {
		...doc.elements,
		...clonedNodes,
	};

	if ( sourceNode.parentId === null ) {
		const nextRootIds = [ ...doc.rootIds ];
		const originalIndex = nextRootIds.indexOf( elementId );
		const insertAt =
			originalIndex === -1 ? nextRootIds.length : originalIndex + 1;
		nextRootIds.splice( insertAt, 0, clonedRootId );

		return {
			ok: true,
			affectedId: clonedRootId,
			document: {
				...doc,
				rootIds: nextRootIds,
				elements: nextElements,
			},
		};
	}

	const parentNode = doc.elements[ sourceNode.parentId ];
	if ( ! parentNode ) {
		return fail(
			'parent_not_found',
			`Parent element "${ sourceNode.parentId }" does not exist.`
		);
	}

	const nextChildren = [ ...parentNode.children ];
	const originalIndex = nextChildren.indexOf( elementId );
	const insertAt =
		originalIndex === -1 ? nextChildren.length : originalIndex + 1;
	nextChildren.splice( insertAt, 0, clonedRootId );

	nextElements[ sourceNode.parentId ] = cloneNodeWithParent(
		parentNode,
		parentNode.parentId,
		nextChildren
	);

	return {
		ok: true,
		affectedId: clonedRootId,
		document: {
			...doc,
			elements: nextElements,
		},
	};
}

/**
 * Immutably update an existing element's `content`, `styles`, or `meta`.
 *
 * Merges provided top-level slices without mutating the source document.
 *
 * @param doc                 Source document (never mutated).
 * @param elementId           Element ID to update.
 * @param patch               Partial update for content, responsive desktop styles, or meta.
 * @param patch.content
 * @param patch.desktopStyles
 * @param patch.meta
 * @param patch.meta.label
 * @return Structured operation result.
 */
export function updateElement(
	doc: WppbDocument,
	elementId: string,
	patch: {
		content?: Record< string, unknown >;
		desktopStyles?: Record< string, unknown >;
		meta?: { label?: string };
	}
): OperationResult {
	const existing = doc.elements[ elementId ];
	if ( ! existing ) {
		return fail(
			'element_not_found',
			`Element "${ elementId }" does not exist.`
		);
	}

	const nextNode: ElementNode = {
		...existing,
		content: patch.content
			? { ...existing.content, ...deepClone( patch.content ) }
			: existing.content,
		styles: patch.desktopStyles
			? {
					...existing.styles,
					desktop: {
						...existing.styles.desktop,
						...deepClone( patch.desktopStyles ),
					},
			  }
			: existing.styles,
		...( patch.meta
			? {
					meta: {
						...( existing.meta ?? {} ),
						...deepClone( patch.meta ),
					},
			  }
			: {} ),
	};

	return {
		ok: true,
		affectedId: elementId,
		document: {
			...doc,
			elements: {
				...doc.elements,
				[ elementId ]: nextNode,
			},
		},
	};
}

/**
 * Audit a document tree for structural integrity violations (valid IDs,
 * missing references, duplicate refs, parent mismatches, orphans, cycles, and
 * nesting depth > `MAX_NESTING_DEPTH`).
 *
 * @param doc Document to inspect.
 * @return List of detected violations (empty array when valid).
 */
export function validateDocumentInvariants(
	doc: WppbDocument
): DocumentInvariantIssue[] {
	const issues: DocumentInvariantIssue[] = [];
	const reached = new Set< string >();
	const seenChildRef = new Set< string >();

	for ( const id of Object.keys( doc.elements ) ) {
		if ( ! isValidElementId( id ) ) {
			issues.push( {
				code: 'invalid_element_id',
				elementId: id,
				message: `Element key "${ id }" does not match the required ID format.`,
			} );
		}
	}

	const visit = (
		id: string,
		expectedParentId: string | null,
		depth: number,
		ancestors: Set< string >
	) => {
		if ( ancestors.has( id ) ) {
			issues.push( {
				code: 'cycle_detected',
				elementId: id,
				message: `Cycle detected at element "${ id }".`,
			} );
			return;
		}

		if ( seenChildRef.has( id ) ) {
			issues.push( {
				code: 'duplicate_child_ref',
				elementId: id,
				message: `Element "${ id }" is referenced more than once in the tree.`,
			} );
			return;
		}

		const node = doc.elements[ id ];
		if ( ! node ) {
			issues.push( {
				code: 'missing_element',
				elementId: id,
				message: `Referenced element "${ id }" is missing from elements map.`,
			} );
			return;
		}

		seenChildRef.add( id );
		reached.add( id );

		if ( node.parentId !== expectedParentId ) {
			issues.push( {
				code: 'parent_mismatch',
				elementId: id,
				message: `Element "${ id }" has parentId "${ String(
					node.parentId
				) }" but is listed under "${ String( expectedParentId ) }".`,
			} );
		}

		if ( depth > MAX_NESTING_DEPTH ) {
			issues.push( {
				code: 'max_depth_exceeded',
				elementId: id,
				message: `Element "${ id }" exceeds maximum nesting depth of ${ MAX_NESTING_DEPTH }.`,
			} );
		}

		const nextAncestors = new Set( ancestors );
		nextAncestors.add( id );
		for ( const childId of node.children ) {
			visit( childId, id, depth + 1, nextAncestors );
		}
	};

	for ( const rootId of doc.rootIds ) {
		visit( rootId, null, 1, new Set() );
	}

	for ( const id of Object.keys( doc.elements ) ) {
		if ( ! reached.has( id ) ) {
			issues.push( {
				code: 'orphan_element',
				elementId: id,
				message: `Element "${ id }" exists in elements map but is unreachable from rootIds.`,
			} );
		}
	}

	return issues;
}
