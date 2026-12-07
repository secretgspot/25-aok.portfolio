<script>
	import { onMount } from 'svelte';
	import { applyTheme, settings } from '#lib/feedback.svelte.js';
	import { playButtonSound, sound, unlockAudio } from '#lib/audio.js';
	import { buzz, canVibrate, vibrateButton } from '#lib/vibrate.js';

	const themes = [
		{ value: 'system', label: 'System' },
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' }
	];

	// Assume support while rendering on the server, then correct after mount so
	// the markup hydrates without a mismatch.
	let soundAvailable = $state(true);
	let hapticsAvailable = $state(true);

	onMount(() => {
		const legacyWindow = /** @type {any} */ (window);
		soundAvailable =
			typeof window.AudioContext !== 'undefined' || typeof legacyWindow.webkitAudioContext !== 'undefined';
		// Vibration only exists on Android-class browsers and needs a touch device.
		hapticsAvailable = canVibrate() && navigator.maxTouchPoints > 0;
	});

	$effect(() => {
		applyTheme();
	});

	/** @param {Event & { currentTarget: HTMLInputElement }} event */
	async function onSoundChange(event) {
		const enabled = event.currentTarget.checked;
		settings.sound = enabled;
		if (!enabled) return;

		// Unlock inside the gesture, then confirm with a short chime.
		await unlockAudio();
		playButtonSound('tick');
	}

	/** @param {Event & { currentTarget: HTMLInputElement }} event */
	function onHapticsChange(event) {
		const enabled = event.currentTarget.checked;
		settings.haptics = enabled;
		if (enabled) vibrateButton('tick');
	}
</script>

<!-- Opened by the settings button in the header. -->
<div id="site-settings" popover class="panel" role="dialog" aria-labelledby="settings-title">
	<h2 id="settings-title">Settings</h2>

	<fieldset>
		<legend>Theme</legend>
		{#each themes as theme (theme.value)}
			<label>
				<input
					type="radio"
					name="theme"
					value={theme.value}
					bind:group={settings.theme}
					use:sound={'tick'}
					use:buzz={'tick'} />
				<span>{theme.label}</span>
			</label>
		{/each}
	</fieldset>

	<label class="switch">
		<span>Sound effects</span>
		<input type="checkbox" bind:checked={settings.sound} onchange={onSoundChange} />
	</label>

	<label class="switch">
		<span>Haptics</span>
		<input type="checkbox" bind:checked={settings.haptics} onchange={onHapticsChange} />
	</label>

	<p class="note">
		{#if !soundAvailable}
			This browser cannot play sound effects.
		{:else if !hapticsAvailable}
			Sound is saved on this device. Haptics need a phone or tablet that supports vibration.
		{:else}
			Saved on this device. Sound and haptics are off by default.
		{/if}
	</p>
</div>

<style>
	.panel {
		position: fixed;
		inset: auto;
		inset-block-start: 4.5rem;
		inset-inline-end: max(1rem, calc((100vw - 1240px) / 2));
		inline-size: min(21rem, calc(100vw - 2rem));
		margin: 0;
		padding: 1rem;
		border: 1px solid var(--line-strong);
		border-block-start: 2px solid var(--accent);
		border-radius: var(--radius-plate);
		background: var(--page);
		color: var(--text-1);
		box-shadow: 0 24px 60px -20px rgb(0 0 0 / 0.55);
	}

	.panel:popover-open {
		display: grid;
		gap: var(--size-3);
	}

	h2 {
		font-size: 1.25rem;
	}

	fieldset {
		display: flex;
		gap: 2px;
		margin: 0;
		padding: 0;
		border: none;
	}

	legend {
		padding: 0;
		margin-block-end: 0.35rem;
		color: var(--text-2);
		font-size: 0.78rem;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.06em;
	}

	fieldset label {
		position: relative;
		flex: 1;
		cursor: pointer;
	}

	fieldset input {
		position: absolute;
		opacity: 0;
	}

	fieldset span {
		display: block;
		padding: 0.45rem 0.5rem;
		border: 1px solid var(--line);
		background: var(--page-2);
		color: var(--text-2);
		font-size: 0.82rem;
		text-align: center;
	}

	fieldset label:first-of-type span {
		border-start-start-radius: 2px;
		border-end-start-radius: 2px;
	}

	fieldset label:last-of-type span {
		border-start-end-radius: 2px;
		border-end-end-radius: 2px;
	}

	fieldset label:has(input:checked) span {
		border-color: var(--text-1);
		background: var(--text-1);
		color: var(--page);
	}

	fieldset input:focus-visible + span {
		outline: 2px solid var(--focus);
		outline-offset: 2px;
	}

	.switch {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--size-3);
		padding-block: 0.5rem;
		color: var(--text-2);
		font-size: 0.88rem;
		cursor: pointer;
	}

	.switch input {
		inline-size: 1.05rem;
		block-size: 1.05rem;
		accent-color: var(--accent);
		cursor: pointer;
	}

	.note {
		color: var(--text-2);
		font-size: 0.72rem;
		line-height: 1.5;
	}

	@media (max-width: 40rem) {
		.panel {
			inset-inline: 1rem;
			inline-size: auto;
		}
	}
</style>
