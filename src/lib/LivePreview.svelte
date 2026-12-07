<script>
	import { tick } from 'svelte';
	import ProjectFrame from '#lib/ProjectFrame.svelte';
	import { sound } from '#lib/audio.js';
	import { buzz } from '#lib/vibrate.js';

	/**
	 * @type {{
	 *   project: import('#lib/projects.js').Project,
	 *   priority?: boolean
	 * }}
	 */
	let { project, priority = false } = $props();

	const host = $derived(new URL(project.url).host);
	const devices = [
		{ id: 'desktop', label: 'Desktop' },
		{ id: 'tablet', label: 'Tablet' },
		{ id: 'mobile', label: 'Mobile' }
	];

	let loaded = $state(false);
	let loading = $state(true);
	/** @type {'desktop' | 'tablet' | 'mobile'} */
	let device = $state('desktop');
	/** @type {HTMLButtonElement | undefined} */
	let playButton = $state();
	/** @type {HTMLButtonElement | undefined} */
	let closeButton = $state();

	async function openPreview() {
		loading = true;
		loaded = true;
		await tick();
		closeButton?.focus();
	}

	async function closePreview() {
		loaded = false;
		loading = true;
		await tick();
		playButton?.focus();
	}
</script>

<section class="live shell" aria-labelledby="live-title">
	<header class="live-head">
		<div class="live-intro">
			<p class="kicker">Live instance</p>
			<h2 id="live-title">The site, running.</h2>
		</div>
		<p class="live-note">
			Open the build without leaving this page. Switch between desktop, tablet, and phone to see
			how it holds together.
		</p>
	</header>

	{#if !loaded}
		<div class="facade">
			<ProjectFrame project={project} priority={priority} />

			<div class="facade-bar">
				<div class="facade-copy">
					<p class="facade-status"><span class="pulse" aria-hidden="true"></span> Live</p>
					<p class="facade-host">{host}</p>
				</div>
				<button
					type="button"
					class="btn play"
					bind:this={playButton}
					onclick={openPreview}
					use:sound={'live_instance'}
					use:buzz={'live_instance'}>
					Open live preview <span aria-hidden="true">↗</span>
				</button>
			</div>
		</div>
	{:else}
		<div class="toolbar">
			<fieldset class="devices">
				<legend class="visually-hidden">Preview size</legend>
				{#each devices as option (option.id)}
					<label>
						<input
							type="radio"
							name="preview-size"
							value={option.id}
							bind:group={device}
							use:sound={'tick'}
							use:buzz={'tick'} />
						<span>{option.label}</span>
					</label>
				{/each}
			</fieldset>

			<button
				type="button"
				class="close-preview"
				bind:this={closeButton}
				onclick={closePreview}
				use:sound={'close'}
				use:buzz={'close'}>
				Close preview
			</button>
		</div>

		<div class="stage" data-device={device}>
			{#if loading}
				<p class="loading" aria-live="polite">Loading the live site…</p>
			{/if}
			<iframe
				src={project.url}
				title="{project.title} — live site preview"
				loading="lazy"
				referrerpolicy="strict-origin-when-cross-origin"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				onload={() => (loading = false)}></iframe>
		</div>
	{/if}
</section>

<style>
	.live {
		padding-block: clamp(1.25rem, 2.5vw, 2.25rem) clamp(2.5rem, 5vw, 4rem);
	}

	.live-head {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--size-3) clamp(2rem, 5vw, 4rem);
		padding-block-end: var(--size-4);
	}

	.live-intro {
		display: grid;
		gap: var(--size-1);
	}

	.live-head h2 {
		font-size: clamp(1.9rem, 1.4rem + 2vw, 2.8rem);
	}

	.live-note {
		max-inline-size: 34ch;
		color: var(--text-2);
		font-size: 0.95rem;
		line-height: 1.55;
	}

	.facade {
		display: grid;
		gap: var(--size-3);
	}

	.facade-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--size-3);
		padding-block-start: var(--size-3);
		border-block-start: 1px solid var(--line);
	}

	.facade-copy {
		display: grid;
		gap: 0.15rem;
	}

	.facade-status {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--text-2);
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.pulse {
		inline-size: 0.4rem;
		block-size: 0.4rem;
		border-radius: 50%;
		background: var(--color-green);
		box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-green) 18%, transparent);
	}

	.facade-host {
		color: var(--text-1);
		font-size: 0.95rem;
		font-weight: 600;
	}

	.play {
		min-block-size: 2.9rem;
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--size-3);
		margin-block-end: var(--size-3);
	}

	.devices {
		display: flex;
		gap: 2px;
		margin: 0;
		padding: 2px;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-plate);
	}

	.devices label {
		position: relative;
		cursor: pointer;
	}

	.devices input {
		position: absolute;
		opacity: 0;
	}

	.devices span {
		display: grid;
		place-items: center;
		min-block-size: 2.5rem;
		padding: 0.45rem 0.9rem;
		border-radius: 1px;
		color: var(--text-2);
		font-size: 0.85rem;
	}

	.devices input:checked + span {
		background: var(--text-1);
		color: var(--page);
	}

	.devices input:focus-visible + span {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.close-preview {
		min-block-size: 2.5rem;
		padding: 0.45rem 0.2rem;
		border: 0;
		border-block-end: 1px solid var(--line-strong);
		background: none;
		color: var(--text-2);
		font-size: 0.85rem;
		cursor: pointer;
	}

	.close-preview:hover {
		border-color: var(--accent);
		color: var(--text-1);
	}

	.stage {
		position: relative;
		display: flex;
		justify-content: center;
		block-size: min(78dvh, 760px);
		overflow: hidden;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius-plate);
		background: var(--ink);
	}

	.stage iframe {
		inline-size: 100%;
		block-size: 100%;
		border: 0;
		background: transparent;
	}

	.stage[data-device='tablet'] iframe {
		inline-size: min(768px, 100%);
	}

	.stage[data-device='mobile'] iframe {
		inline-size: min(390px, 100%);
	}

	.loading {
		position: absolute;
		inset-block-start: var(--size-3);
		inset-inline-start: 50%;
		z-index: 1;
		translate: -50% 0;
		padding: 0.4rem 0.8rem;
		border: 1px solid rgb(244 239 229 / 0.18);
		border-radius: 2px;
		background: rgb(10 9 8 / 0.86);
		color: var(--bone);
		font-size: 0.8rem;
	}

	@media (max-width: 36rem) {
		.live-head {
			align-items: start;
		}

		.facade-bar {
			align-items: stretch;
		}

		.play {
			inline-size: 100%;
		}
	}
</style>
