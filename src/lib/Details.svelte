<script>
	import { sound } from '#lib/audio.js';
	import { projects } from '#lib/projects.js';
	import { buzz } from '#lib/vibrate.js';

	/** @type {{ project: import('#lib/projects.js').Project }} */
	let { project } = $props();

	const details = $derived(project.details ?? {});
	const index = $derived(projects.findIndex((entry) => entry.slug === project.slug));
	const number = $derived(String(index + 1).padStart(2, '0'));
	const total = $derived(String(projects.length).padStart(2, '0'));
	const host = $derived(new URL(project.url).host);
</script>

<header class="case-head shell">
	<p class="kicker">{details.kind ?? 'Selected work'} <span>·</span> {number} / {total}</p>

	<div class="head-main">
		<div class="title-row">
			<img
				class="project-logo project-mark"
				class:lift={project.darkMark}
				src={project.logo}
				alt=""
				width="64"
				height="64"
				decoding="async" />
			<h1>{project.title}</h1>
		</div>

		<p class="lede">{project.summary}</p>
	</div>

	<dl class="meta">
		{#if details.role}
			<div><dt>Role</dt><dd>{details.role}</dd></div>
		{/if}
		{#if details.client}
			<div><dt>Client</dt><dd>{details.client}</dd></div>
		{/if}
		{#if details.technologies?.length}
			<div class="meta-stack">
				<dt>Stack</dt>
				<dd>{details.technologies.join(' · ')}</dd>
			</div>
		{/if}
		<div class="meta-live">
			<dt>Live</dt>
			<dd>
				<a
					href={project.url}
					target="_blank"
					rel="noopener noreferrer"
					use:sound={'click'}
					use:buzz={'click'}>{host} ↗</a>
			</dd>
		</div>
	</dl>
</header>

<style>
	.case-head {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(17rem, 0.5fr);
		gap: var(--size-4) clamp(2rem, 5vw, 4rem);
		align-items: end;
		padding-block: clamp(1.75rem, 4vw, 3.25rem) clamp(1.25rem, 2.5vw, 2rem);
	}

	.kicker {
		grid-column: 1 / -1;
	}

	.kicker span {
		color: var(--text-2);
	}

	.head-main {
		display: grid;
		gap: var(--size-3);
	}

	.title-row {
		display: flex;
		align-items: center;
		gap: clamp(1rem, 2.5vw, 2rem);
	}

	.project-logo {
		flex: none;
		inline-size: 3.25rem;
		block-size: 3.25rem;
		object-fit: contain;
	}

	h1 {
		font-size: clamp(2.8rem, 1.8rem + 4.2vw, 5.4rem);
		line-height: 0.96;
	}

	.lede {
		max-inline-size: 52ch;
		color: var(--text-2);
		font-size: clamp(1.1rem, 1rem + 0.4vw, 1.35rem);
		line-height: 1.5;
	}

	.meta {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--size-3) var(--size-4);
		margin: 0;
		padding-block-start: var(--size-3);
		align-content: end;
	}

	.meta div {
		display: grid;
		gap: 0.2rem;
		align-content: start;
	}

	.meta-stack,
	.meta-live {
		grid-column: 1 / -1;
	}

	dt {
		color: var(--text-2);
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	dd {
		margin: 0;
		font-size: 0.92rem;
	}

	.meta a {
		text-underline-offset: 0.18em;
	}

	@media (max-width: 62rem) {
		.case-head {
			grid-template-columns: 1fr;
			align-items: start;
		}

		.meta {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			max-inline-size: 40rem;
		}
	}

	@media (max-width: 46rem) {
		.title-row {
			flex-direction: column;
			align-items: flex-start;
			gap: 0.75rem;
		}
	}
</style>
