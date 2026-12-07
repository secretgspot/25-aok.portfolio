<script>
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import '@fontsource-variable/alegreya/wght.css';
	import '@fontsource-variable/alegreya/wght-italic.css';
	import '@fontsource/alegreya-sans/latin-400.css';
	import '@fontsource/alegreya-sans/latin-400-italic.css';
	import '@fontsource/alegreya-sans/latin-500.css';
	import '@fontsource/alegreya-sans/latin-700.css';
	import 'open-props/style';
	import favicon from '#lib/assets/favicon.png';
	import SiteFooter from '#lib/SiteFooter.svelte';
	import SiteHeader from '#lib/SiteHeader.svelte';
	import { sound, unlockAudio } from '#lib/audio.js';
	import { settings } from '#lib/feedback.svelte.js';
	import { buzz } from '#lib/vibrate.js';

	let { children } = $props();

	// Safari/iOS only start Web Audio inside a gesture. If sound was left on,
	// arm the context on the first interaction anywhere in the page.
	onMount(() => {
		if (!settings.sound) return;

		let armed = false;
		const unlock = () => {
			if (armed) return;
			armed = true;
			void unlockAudio();
		};

		window.addEventListener('pointerdown', unlock, { capture: true, once: true });
		window.addEventListener('keydown', unlock, { capture: true, once: true });

		return () => {
			window.removeEventListener('pointerdown', unlock, { capture: true });
			window.removeEventListener('keydown', unlock, { capture: true });
		};
	});

	onNavigate((navigation) => {
		if (
			typeof document.startViewTransition !== 'function' ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			return;
		}

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve(undefined);
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="apple-touch-icon" href={favicon} />
	<meta name="theme-color" content="#f2f4f6" media="(prefers-color-scheme: light)" />
	<meta name="theme-color" content="#030507" media="(prefers-color-scheme: dark)" />
</svelte:head>

<a class="skip-link" href="#main" use:sound={'tick'} use:buzz={'tick'}>Skip to content</a>

<SiteHeader />

<main id="main" tabindex="-1">
	{@render children?.()}
</main>

<SiteFooter />

<style>
	main:focus-visible {
		outline: none;
	}

	.skip-link {
		position: absolute;
		inset-block-start: -100%;
		inset-inline-start: var(--size-3);
		padding: var(--size-2) var(--size-3);
		border-radius: 2px;
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
		z-index: 100;
	}

	.skip-link:focus {
		inset-block-start: var(--size-2);
	}

	:global(::view-transition-group(*)) {
		animation-duration: 340ms;
		animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	:global(::view-transition-old(root)),
	:global(::view-transition-new(root)) {
		animation-duration: 220ms;
	}
</style>
