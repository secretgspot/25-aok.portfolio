<script>
	import Screenshot from '#lib/Screenshot.svelte';
	import { primaryScreenshot } from '#lib/projects.js';

	/**
	 * @type {{
	 *   project: import('#lib/projects.js').Project,
	 *   priority?: boolean,
	 *   phone?: boolean,
	 *   vt?: boolean
	 * }}
	 */
	let { project, priority = false, phone = true, vt = true } = $props();

	const desktop = $derived(primaryScreenshot(project));
	const mobile = $derived(project.screenshots.mobile);
	const alt = $derived(desktop?.alt ?? `${project.title} website`);
</script>

<div
	class="frame"
	style={vt ? `view-transition-name: project-${project.slug}` : undefined}>
	<div class="glass">
		{#if desktop}
			<div class="screen">
				<Screenshot
					image={desktop}
					{alt}
					sizes="(min-width: 64rem) 56vw, 100vw"
					loading={priority ? 'eager' : 'lazy'}
					fetchpriority={priority ? 'high' : 'auto'} />
			</div>
		{:else}
			<div class="fallback">
				<span class="logo-tile">
					<img
						class="project-mark"
						class:lift={project.darkMark}
						src={project.logo}
						alt=""
						width="48"
						height="48" />
				</span>
				<span>{project.title}</span>
			</div>
		{/if}

		{#if phone && mobile}
			<div class="phone" aria-hidden="true">
				<Screenshot image={mobile} alt="" sizes="120px" loading="lazy" />
			</div>
		{/if}
	</div>
</div>

<style>
	.frame {
		position: relative;
	}

	.glass {
		position: relative;
		padding: 6px;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-plate);
		background: var(--page-2);
		box-shadow:
			0 2px 0 rgb(255 255 255 / 0.04) inset,
			0 28px 60px -34px rgb(0 0 0 / 0.8);
	}

	/* A soft sheet of glass over the capture. */
	.glass::after {
		content: '';
		position: absolute;
		inset: 6px;
		border-radius: 1px;
		background: linear-gradient(
			145deg,
			rgb(255 255 255 / 0.16),
			rgb(255 255 255 / 0.02) 28%,
			transparent 55%
		);
		pointer-events: none;
	}

	.screen {
		inline-size: 100%;
		overflow: hidden;
		border-radius: 1px;
		background: var(--ink);
	}

	.screen :global(img) {
		inline-size: 100%;
		block-size: auto;
		object-fit: cover;
		object-position: top center;
		scale: var(--shot-zoom, 1);
		transition: scale 0.45s var(--ease-out-3);
	}

	.phone {
		position: absolute;
		inset-inline-end: 4%;
		inset-block-end: 4%;
		inline-size: 19%;
		overflow: hidden;
		border: 4px solid var(--ink);
		border-radius: 12px;
		background: var(--ink);
		box-shadow: 0 18px 34px -14px rgb(0 0 0 / 0.75);
	}

	.phone :global(img) {
		inline-size: 100%;
		block-size: auto;
		object-fit: cover;
		object-position: top center;
	}

	.fallback {
		display: grid;
		place-content: center;
		justify-items: center;
		gap: var(--size-3);
		aspect-ratio: 16 / 10;
		background:
			radial-gradient(
				circle at 50% 30%,
				color-mix(in oklab, var(--accent) 16%, transparent),
				transparent 60%
			),
			var(--page-2);
		color: var(--text-2);
		font-family: var(--font-display);
		font-size: 1.4rem;
	}

	@media (max-width: 30rem) {
		.phone {
			inline-size: 24%;
			border-width: 3px;
			border-radius: 9px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.screen :global(img) {
			transition: none;
		}
	}
</style>
