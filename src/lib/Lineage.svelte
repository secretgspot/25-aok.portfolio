<script>
	/** @type {{ project: import('#lib/projects.js').Project }} */
	let { project } = $props();

	const lineage = $derived(project.lineage ?? null);
</script>

{#if lineage && lineage.entries.length > 1}
	<section class="lineage shell" aria-labelledby="lineage-title">
		<header class="lineage-head">
			<div class="lineage-rail">
				<p class="kicker">{lineage.eyebrow ?? 'Lineage'}</p>
				<h2 id="lineage-title">{lineage.title ?? 'How it got here.'}</h2>
			</div>
			{#if lineage.intro}
				<p class="lineage-intro">{lineage.intro}</p>
			{/if}
		</header>

		<ol class="lineage-track">
			{#each lineage.entries as entry, index (`${entry.year}-${entry.name}-${index}`)}
				{@const years = entry.year.split(/[–—-]/)}
				<li class="lineage-entry">
					<div class="entry-rail">
						<span class="entry-year" class:is-range={years.length === 2}>
							{#if years.length === 2}
								<span>{years[0]}</span>
								<span class="year-rule" aria-hidden="true"></span>
								<span class="sr-only">to</span>
								<span>{years[1]}</span>
							{:else}
								{entry.year}
							{/if}
						</span>
						<span class="entry-platform">{entry.platform}</span>
					</div>

					<div class="entry-media">
						{#if entry.image}
							<img
								class="entry-shot"
								src={entry.image}
								alt={entry.alt ?? `${entry.name} in ${entry.year}`}
								width="1280"
								height="800"
								loading="lazy"
								decoding="async" />
						{:else if entry.mark}
							<img
								class="entry-relic"
								class:invert={entry.invertOnDark}
								src={entry.mark}
								alt={entry.alt ?? `${entry.name} mark`}
								width="512"
								height="512"
								loading="lazy"
								decoding="async" />
						{:else}
							<span class="entry-numeral" aria-hidden="true">{entry.year}</span>
						{/if}
					</div>

					<div class="entry-body">
						<h3>{entry.name}</h3>
						{#if entry.note}
							<p class="entry-note">{entry.note}</p>
						{/if}
						{#if entry.changes?.length}
							<ul class="entry-changes">
								{#each entry.changes as change}
									<li>{change}</li>
								{/each}
							</ul>
						{/if}
						{#if entry.kept}
							<p class="entry-kept"><span>Kept</span> {entry.kept}</p>
						{/if}
					</div>
				</li>
			{/each}
		</ol>
	</section>
{/if}

<style>
	.lineage {
		border-block-start: 1px solid var(--line);
		padding-block: clamp(2.5rem, 6vw, 5rem) clamp(2rem, 4vw, 3rem);
	}

	.lineage-head {
		display: grid;
		grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
		gap: clamp(2.5rem, 7vw, 6rem);
		align-items: end;
		margin-block-end: clamp(1.5rem, 3vw, 2.5rem);
	}

	.lineage-rail {
		display: grid;
		gap: var(--size-2);
		align-content: start;
	}

	.lineage-rail h2 {
		max-inline-size: 14ch;
		font-size: clamp(2rem, 1.4rem + 2vw, 3rem);
		line-height: 1.02;
	}

	.lineage-intro {
		max-inline-size: 56ch;
		color: var(--text-2);
		font-size: clamp(0.98rem, 0.94rem + 0.2vw, 1.08rem);
		line-height: 1.6;
	}

	.lineage-track {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Each era is a row: year and stack, a real capture, then the documented shift. */
	.lineage-entry {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1.05fr) minmax(0, 0.95fr);
		gap: clamp(1.25rem, 3vw, 3rem);
		padding-block: clamp(1.5rem, 3vw, 2.5rem);
		border-block-start: 1px solid var(--line-strong);
		align-items: start;
	}

	.entry-rail {
		display: grid;
		gap: 0.4rem;
		align-content: start;
	}

	.entry-year {
		color: var(--text-1);
		font-family: var(--font-display);
		font-size: clamp(1.55rem, 1.2rem + 1vw, 2.1rem);
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	/* A range stacks its two years so the rail stays narrow. */
	.entry-year.is-range {
		display: grid;
		justify-items: start;
		gap: 0.08em;
		line-height: 1.05;
	}

	.year-rule {
		inline-size: 1.15em;
		block-size: 1px;
		margin-block: 0.16em;
		background: var(--line-strong);
	}

	.sr-only {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.entry-platform {
		color: var(--text-2);
		font-size: 0.66rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		line-height: 1.45;
		text-transform: uppercase;
	}

	.entry-media {
		position: relative;
		overflow: hidden;
		aspect-ratio: 16 / 10;
		border: 1px solid var(--line);
		background: var(--page-2);
	}

	.entry-shot,
	.entry-relic {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		block-size: 100%;
	}

	.entry-shot {
		object-fit: cover;
		object-position: top center;
	}

	.entry-relic {
		padding: 12%;
		object-fit: contain;
	}

	.entry-numeral {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: var(--line-strong);
		font-family: var(--font-display);
		font-size: clamp(3rem, 8vw, 5rem);
		line-height: 1;
	}

	.entry-body {
		display: grid;
		gap: 0.8rem;
		align-content: start;
	}

	.entry-body h3 {
		font-family: var(--font-display);
		font-size: clamp(1.45rem, 1.15rem + 1vw, 2rem);
		line-height: 1.05;
	}

	.entry-note {
		max-inline-size: 46ch;
		color: var(--text-2);
		font-size: 0.94rem;
		line-height: 1.55;
	}

	.entry-changes {
		display: grid;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.entry-changes li {
		position: relative;
		padding-inline-start: 0.95rem;
		color: var(--text-2);
		font-size: 0.84rem;
		line-height: 1.5;
	}

	.entry-changes li::before {
		position: absolute;
		inset-block-start: 0.58em;
		inset-inline-start: 0;
		inline-size: 4px;
		block-size: 4px;
		background: var(--accent-deep);
		content: '';
	}

	.entry-kept {
		margin-block-start: 0.1rem;
		padding-block-start: 0.7rem;
		border-block-start: 1px solid var(--line);
		color: var(--text-2);
		font-size: 0.8rem;
		line-height: 1.5;
	}

	.entry-kept span {
		margin-inline-end: 0.4rem;
		color: var(--text-1);
		font-size: 0.64rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	/* The early brush marks are black; invert their lightness on ink, keep the flag. */
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .invert {
			filter: invert(1) hue-rotate(180deg);
		}
	}

	:global(:root[data-theme='dark']) .invert {
		filter: invert(1) hue-rotate(180deg);
	}

	@media (max-width: 60rem) {
		.lineage-entry {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.25rem;
		}

		.entry-rail {
			display: flex;
			align-items: baseline;
			justify-content: space-between;
			gap: 1rem;
		}

		.entry-year.is-range {
			display: flex;
			align-items: center;
			gap: 0.4em;
		}

		.year-rule {
			inline-size: 0.65em;
			margin-block: 0;
		}

		.entry-media,
		.entry-body {
			grid-column: 1;
		}
	}

	@media (max-width: 52rem) {
		.lineage-head {
			grid-template-columns: 1fr;
			gap: var(--size-4);
		}

		.lineage-rail h2 {
			max-inline-size: 18ch;
		}

		.lineage-intro {
			max-inline-size: 60ch;
		}
	}

	@media (max-width: 40rem) {
		.lineage-entry {
			gap: 1rem;
		}

		.entry-year {
			font-size: 1.5rem;
		}
	}
</style>
