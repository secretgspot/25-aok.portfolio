<script>
	/** @type {{ project: import('#lib/projects.js').Project }} */
	let { project } = $props();

	const details = $derived(project.details ?? {});

	const movements = $derived(
		[
			{ key: 'brief', label: 'The brief', body: details.brief },
			{ key: 'approach', label: 'The decision', body: details.approach },
			{ key: 'built', label: 'The build', body: details.built },
			{ key: 'outcome', label: 'The result', body: details.outcome }
		].filter((movement) => movement.body)
	);

	const capabilities = $derived(details.capabilities ?? []);
</script>

{#if movements.length}
	<section class="story shell" aria-labelledby="story-title">
		<div class="story-rail">
			<p class="kicker">Case study</p>
			<h2 id="story-title">How it was built.</h2>
			<p class="story-note">
				{details.role ?? 'Design & development'} for {details.client ?? project.title}. The
				work below follows the same four movements for every project.
			</p>
		</div>

		<div class="movements">
			{#each movements as movement, index (movement.key)}
				<article class="movement" class:result={movement.key === 'outcome'}>
					<div class="movement-head">
						<span class="movement-index">{String(index + 1).padStart(2, '0')}</span>
						<h3>{movement.label}</h3>
					</div>
					<p>{movement.body}</p>
				</article>
			{/each}
		</div>
	</section>

	{#if capabilities.length}
		<section class="capabilities shell" aria-labelledby="capabilities-title">
			<header class="capabilities-head">
				<p class="kicker">In the build</p>
				<h2 id="capabilities-title">What it does.</h2>
			</header>
			<ul>
				{#each capabilities as capability (capability)}
					<li>{capability}</li>
				{/each}
			</ul>
		</section>
	{/if}
{/if}

<style>
	.story {
		display: grid;
		grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
		gap: clamp(2.5rem, 7vw, 6rem);
		padding-block: clamp(2.5rem, 6vw, 5rem) clamp(2rem, 4vw, 3rem);
	}

	.story-rail {
		display: grid;
		gap: var(--size-3);
		align-content: start;
	}

	.story-rail h2 {
		max-inline-size: 9ch;
		font-size: clamp(2.2rem, 1.5rem + 2.4vw, 3.4rem);
		line-height: 1;
	}

	.story-note {
		max-inline-size: 28ch;
		color: var(--text-2);
		font-size: 0.92rem;
		line-height: 1.55;
	}

	.movements {
		display: grid;
	}

	.movement {
		display: grid;
		gap: var(--size-3);
		padding-block: clamp(1.5rem, 3vw, 2.4rem);
		border-block-start: 1px solid var(--line);
	}

	.movement:first-child {
		padding-block-start: 0;
		border-block-start: 0;
	}

	.movement-head {
		display: flex;
		align-items: baseline;
		gap: var(--size-3);
	}

	.movement-index {
		color: var(--accent-deep);
		font-size: 0.72rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.12em;
	}

	.movement h3 {
		font-size: clamp(1.45rem, 1.2rem + 0.9vw, 1.9rem);
		line-height: 1.1;
	}

	.movement p {
		max-inline-size: 62ch;
		color: var(--text-2);
		font-size: clamp(1.02rem, 0.98rem + 0.18vw, 1.12rem);
		line-height: 1.65;
	}

	.movement.result p {
		color: var(--text-1);
		font-family: var(--font-display);
		font-size: clamp(1.35rem, 1.15rem + 0.8vw, 1.75rem);
		line-height: 1.35;
	}

	.capabilities {
		display: grid;
		grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
		gap: clamp(2.5rem, 7vw, 6rem);
		padding-block: clamp(2rem, 4vw, 3rem) clamp(3rem, 6vw, 5rem);
		border-block-start: 1px solid var(--line);
	}

	.capabilities-head {
		display: grid;
		gap: var(--size-2);
		align-content: start;
	}

	.capabilities-head h2 {
		font-size: clamp(1.6rem, 1.3rem + 1.2vw, 2.2rem);
	}

	.capabilities ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.capabilities li {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		padding-block: 0.8rem;
		border-block-end: 1px solid var(--line);
		color: var(--text-1);
		font-size: 0.98rem;
	}

	.capabilities li:nth-child(odd) {
		padding-inline-end: var(--size-4);
	}

	.capabilities li:nth-child(even) {
		padding-inline-start: var(--size-4);
		border-inline-start: 1px solid var(--line);
	}

	.capabilities li::before {
		content: '+';
		color: var(--accent-deep);
		font-weight: 700;
		line-height: 1;
	}

	@media (min-width: 62rem) {
		.story-rail {
			position: sticky;
			inset-block-start: 2rem;
		}
	}

	@media (max-width: 52rem) {
		.story,
		.capabilities {
			grid-template-columns: 1fr;
			gap: var(--size-5);
		}

		.story-rail h2 {
			max-inline-size: 14ch;
		}

		.story-note {
			max-inline-size: 44ch;
		}
	}

	@media (max-width: 34rem) {
		.capabilities ul {
			grid-template-columns: 1fr;
		}

		.capabilities li:nth-child(odd),
		.capabilities li:nth-child(even) {
			padding-inline: 0;
			border-inline-start: 0;
		}
	}
</style>
