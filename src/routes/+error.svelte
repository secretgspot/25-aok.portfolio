<script>
	import { page } from '$app/state';
	import { sound } from '#lib/audio.js';
	import { site } from '#lib/site.js';
	import { buzz } from '#lib/vibrate.js';

	const notFound = $derived(page.status === 404);
	const title = $derived(
		notFound ? `Page not found — ${site.name}` : `Something went wrong — ${site.name}`
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<article class="error-page shell">
	<p class="status">{page.status}</p>
	<h1>{notFound ? 'Page not found' : 'Something went wrong'}</h1>
	<p class="message">
		{notFound
			? 'That page does not exist. It may have been renamed or removed.'
			: (page.error?.message ?? 'Please try again in a moment.')}
	</p>
	<div class="actions">
		<a class="btn" href="/" use:sound={'swipe'} use:buzz={'swipe'}>Back to work</a>
		<a class="btn btn-ghost" href="/#contact" use:sound={'swipe'} use:buzz={'swipe'}>
			Start a project
		</a>
	</div>
</article>

<style>
	.error-page {
		display: grid;
		justify-items: start;
		gap: var(--size-3);
		max-inline-size: 48rem;
		padding-block: clamp(4rem, 10vw, 8rem);
	}

	.status {
		color: var(--accent-deep);
		font-size: 0.9rem;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.1em;
	}

	h1 {
		font-size: clamp(2.5rem, 1.6rem + 4vw, 4.5rem);
	}

	.message {
		max-inline-size: 42ch;
		color: var(--text-2);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-block-start: var(--size-3);
	}
</style>
