<script>
	import Details from '#lib/Details.svelte';
	import Lineage from '#lib/Lineage.svelte';
	import LivePreview from '#lib/LivePreview.svelte';
	import Story from '#lib/Story.svelte';
	import { sound } from '#lib/audio.js';
	import { primaryScreenshot, projects } from '#lib/projects.js';
	import { site } from '#lib/site.js';
	import { buzz } from '#lib/vibrate.js';

	/** @type {{ data: { project: import('#lib/projects.js').Project } }} */
	let { data } = $props();

	const project = $derived(data.project);
	const preview = $derived(primaryScreenshot(project));
	const canonical = $derived(`${site.url}/${project.slug}`);
	const ogImage = $derived(preview?.webp ? `${site.url}${preview.webp}` : null);
	const index = $derived(projects.findIndex((entry) => entry.slug === project.slug));
	const prevProject = $derived(index > 0 ? projects[index - 1] : null);
	const nextProject = $derived(index < projects.length - 1 ? projects[index + 1] : null);

	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'CreativeWork',
		name: project.title,
		url: canonical,
		description: project.summary,
		creator: { '@type': 'Person', name: site.author, url: site.url },
		about: project.details?.kind ?? 'Website',
		image: ogImage ?? undefined
	});
</script>

<svelte:head>
	<title>{project.title} — {site.name}</title>
	<meta name="description" content={project.summary} />
	<meta name="author" content={site.author} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:title" content="{project.title} — {site.name}" />
	<meta property="og:description" content={project.summary} />
	<meta property="og:url" content={canonical} />
	<meta name="twitter:title" content="{project.title} — {site.name}" />
	<meta name="twitter:description" content={project.summary} />
	{#if ogImage}
		<meta property="og:image" content={ogImage} />
		<meta property="og:image:alt" content={`${project.title} website`} />
		<meta property="og:image:width" content={String(preview?.width ?? 1440)} />
		<meta property="og:image:height" content={String(preview?.height ?? 900)} />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:image" content={ogImage} />
	{/if}
	{@html `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>`}
</svelte:head>

<nav class="back shell" aria-label="Breadcrumb">
	<a href="/#work" use:sound={'swipe'} use:buzz={'swipe'}>← All work</a>
</nav>

<Details {project} />

<LivePreview {project} priority />

<Story {project} />

<Lineage {project} />

{#if prevProject || nextProject}
	<nav class="project-nav shell" aria-label="More projects">
		{#if prevProject}
			<a class="pager prev" href="/{prevProject.slug}" use:sound={'swipe'} use:buzz={'swipe'}>
				<span class="pager-label">Previous</span>
				<span class="pager-title">← {prevProject.title}</span>
			</a>
		{/if}
		{#if nextProject}
			<a class="pager next" href="/{nextProject.slug}" use:sound={'swipe'} use:buzz={'swipe'}>
				<span class="pager-label">Next</span>
				<span class="pager-title">{nextProject.title} →</span>
			</a>
		{/if}
	</nav>
{/if}

<style>
	.back {
		display: flex;
		align-items: baseline;
		gap: var(--size-3);
		padding-block: var(--size-4) 0;
		font-size: 0.88rem;
	}

	.back a {
		color: var(--text-2);
		text-decoration: none;
		transition: color 0.2s;
	}

	.back a:hover {
		color: var(--text-1);
	}

	.project-nav {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1.5rem, 5vw, 4rem);
		padding-block: clamp(3rem, 6vw, 5rem);
	}

	.pager {
		display: grid;
		gap: 0.35rem;
		padding-block: 0.25rem;
		text-decoration: none;
	}

	.pager:hover .pager-title {
		color: var(--accent-deep);
	}

	.pager.next {
		text-align: end;
	}

	/* With no previous project, keep the lone next link at the right edge. */
	.pager.next:only-child {
		grid-column: 2;
	}

	.pager-label {
		color: var(--text-2);
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	.pager-title {
		font-family: var(--font-display);
		font-size: clamp(1.6rem, 1.2rem + 1.4vw, 2.6rem);
		line-height: 1.05;
		transition: color 0.2s;
	}

	@media (max-width: 34rem) {
		.project-nav {
			grid-template-columns: 1fr;
		}

		.pager.next {
			text-align: start;
		}

		.pager.next:only-child {
			grid-column: auto;
		}
	}
</style>
