const LOGO_COUNT = 136;

// Marks whose ink is dark enough to lose contrast on the ink background.
// They get a thin bone rim in dark mode; light marks do not need one.
const DARK_LOGOS = new Set([
	1, 10, 27, 29, 40, 45, 48, 76, 81, 82, 88, 93, 94, 96, 97, 98, 99, 103, 106, 107, 108, 109,
	110, 111, 112, 118, 120, 123, 124, 126, 136
]);

/** @param {number} index */
function srcFor(index) {
	return `/logos/logo_${index + 1}.webp`;
}

/**
 * Pick one of the available logo variants deterministically, so the server and
 * the browser always agree (no hydration mismatch, no layout shift).
 *
 * @param {string} pathname
 */
export function logoSrcFor(pathname) {
	let hash = 0;

	for (let index = 0; index < pathname.length; index += 1) {
		hash = (hash * 31 + pathname.charCodeAt(index)) >>> 0;
	}

	return srcFor(hash % LOGO_COUNT);
}

/**
 * @param {string} src
 */
export function isDarkLogo(src) {
	const match = src.match(/logo_(\d+)\.webp$/);
	return match ? DARK_LOGOS.has(Number(match[1])) : false;
}

/**
 * Pick a random logo variant, optionally excluding the current one so that two
 * clicks in a row always show a different face.
 *
 * @param {string} [exclude]
 */
export function randomLogoSrc(exclude) {
	let src;
	do {
		src = srcFor(Math.floor(Math.random() * LOGO_COUNT));
	} while (src === exclude);

	return src;
}
