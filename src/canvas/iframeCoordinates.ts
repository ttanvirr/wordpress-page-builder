/**
 * Pure coordinate-translation helpers for a scaled same-origin canvas iframe.
 *
 * Kept strictly React-free so geometry math stays deterministic and unit-testable.
 */

export interface Point {
	x: number;
	y: number;
}

export interface Rect {
	left: number;
	top: number;
	width: number;
	height: number;
}

export interface IframeGeometry {
	/** Visual (post-transform) bounding box of the iframe in the parent viewport. */
	rect: Rect;
	/** Applied CSS transform scale factor (visual width / layout width). */
	scale: number;
	/** Optional iframe left border thickness in unscaled CSS pixels. */
	borderLeft?: number;
	/** Optional iframe top border thickness in unscaled CSS pixels. */
	borderTop?: number;
	/** Optional iframe inner viewport width in unscaled CSS pixels (excludes border/scrollbar). */
	clientWidth?: number;
	/** Optional iframe inner viewport height in unscaled CSS pixels (excludes border/scrollbar). */
	clientHeight?: number;
}

/**
 * Normalize a scale factor so downstream math never divides by zero or NaN.
 *
 * @param scale Raw scale factor.
 * @return Finite positive scale factor (falls back to 1).
 */
export function normalizeScale( scale: number ): number {
	return Number.isFinite( scale ) && scale > 0 ? scale : 1;
}

/**
 * Compute the auto-fit Desktop preview scale for a stage container width.
 *
 * Returns `1` when the stage is wide enough for the full virtual viewport
 * (never upscales above 100%).
 *
 * @param availableWidth Available central stage width in pixels.
 * @param virtualWidth   Logical iframe viewport width (e.g., 1280 for Desktop).
 * @param minScale       Lower bound to keep the preview legible.
 * @return Scale factor between `minScale` and `1`.
 */
export function computeFitScale(
	availableWidth: number,
	virtualWidth: number,
	minScale = 0.25
): number {
	if (
		! Number.isFinite( availableWidth ) ||
		! Number.isFinite( virtualWidth ) ||
		availableWidth <= 0 ||
		virtualWidth <= 0
	) {
		return 1;
	}

	const ratio = availableWidth / virtualWidth;

	if ( ratio >= 1 ) {
		return 1;
	}

	const safeMin = Math.min( 1, Math.max( 0.05, minScale ) );
	return Math.max( safeMin, ratio );
}

/**
 * Derive the effective CSS transform scale applied to an iframe from its rendered
 * bounding width versus its unscaled layout width (`offsetWidth`).
 *
 * @param iframeRectWidth   Visual width returned by `getBoundingClientRect().width`.
 * @param iframeLayoutWidth Unscaled width returned by `offsetWidth`.
 * @return Effective scale factor (falls back to 1 when unmeasurable).
 */
export function getEffectiveIframeScale(
	iframeRectWidth: number,
	iframeLayoutWidth: number
): number {
	if (
		! Number.isFinite( iframeRectWidth ) ||
		! Number.isFinite( iframeLayoutWidth ) ||
		iframeRectWidth <= 0 ||
		iframeLayoutWidth <= 0
	) {
		return 1;
	}

	return iframeRectWidth / iframeLayoutWidth;
}

/**
 * Read the current visual geometry and transform scale of a same-origin iframe.
 *
 * @param iframe Target iframe element in the parent document.
 * @return Snapshot of iframe position, scale, and border offsets.
 */
export function getIframeGeometry( iframe: HTMLIFrameElement ): IframeGeometry {
	const domRect = iframe.getBoundingClientRect();
	const scale = getEffectiveIframeScale( domRect.width, iframe.offsetWidth );

	return {
		rect: {
			left: domRect.left,
			top: domRect.top,
			width: domRect.width,
			height: domRect.height,
		},
		scale,
		borderLeft: iframe.clientLeft,
		borderTop: iframe.clientTop,
		clientWidth: iframe.clientWidth > 0 ? iframe.clientWidth : undefined,
		clientHeight: iframe.clientHeight > 0 ? iframe.clientHeight : undefined,
	};
}

/**
 * Convert an iframe-local CSS pixel coordinate (e.g., `event.clientX/Y` inside
 * the iframe or an element's `getBoundingClientRect()` origin) to parent-viewport
 * CSS pixels.
 *
 * @param point    Coordinate in the iframe's unscaled viewport space.
 * @param geometry Current iframe visual geometry.
 * @return Corresponding coordinate in the parent window's viewport space.
 */
export function iframeToParentPoint(
	point: Point,
	geometry: IframeGeometry
): Point {
	const scale = normalizeScale( geometry.scale );
	const borderLeft = geometry.borderLeft ?? 0;
	const borderTop = geometry.borderTop ?? 0;

	return {
		x: geometry.rect.left + ( borderLeft + point.x ) * scale,
		y: geometry.rect.top + ( borderTop + point.y ) * scale,
	};
}

/**
 * Convert a parent-viewport CSS pixel coordinate to the iframe's unscaled
 * local viewport coordinate space.
 *
 * @param point    Coordinate in the parent window's viewport space.
 * @param geometry Current iframe visual geometry.
 * @return Corresponding coordinate in the iframe's unscaled viewport space.
 */
export function parentToIframePoint(
	point: Point,
	geometry: IframeGeometry
): Point {
	const scale = normalizeScale( geometry.scale );
	const borderLeft = geometry.borderLeft ?? 0;
	const borderTop = geometry.borderTop ?? 0;

	return {
		x: ( point.x - geometry.rect.left ) / scale - borderLeft,
		y: ( point.y - geometry.rect.top ) / scale - borderTop,
	};
}

/**
 * Project an element bounding box measured inside a scaled iframe into the
 * parent window's viewport coordinate space.
 *
 * Note: An element's `getBoundingClientRect()` inside the iframe already
 * accounts for iframe scrolling, so only origin + border + scale are applied.
 *
 * @param localRect Element rect in iframe-local unscaled CSS pixels.
 * @param geometry  Current iframe visual geometry.
 * @return Element rect in parent-viewport CSS pixels.
 */
export function iframeRectToParentRect(
	localRect: Rect,
	geometry: IframeGeometry
): Rect {
	const scale = normalizeScale( geometry.scale );
	const origin = iframeToParentPoint(
		{ x: localRect.left, y: localRect.top },
		geometry
	);

	return {
		left: origin.x,
		top: origin.y,
		width: localRect.width * scale,
		height: localRect.height * scale,
	};
}

/**
 * Check whether a parent-viewport pointer coordinate lies inside the iframe's
 * visible content area.
 *
 * @param point    Pointer coordinate in parent-viewport CSS pixels.
 * @param geometry Current iframe visual geometry.
 * @return True when the pointer falls within the iframe content bounds.
 */
export function isPointInsideIframe(
	point: Point,
	geometry: IframeGeometry
): boolean {
	const scale = normalizeScale( geometry.scale );
	const borderLeft = geometry.borderLeft ?? 0;
	const borderTop = geometry.borderTop ?? 0;

	const contentLeft = geometry.rect.left + borderLeft * scale;
	const contentTop = geometry.rect.top + borderTop * scale;

	const contentRight =
		geometry.clientWidth !== undefined
			? contentLeft + geometry.clientWidth * scale
			: Math.max(
					contentLeft,
					geometry.rect.left +
						geometry.rect.width -
						borderLeft * scale
			  );
	const contentBottom =
		geometry.clientHeight !== undefined
			? contentTop + geometry.clientHeight * scale
			: Math.max(
					contentTop,
					geometry.rect.top + geometry.rect.height - borderTop * scale
			  );

	return (
		point.x >= contentLeft &&
		point.x <= contentRight &&
		point.y >= contentTop &&
		point.y <= contentBottom
	);
}

/**
 * Build a plain `ClientRect` object with own enumerable properties.
 *
 * Important: Native `DOMRect` instances expose `top`/`left`/`right`/`bottom`/
 * `width`/`height` as non-enumerable prototype getters, so `{ ...domRect }`
 * (used internally by `@dnd-kit/core`'s `Rect` class) yields an empty object
 * in real browsers. Always pass a plain enumerable object to `@dnd-kit/core`.
 *
 * @param rect Plain bounding box.
 * @return Object with own enumerable `left`, `top`, `right`, `bottom`, `width`, `height`.
 */
export function toClientRect( rect: Rect ): {
	left: number;
	top: number;
	right: number;
	bottom: number;
	width: number;
	height: number;
} {
	return {
		left: rect.left,
		top: rect.top,
		right: rect.left + rect.width,
		bottom: rect.top + rect.height,
		width: rect.width,
		height: rect.height,
	};
}

/**
 * Build a `DOMRect`-compatible object from a plain `Rect`, working identically
 * in browsers and jsdom test environments where `DOMRect` may be absent.
 *
 * @param rect Plain bounding box.
 * @return DOMRect-compatible instance.
 */
export function toDomRect( rect: Rect ): DOMRect {
	if ( typeof DOMRect === 'function' ) {
		return new DOMRect( rect.left, rect.top, rect.width, rect.height );
	}

	return {
		x: rect.left,
		y: rect.top,
		left: rect.left,
		top: rect.top,
		right: rect.left + rect.width,
		bottom: rect.top + rect.height,
		width: rect.width,
		height: rect.height,
		toJSON: () => ( {
			x: rect.left,
			y: rect.top,
			left: rect.left,
			top: rect.top,
			right: rect.left + rect.width,
			bottom: rect.top + rect.height,
			width: rect.width,
			height: rect.height,
		} ),
	};
}
