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
					<p class={['entry-date', { 'is-range': years.length === 2 }]}>
						{#if years.length === 2}
							<span>{years[0]}</span>
							<span class="year-rule" aria-hidden="true"></span>
							<span><span class="sr-only">to </span>{years[1]}</span>
						{:else}
							<span>{entry.year}</span>
						{/if}
					</p>

					<div class="entry-marker" aria-hidden="true"><span></span></div>

					<div class="entry-body">
						<div class="entry-head">
							<h3>{entry.name}</h3>
							<p class="entry-platform">{entry.platform}</p>
						</div>

						{#if entry.note}
							<p class="entry-note">{entry.note}</p>
						{/if}

						{#if entry.changes?.length}
							<ul class="entry-changes">
								{#each entry.changes as change (change)}
									<li>{change}</li>
								{/each}
							</ul>
						{/if}

						{#if entry.kept}
							<p class="entry-kept"><span>Carried forward</span>{entry.kept}</p>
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
		padding-block: clamp(2.5rem, 6vw, 5rem) clamp(2.5rem, 5vw, 4rem);
	}

	.lineage-head {
		display: grid;
		grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
		gap: clamp(2.5rem, 7vw, 6rem);
		align-items: end;
		margin-block-end: clamp(2rem, 4vw, 3rem);
	}

	.lineage-rail {
		display: grid;
		gap: var(--size-2);
		align-content: start;
	}

	.lineage-rail h2 {
		max-inline-size: 13ch;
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
		border-block-start: 1px solid var(--line-strong);
	}

	.lineage-entry {
		--pad: clamp(1.75rem, 3.2vw, 2.75rem);
		--dot-y: calc(var(--pad) + 0.78rem);
		display: grid;
		grid-template-columns: minmax(4.25rem, 5.5rem) 2.25rem minmax(0, 1fr);
		grid-template-areas: 'date marker body';
		border-block-start: 1px solid var(--line);
	}

	.lineage-entry:first-child {
		border-block-start: 0;
	}

	.entry-date {
		grid-area: date;
		padding-block: var(--pad);
		color: var(--text-1);
		font-family: var(--font-display);
		font-size: clamp(1.05rem, 0.95rem + 0.55vw, 1.42rem);
		font-variant-numeric: tabular-nums;
		line-height: 1.15;
		text-align: end;
	}

	.entry-date.is-range {
		display: grid;
		align-content: start;
		justify-items: end;
		gap: 0.1em;
	}

	.lineage-entry:last-child .entry-date {
		font-style: italic;
	}

	.year-rule {
		inline-size: 0.9em;
		block-size: 1px;
		margin-block: 0.2em;
		background: var(--line-strong);
	}

	/* The rule is one continuous line; each marker column draws its own segment. */
	.entry-marker {
		position: relative;
		grid-area: marker;
		align-self: stretch;
	}

	.entry-marker::before {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 50%;
		inline-size: 1px;
		background: var(--line);
		translate: -50% 0;
		content: '';
	}

	.lineage-entry:first-child .entry-marker::before {
		inset-block-start: var(--dot-y);
	}

	.lineage-entry:last-child .entry-marker::before {
		inset-block-end: calc(100% - var(--dot-y));
	}

	.entry-marker > span {
		position: absolute;
		inset-block-start: var(--dot-y);
		inset-inline-start: 50%;
		inline-size: 0.5rem;
		block-size: 0.5rem;
		border: 1px solid var(--accent-deep);
		border-radius: 50%;
		background: var(--page);
		box-shadow: 0 0 0 4px var(--page);
		translate: -50% -50%;
	}

	.lineage-entry:last-child .entry-marker > span {
		border-color: var(--text-1);
		background: var(--text-1);
	}

	.entry-body {
		display: grid;
		gap: 0.9rem;
		align-content: start;
		grid-area: body;
		padding-block: var(--pad);
		padding-inline-start: clamp(0.75rem, 2vw, 1.5rem);
	}

	.entry-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 0.9rem;
	}

	.entry-head h3 {
		font-family: var(--font-display);
		font-size: clamp(1.5rem, 1.2rem + 1vw, 2.05rem);
		font-weight: 500;
		letter-spacing: -0.01em;
		line-height: 1.08;
	}

	.entry-platform {
		color: var(--text-2);
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		line-height: 1.4;
		text-transform: uppercase;
	}

	.entry-note {
		max-inline-size: 60ch;
		color: var(--text-1);
		font-size: clamp(1.02rem, 0.98rem + 0.2vw, 1.14rem);
		line-height: 1.6;
	}

	.entry-changes {
		display: grid;
		gap: 0.55rem;
		max-inline-size: 66ch;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.entry-changes li {
		position: relative;
		padding-inline-start: 1.1rem;
		color: var(--text-2);
		font-size: 0.92rem;
		line-height: 1.6;
	}

	.entry-changes li::before {
		position: absolute;
		inset-block-start: 0.7em;
		inset-inline-start: 0;
		inline-size: 0.55rem;
		block-size: 1px;
		background: var(--accent-deep);
		content: '';
	}

	.entry-kept {
		display: grid;
		grid-template-columns: minmax(0, 8rem) minmax(0, 1fr);
		align-items: baseline;
		gap: 0.35rem 1rem;
		max-inline-size: 66ch;
		margin-block-start: 0.2rem;
		padding-block-start: 0.8rem;
		border-block-start: 1px solid var(--line);
		color: var(--text-2);
		font-size: 0.9rem;
		line-height: 1.55;
	}

	.entry-kept span {
		color: var(--text-1);
		font-size: 0.66rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.sr-only {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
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

		.lineage-entry {
			--pad: 1.6rem;
			--dot-y: calc(var(--pad) + 0.5rem);
			grid-template-columns: 1.4rem minmax(0, 1fr);
			grid-template-areas:
				'marker date'
				'marker body';
			row-gap: 0.35rem;
		}

		.entry-date {
			padding-block: var(--pad) 0;
			font-size: 1.15rem;
			text-align: start;
		}

		.entry-date.is-range {
			display: flex;
			align-items: center;
			gap: 0.4em;
		}

		.year-rule {
			inline-size: 0.65em;
			margin-block: 0;
		}

		.entry-body {
			padding-block: 0.1rem var(--pad);
			padding-inline-start: 0;
		}

		.entry-kept {
			grid-template-columns: 1fr;
			gap: 0.3rem;
		}
	}

	@media (max-width: 30rem) {
		.entry-note {
			font-size: 1rem;
		}

		.entry-changes li {
			font-size: 0.88rem;
		}
	}
</style>
