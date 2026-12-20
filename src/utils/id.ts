/**
 * Element ID generator and validator matching the v1.0.0 schema contract
 * (`/^el_[a-z0-9]{8,16}$/` per docs/TECHNICAL_ARCHITECTURE.md Section 3.3).
 *
 * Kept strictly React-free.
 */

export const ELEMENT_ID_REGEX = /^el_[a-z0-9]{8,16}$/;

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const DEFAULT_RANDOM_LENGTH = 10;

/**
 * Check whether an element ID matches the allowed schema pattern.
 *
 * @param id Candidate element ID.
 * @return True when valid.
 */
export function isValidElementId( id: string ): boolean {
	return ELEMENT_ID_REGEX.test( id );
}

function randomChars( length: number ): string {
	const chars: string[] = [];

	if (
		typeof globalThis.crypto !== 'undefined' &&
		typeof globalThis.crypto.getRandomValues === 'function'
	) {
		const bytes = new Uint8Array( length );
		globalThis.crypto.getRandomValues( bytes );
		for ( let i = 0; i < length; i++ ) {
			const byte = bytes[ i ] ?? 0;
			chars.push( ALPHABET[ byte % ALPHABET.length ] ?? '0' );
		}
		return chars.join( '' );
	}

	for ( let i = 0; i < length; i++ ) {
		const index = Math.floor( Math.random() * ALPHABET.length );
		chars.push( ALPHABET[ index ] ?? '0' );
	}

	return chars.join( '' );
}

/**
 * Generate a unique schema-compliant element ID (`el_<10 base36 chars>`).
 *
 * @param existing Optional map or set of already-used IDs to avoid collisions.
 * @return Unique element ID matching `ELEMENT_ID_REGEX`.
 */
export function generateElementId(
	existing?: ReadonlySet< string > | Record< string, unknown >
): string {
	const hasId = ( candidate: string ): boolean => {
		if ( ! existing ) {
			return false;
		}
		if ( existing instanceof Set ) {
			return existing.has( candidate );
		}
		return Object.prototype.hasOwnProperty.call( existing, candidate );
	};

	let candidate = `el_${ randomChars( DEFAULT_RANDOM_LENGTH ) }`;
	while ( hasId( candidate ) ) {
		candidate = `el_${ randomChars( DEFAULT_RANDOM_LENGTH ) }`;
	}

	return candidate;
}
