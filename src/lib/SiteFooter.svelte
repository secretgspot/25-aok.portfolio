<script>
	import { sound } from '#lib/audio.js';
	import { site } from '#lib/site.js';
	import LocalTime from '#lib/LocalTime.svelte';
	import { buzz } from '#lib/vibrate.js';
</script>

<footer class="site-footer">
	<div class="shell footer-inner">
		<p class="footer-place">
			<span class="dot" aria-hidden="true"></span>
			{site.location} · <LocalTime />
		</p>

		<a class="footer-top" href="#main" use:sound={'swipe'} use:buzz={'swipe'}>Back to top ↑</a>
	</div>
</footer>

<style>
	.site-footer {
		margin-block-start: clamp(4rem, 8vw, 8rem);
	}

	.footer-inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--size-2) var(--size-4);
		padding-block: var(--size-4) var(--size-6);
		color: var(--text-2);
		font-size: 0.82rem;
	}

	.footer-place {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-variant-numeric: tabular-nums;
	}

	.dot {
		inline-size: 0.4rem;
		block-size: 0.4rem;
		border-radius: 50%;
		background: var(--color-green);
	}

	.footer-top {
		color: var(--text-2);
		text-decoration: none;
		text-underline-offset: 0.25em;
		transition: color 0.2s;
	}

	.footer-top:hover {
		color: var(--text-1);
		text-decoration: underline;
		text-decoration-color: var(--accent);
	}
</style>
