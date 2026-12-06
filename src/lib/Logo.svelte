<script>
	import { page } from '$app/state';
	import { sound } from '#lib/audio.js';
	import { isDarkLogo, logoSrcFor, randomLogoSrc } from '#lib/logo.js';
	import { buzz } from '#lib/vibrate.js';

	/** @type {{ size?: number }} */
	let { size = 40 } = $props();

	// First paint is deterministic (a hash of the pathname) so server and client agree.
	const baseSrc = $derived(logoSrcFor(page.url.pathname));

	/** @type {{ path: string, src: string } | null} */
	let shuffled = $state(null);

	// Every click swaps in a new random face; navigating to another page resets it.
	const src = $derived.by(() => {
		const current = shuffled;
		return current && current.path === page.url.pathname ? current.src : baseSrc;
	});
	const dark = $derived(isDarkLogo(src));

	function shuffle() {
		shuffled = { path: page.url.pathname, src: randomLogoSrc(src) };
	}

	/** @param {MouseEvent} event */
	function onClick(event) {
		// On the home page the mark is an easter egg; elsewhere it is the way home.
		if (page.url.pathname === '/') {
			event.preventDefault();
			shuffle();
		}
	}
</script>

<a
	class="logo"
	href="/"
	style="--logo-size: {size}px"
	title={page.url.pathname === '/' ? 'Click for another mark' : 'AOK — home'}
	onclick={onClick}
	use:sound={'logo'}
	use:buzz={'logo'}>
	<img class:lift={dark} {src} alt="" width="93" height="93" decoding="async" fetchpriority="low" />
	<span class="visually-hidden">AOK — Design &amp; development</span>
</a>

<style>
	.logo {
		display: block;
		inline-size: var(--logo-size);
		block-size: var(--logo-size);
		padding: 0;
		border: none;
		background: transparent;
		text-decoration: none;
		cursor: pointer;
		transition: rotate 0.3s var(--ease-out-3);
	}

	.logo:hover {
		rotate: -4deg;
	}

	img {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: contain;
		/* The marks are mostly light, so deepen them to read on bone. */
		filter: brightness(0.42);
	}

	/* On ink the original light marks already read; just lift them a touch. */
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .logo img {
			filter: brightness(1.1);
		}
	}

	:global(:root[data-theme='dark']) .logo img {
		filter: brightness(1.1);
	}

	/* Dark marks need a little lift on ink; no shadow, no tile. */
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .logo img.lift {
			filter: brightness(1.6) saturate(1.05);
		}
	}

	:global(:root[data-theme='dark']) .logo img.lift {
		filter: brightness(1.6) saturate(1.05);
	}

	.logo:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 3px;
		border-radius: 2px;
	}
</style>
