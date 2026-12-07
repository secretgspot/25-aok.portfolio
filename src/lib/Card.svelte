<script>
	import ProjectFrame from '#lib/ProjectFrame.svelte';
	import { sound } from '#lib/audio.js';
	import { buzz } from '#lib/vibrate.js';

	/** @type {{ project: import('#lib/projects.js').Project, index: number }} */
	let { project, index } = $props();

	const details = $derived(project.details ?? {});
	const flip = $derived(index % 2 === 1);
	const number = $derived(String(index + 1).padStart(2, '0'));

	/** @type {{ fine: boolean, reduced: boolean } | null} */
	let capabilities = null;

	function caps() {
		if (!capabilities) {
			capabilities = {
				fine: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
				reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches
			};
		}

		return capabilities;
	}

	/** @param {PointerEvent} event */
	function onPointerMove(event) {
		if (!caps().fine || caps().reduced) return;

		const el = /** @type {HTMLElement} */ (event.currentTarget);
		const rect = el.getBoundingClientRect();

		el.style.setProperty('--mx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
		el.style.setProperty('--my', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
	}

	/** @param {PointerEvent} event */
	function onPointerLeave(event) {
		const el = /** @type {HTMLElement} */ (event.currentTarget);
		el.style.removeProperty('--mx');
		el.style.removeProperty('--my');
	}
</script>

<a
	class="plate"
	class:flip
	href="/{project.slug}"
	aria-label="View {project.title}"
	onpointermove={onPointerMove}
	onpointerleave={onPointerLeave}
	use:sound={'card'}
	use:buzz={'basic'}>
	<div class="plate-frame">
		<ProjectFrame {project} />
	</div>

	<div class="plate-body">
		<p class="plate-index">
			<span>{number}</span>
			<span class="plate-kind">{details.kind ?? 'Selected work'}</span>
		</p>

		<div class="plate-title">
			<span class="logo-tile">
				<img
					class="project-mark"
					class:lift={project.darkMark}
					src={project.logo}
					alt=""
					width="48"
					height="48"
					loading="lazy"
					decoding="async" />
			</span>
			<h2>{project.title}</h2>
		</div>

		<p class="plate-summary">{project.summary}</p>

		<div class="plate-foot">
			<span class="tech">
				{details.technologies?.join(' · ') ?? 'Web build'}
			</span>
			<span class="link-arrow">View case study <span aria-hidden="true">→</span></span>
		</div>
	</div>
</a>

<style>
	.plate {
		display: grid;
		grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
		gap: clamp(2rem, 6vw, 5.5rem);
		align-items: center;
		padding-block: clamp(2.75rem, 6vw, 5.5rem);
		color: inherit;
		text-decoration: none;
	}

	.plate.flip .plate-frame {
		order: 2;
	}

	.plate-frame {
		position: relative;
		transition: translate 0.35s var(--ease-out-3);
	}

	/* The spotlight follows the pointer instead of tilting the card. */
	.plate-frame::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--radius-plate);
		background: radial-gradient(
			circle at var(--mx, 50%) var(--my, 50%),
			rgb(255 255 255 / 0.16),
			transparent 58%
		);
		opacity: 0;
		transition: opacity 0.3s var(--ease-out-3);
		pointer-events: none;
	}

	.plate-body {
		display: grid;
		gap: var(--size-3);
		max-inline-size: 34rem;
	}

	.plate-index {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--size-3);
		padding-block-end: var(--size-2);
		color: var(--accent-deep);
		font-size: 0.82rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.08em;
	}

	.plate-kind {
		color: var(--text-2);
		font-weight: 500;
		letter-spacing: 0.02em;
	}

	.plate-title {
		display: flex;
		align-items: center;
		gap: var(--size-3);
	}

	.plate-title h2 {
		font-size: clamp(1.9rem, 1.3rem + 2.2vw, 3rem);
	}

	.plate-summary {
		color: var(--text-2);
		font-size: 1.05rem;
	}

	.plate-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--size-3);
		margin-block-start: var(--size-2);
		padding-block-start: var(--size-3);
	}

	.tech {
		color: var(--text-2);
		font-size: 0.85rem;
		letter-spacing: 0.02em;
	}

	.link-arrow {
		color: var(--text-1);
		font-size: 0.95rem;
	}

	.link-arrow span {
		color: var(--accent-deep);
	}

	@media (hover: hover) and (pointer: fine) {
		.plate:hover .plate-frame {
			translate: 0 -5px;
		}

		.plate:hover .plate-frame::after {
			opacity: 1;
		}

		.plate:hover .link-arrow span {
			translate: 4px 0;
		}
	}

	.plate:focus-visible {
		outline: 2px solid var(--focus);
		outline-offset: 8px;
	}

	@media (max-width: 58rem) {
		.plate,
		.plate.flip {
			grid-template-columns: 1fr;
			gap: var(--size-5);
		}

		.plate.flip .plate-frame {
			order: 0;
		}

		.plate-body {
			max-inline-size: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.plate-frame,
		.plate-frame::after {
			transition: none;
		}
	}
</style>
