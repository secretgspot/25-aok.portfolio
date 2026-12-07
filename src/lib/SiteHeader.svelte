<script>
	import Logo from '#lib/Logo.svelte';
	import Settings from '#lib/Settings.svelte';
	import { sound } from '#lib/audio.js';
	import { buzz } from '#lib/vibrate.js';
</script>

<header class="site-header">
	<div class="shell header-inner">
		<div class="brand">
			<Logo size={68} />
		</div>

		<div class="header-end">
			<nav aria-label="Primary">
				<a href="/#work" use:sound={'swipe'} use:buzz={'swipe'}>Work</a>
				<a href="/#about" use:sound={'swipe'} use:buzz={'swipe'}>About</a>
				<a href="/#contact" use:sound={'swipe'} use:buzz={'swipe'}>Contact</a>
			</nav>

			<button
				type="button"
				class="settings-trigger"
				popovertarget="site-settings"
				aria-label="Appearance and sound settings"
				title="Appearance and sound settings"
				use:sound={'tick'}
				use:buzz={'tick'}>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path d="M4 7h10M18 7h2M4 17h2M10 17h10M4 12h4M12 12h8" />
					<circle cx="16" cy="7" r="2" />
					<circle cx="8" cy="17" r="2" />
					<circle cx="10" cy="12" r="1.5" />
				</svg>
			</button>
		</div>
	</div>

	<Settings />
</header>

<style>
	.header-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--size-4);
		padding-block: var(--size-3);
	}

	.brand {
		display: flex;
		align-items: center;
	}

	.header-end {
		display: flex;
		align-items: center;
		gap: clamp(0.75rem, 2vw, 1.5rem);
	}

	nav {
		display: flex;
		align-items: center;
		gap: clamp(0.75rem, 1.8vw, 1.35rem);
	}

	nav a {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		color: var(--text-2);
		font-size: 0.9rem;
		text-decoration: none;
		text-underline-offset: 0.35em;
		transition: color 0.2s;
	}

	nav a:hover {
		color: var(--text-1);
		text-decoration: underline;
		text-decoration-color: var(--accent);
		text-decoration-thickness: 1px;
	}

	.settings-trigger {
		display: grid;
		place-items: center;
		inline-size: 2.75rem;
		block-size: 2.75rem;
		padding: 0;
		border: 1px solid var(--line-strong);
		border-radius: 2px;
		background: transparent;
		color: var(--text-2);
		cursor: pointer;
		transition:
			color 0.2s,
			border-color 0.2s;
	}

	.settings-trigger:hover {
		border-color: var(--accent);
		color: var(--text-1);
	}

	.settings-trigger svg {
		inline-size: 1.05rem;
		block-size: 1.05rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
	}

	@media (max-width: 34rem) {
		nav {
			gap: 0.8rem;
		}

		nav a {
			font-size: 0.85rem;
		}
	}

	@media (max-width: 22rem) {
		.header-end {
			gap: 0.5rem;
		}

		nav {
			gap: 0.55rem;
		}

		nav a {
			font-size: 0.8rem;
		}
	}
</style>
