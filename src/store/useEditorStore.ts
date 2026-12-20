import { create } from 'zustand';
import {
	createContainerElement,
	duplicateElement as duplicateElementOp,
	getDescendantIds,
	insertElement as insertElementOp,
	moveElement as moveElementOp,
	removeElement as removeElementOp,
	updateElement as updateElementOp,
	type OperationResult,
} from '../document/operations';
import {
	createStarterDocument,
	type DeviceMode,
	type ElementNode,
	type SaveStatus,
	type WppbDocument,
} from '../types/document';
import type { WppbEditorConfig } from '../types/editorConfig';

export interface EditorNotice {
	message: string;
	tone: 'info' | 'success' | 'error';
}

export interface EditorState {
	document: WppbDocument;
	selectedElementId: string | null;
	activeDevice: DeviceMode;
	desktopScale: number;
	viewportScale: number;
	isDirty: boolean;
	saveStatus: SaveStatus;
	postStatus: string;
	postTitle: string;
	canPublish: boolean;
	backUrl: string;
	previewUrl: string;
	frontendBaseCssUrl: string;
	canvasDefaultsCssUrl: string;
	isLeftPanelOpen: boolean;
	isRightPanelOpen: boolean;
	notice: EditorNotice | null;

	hydrateFromConfig: (
		config?: Partial< WppbEditorConfig >,
		fallbackPostId?: number
	) => void;
	setDocument: ( document: WppbDocument ) => void;
	setSelectedElementId: ( elementId: string | null ) => void;
	selectParent: () => void;
	addRootContainer: ( index?: number ) => OperationResult;
	insertElement: (
		element: ElementNode,
		parentId?: string | null,
		index?: number
	) => OperationResult;
	moveElement: (
		elementId: string,
		targetParentId: string | null,
		targetIndex?: number
	) => OperationResult;
	removeElement: ( elementId: string ) => OperationResult;
	duplicateElement: ( elementId: string ) => OperationResult;
	updateElement: (
		elementId: string,
		patch: {
			content?: Record< string, unknown >;
			desktopStyles?: Record< string, unknown >;
			meta?: { label?: string };
		}
	) => OperationResult;
	setActiveDevice: ( device: DeviceMode ) => void;
	setDesktopScale: ( scale: number ) => void;
	setViewportScale: ( scale: number ) => void;
	setIsDirty: ( isDirty: boolean ) => void;
	setSaveStatus: ( status: SaveStatus ) => void;
	setPostStatus: ( status: string ) => void;
	toggleLeftPanel: () => void;
	toggleRightPanel: () => void;
	showNotice: ( message: string, tone?: EditorNotice[ 'tone' ] ) => void;
	clearNotice: () => void;
	resetStore: () => void;
}

const INITIAL_DATA = {
	document: createStarterDocument( 0 ),
	selectedElementId: null,
	activeDevice: 'desktop' as DeviceMode,
	desktopScale: 1,
	viewportScale: 1,
	isDirty: false,
	saveStatus: 'idle' as SaveStatus,
	postStatus: 'draft',
	postTitle: '',
	canPublish: false,
	backUrl: '',
	previewUrl: '',
	frontendBaseCssUrl: '',
	canvasDefaultsCssUrl: '',
	isLeftPanelOpen: true,
	isRightPanelOpen: true,
	notice: null as EditorNotice | null,
};

/**
 * Central Zustand store skeleton for the WP Page Builder editor workspace.
 *
 * Document tree mutations (Phase 03), undo/redo history (Phase 09), and REST
 * persistence (Phase 06) extend this store incrementally.
 */
export const useEditorStore = create< EditorState >( ( set, get ) => ( {
	...INITIAL_DATA,

	hydrateFromConfig: ( config, fallbackPostId ) => {
		const postId = config?.postId ?? fallbackPostId ?? 0;

		set( {
			document: createStarterDocument( postId ),
			selectedElementId: null,
			isDirty: false,
			saveStatus: 'idle',
			postStatus: config?.postStatus || 'draft',
			postTitle: config?.postTitle?.trim() || '',
			canPublish: Boolean( config?.canPublish ),
			backUrl: config?.backUrl || '',
			previewUrl: config?.previewUrl || '',
			frontendBaseCssUrl: config?.frontendBaseCssUrl || '',
			canvasDefaultsCssUrl: config?.canvasDefaultsCssUrl || '',
			notice: null,
		} );
	},

	setDocument: ( document ) => set( { document } ),

	setSelectedElementId: ( selectedElementId ) => set( { selectedElementId } ),

	selectParent: () => {
		const { selectedElementId, document } = get();
		if ( ! selectedElementId ) {
			return;
		}
		const node = document.elements[ selectedElementId ];
		set( { selectedElementId: node?.parentId ?? null } );
	},

	addRootContainer: ( index ) => {
		const container = createContainerElement();
		return get().insertElement( container, null, index );
	},

	insertElement: ( element, parentId = null, index ) => {
		const result = insertElementOp(
			get().document,
			element,
			parentId,
			index
		);
		if ( ! result.ok ) {
			set( { notice: { message: result.error.message, tone: 'error' } } );
			return result;
		}
		set( {
			document: result.document,
			selectedElementId: result.affectedId,
			isDirty: true,
		} );
		return result;
	},

	moveElement: ( elementId, targetParentId, targetIndex ) => {
		const result = moveElementOp(
			get().document,
			elementId,
			targetParentId,
			targetIndex
		);
		if ( ! result.ok ) {
			set( { notice: { message: result.error.message, tone: 'error' } } );
			return result;
		}
		set( {
			document: result.document,
			isDirty: true,
		} );
		return result;
	},

	removeElement: ( elementId ) => {
		const currentDoc = get().document;
		const currentSelected = get().selectedElementId;
		const removedNode = currentDoc.elements[ elementId ];
		const removedSubtree = new Set< string >( [
			elementId,
			...getDescendantIds( currentDoc, elementId ),
		] );

		const result = removeElementOp( currentDoc, elementId );
		if ( ! result.ok ) {
			set( { notice: { message: result.error.message, tone: 'error' } } );
			return result;
		}

		const nextSelected =
			currentSelected && removedSubtree.has( currentSelected )
				? removedNode?.parentId ?? null
				: currentSelected;

		set( {
			document: result.document,
			selectedElementId: nextSelected,
			isDirty: true,
		} );
		return result;
	},

	duplicateElement: ( elementId ) => {
		const result = duplicateElementOp( get().document, elementId );
		if ( ! result.ok ) {
			set( { notice: { message: result.error.message, tone: 'error' } } );
			return result;
		}
		set( {
			document: result.document,
			selectedElementId: result.affectedId,
			isDirty: true,
		} );
		return result;
	},

	updateElement: ( elementId, patch ) => {
		const result = updateElementOp( get().document, elementId, patch );
		if ( ! result.ok ) {
			set( { notice: { message: result.error.message, tone: 'error' } } );
			return result;
		}
		set( {
			document: result.document,
			isDirty: true,
		} );
		return result;
	},

	setActiveDevice: ( activeDevice ) =>
		set( ( state ) => ( {
			activeDevice,
			viewportScale: activeDevice === 'desktop' ? state.desktopScale : 1,
		} ) ),

	setDesktopScale: ( scale ) => {
		const safeScale =
			Number.isFinite( scale ) && scale > 0
				? Math.min( 1, Math.max( 0.25, scale ) )
				: 1;
		set( ( state ) => ( {
			desktopScale: safeScale,
			viewportScale:
				state.activeDevice === 'desktop'
					? safeScale
					: state.viewportScale,
		} ) );
	},

	setViewportScale: ( scale ) => {
		const safeScale =
			Number.isFinite( scale ) && scale > 0
				? Math.min( 1, Math.max( 0.25, scale ) )
				: 1;
		set( { viewportScale: safeScale } );
	},

	setIsDirty: ( isDirty ) => set( { isDirty } ),

	setSaveStatus: ( saveStatus ) => set( { saveStatus } ),

	setPostStatus: ( postStatus ) => set( { postStatus } ),

	toggleLeftPanel: () =>
		set( ( state ) => ( { isLeftPanelOpen: ! state.isLeftPanelOpen } ) ),

	toggleRightPanel: () =>
		set( ( state ) => ( { isRightPanelOpen: ! state.isRightPanelOpen } ) ),

	showNotice: ( message, tone = 'info' ) =>
		set( { notice: { message, tone } } ),

	clearNotice: () => set( { notice: null } ),

	resetStore: () => set( { ...INITIAL_DATA } ),
} ) );
