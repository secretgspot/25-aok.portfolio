<script>
	import { enhance } from '$app/forms';
	import { playButtonSound, sound } from '#lib/audio.js';
	import { site } from '#lib/site.js';
	import { buzz, vibrateButton } from '#lib/vibrate.js';

	/** @type {{ form?: { success?: boolean, error?: string, values?: Record<string, string> } }} */
	let { form } = $props();

	let sending = $state(false);
	let success = $state(false);
	/** @type {string} */
	let error = $state('');
	/** @type {HTMLElement | undefined} */
	let successPanel = $state();

	$effect(() => {
		if (success) successPanel?.focus();
	});
</script>

<section id="contact" class="contact shell" aria-labelledby="contact-title">
	<div class="contact-intro">
		<p class="kicker">Contact</p>
		<h2 id="contact-title">Have something to build?</h2>
		<p class="lede">
			Tell me what you're working on. I read every message and reply within one business day.
		</p>

		<dl class="facts">
			<div><dt>Based in</dt><dd>{site.location} · {site.timezoneLabel}</dd></div>
			<div><dt>Availability</dt><dd>{site.availability}</dd></div>
			<div><dt>Best for</dt><dd>Small business sites, platforms, internal tools</dd></div>
		</dl>
	</div>

	<div class="form-panel">
		{#if success}
			<div class="success" role="status" tabindex="-1" bind:this={successPanel}>
				<p class="kicker">Sent</p>
				<h3>Message sent</h3>
				<p>I'll reply from my own address within one business day.</p>
				<button
					type="button"
					class="btn btn-ghost again"
					onclick={() => {
						success = false;
						error = '';
					}}
					use:sound={'tick'}
					use:buzz={'tick'}>
					Send another message
				</button>
			</div>
		{:else}
			<form
				method="POST"
				class="contact-form"
				aria-busy={sending}
				use:enhance={() => {
					sending = true;
					error = '';
					playButtonSound('send');
					vibrateButton('send');

					return async ({ result, update }) => {
						sending = false;

						if (result.type === 'failure') {
							error = String(result.data?.error ?? 'Something went wrong. Please try again.');
							playButtonSound('warning');
							vibrateButton('warning');
							await update({ reset: false });
							return;
						}

						if (result.type === 'success') {
							success = true;
							playButtonSound('success');
							vibrateButton('success');
							return;
						}

						error = 'Something went wrong. Please try again.';
						playButtonSound('warning');
						vibrateButton('warning');
					};
				}}>
				<div class="field-row">
					<div class="field">
						<label for="name">Name</label>
						<input
							id="name"
							name="name"
							type="text"
							autocomplete="name"
							required
							minlength="2"
							maxlength="80"
							value={form?.values?.name ?? ''}
							use:sound={'tick'}
							use:buzz={'tick'} />
					</div>

					<div class="field">
						<label for="email">Email</label>
						<input
							id="email"
							name="email"
							type="email"
							inputmode="email"
							autocomplete="email"
							spellcheck="false"
							required
							maxlength="200"
							value={form?.values?.email ?? ''}
							use:sound={'tick'}
							use:buzz={'tick'} />
					</div>
				</div>

				<div class="field">
					<label for="message">Message</label>
					<textarea
						id="message"
						name="message"
						rows="5"
						required
						minlength="10"
						maxlength="5000"
						aria-describedby="message-hint"
						use:sound={'tick'}
						use:buzz={'tick'}>{form?.values?.message ?? ''}</textarea>
					<p id="message-hint" class="hint">A sentence or two is enough. 10–5,000 characters.</p>
				</div>

				<div class="honeypot" aria-hidden="true">
					<label for="company">Company</label>
					<input id="company" name="company" type="text" tabindex="-1" autocomplete="off" />
				</div>

				{#if error}
					<p class="error" role="alert">{error}</p>
				{/if}

				<div class="form-foot">
					<button type="submit" class="btn submit" disabled={sending}>
						{#if sending}Sending…{:else}Send message <span aria-hidden="true">→</span>{/if}
					</button>

					<p class="fineprint">Your details are only used to reply to this message.</p>
				</div>
			</form>
		{/if}
	</div>
</section>

<style>
	.contact {
		display: grid;
		grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
		gap: clamp(2.5rem, 7vw, 6rem);
		align-items: start;
		padding-block: clamp(3.5rem, 8vw, 7rem);
	}

	.contact-intro {
		display: grid;
		gap: var(--size-3);
	}

	.contact-intro h2 {
		font-size: clamp(2.4rem, 1.5rem + 3.2vw, 4.2rem);
	}

	.lede {
		max-inline-size: 38ch;
		color: var(--text-2);
		font-size: 1.1rem;
	}

	.facts {
		display: grid;
		gap: var(--size-3);
		margin: var(--size-4) 0 0;
		padding-block-start: var(--size-4);
	}

	.facts div {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		gap: var(--size-2);
		align-items: baseline;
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
		font-size: 0.95rem;
	}

	.form-panel {
		padding: 0;
		border: 0;
		background: transparent;
	}

	.contact-form {
		display: grid;
		gap: 1.5rem;
	}

	.field-row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;
	}

	.field {
		display: grid;
		gap: 0.45rem;
	}

	label {
		color: var(--text-2);
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	input,
	textarea {
		inline-size: 100%;
		padding: 0.55rem 0;
		border: 0;
		border-block-end: 1px solid var(--line-strong);
		border-radius: 0;
		background: transparent;
		color: var(--text-1);
		font-family: var(--font-body);
		font-size: 1.1rem;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	input:hover,
	textarea:hover {
		border-block-end-color: var(--text-2);
	}

	input:focus-visible,
	textarea:focus-visible {
		outline: none;
		border-block-end-color: var(--accent);
		box-shadow: 0 1px 0 var(--accent);
	}

	textarea {
		min-block-size: 8rem;
		resize: vertical;
	}

	input:user-invalid,
	textarea:user-invalid {
		border-block-end-color: var(--color-red);
	}

	.hint {
		color: var(--text-2);
		font-size: 0.75rem;
	}

	.honeypot {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.error {
		padding: 0.6rem 0.75rem;
		border-inline-start: 2px solid var(--color-red);
		background: color-mix(in oklab, var(--color-red) 10%, transparent);
		color: var(--text-1);
		font-size: 0.9rem;
	}

	.form-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--size-3);
		margin-block-start: var(--size-1);
	}

	.submit {
		min-inline-size: 12rem;
	}

	.submit:disabled {
		cursor: progress;
		opacity: 0.55;
	}

	.fineprint {
		max-inline-size: 26ch;
		color: var(--text-2);
		font-size: 0.75rem;
	}

	.success {
		display: grid;
		gap: var(--size-2);
		align-content: start;
		min-block-size: 18rem;
	}

	.success h3 {
		font-family: var(--font-display);
		font-size: 2rem;
		font-weight: 500;
	}

	.success p {
		color: var(--text-2);
	}

	.again {
		justify-self: start;
		margin-block-start: var(--size-3);
	}

	@media (min-width: 54.01rem) {
		.contact-intro {
			position: sticky;
			inset-block-start: 2rem;
		}
	}

	@media (max-width: 54rem) {
		.contact {
			grid-template-columns: 1fr;
		}

		.facts div {
			grid-template-columns: 6.5rem minmax(0, 1fr);
		}
	}

	@media (max-width: 34rem) {
		.field-row {
			grid-template-columns: 1fr;
		}
	}
</style>
