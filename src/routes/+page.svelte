<script>
	import { page } from '$app/state';
	import Card from '#lib/Card.svelte';
	import Contacts from '#lib/Contacts.svelte';
	import ProjectFrame from '#lib/ProjectFrame.svelte';
	import { sound } from '#lib/audio.js';
	import { primaryScreenshot, projects } from '#lib/projects.js';
	import { site } from '#lib/site.js';
	import { buzz } from '#lib/vibrate.js';

	/** @type {{ data: { featuredSlug?: string, form?: { success?: boolean, error?: string, values?: Record<string, string> } } }} */
	let { data } = $props();

	const canonical = $derived(new URL(page.url.pathname, site.url).href);
	// Link previews should always show the flagship build; the hero itself rotates.
	const showcase = $derived(
		projects.find((project) => project.slug === 'cariari-agency') ?? projects[0]
	);
	const featured = $derived(
		projects.find((project) => project.slug === data.featuredSlug) ?? showcase
	);
	const featuredIndex = $derived(projects.findIndex((project) => project.slug === featured.slug));
	const featuredNumber = $derived(String(featuredIndex + 1).padStart(2, '0'));
	const featuredShot = $derived(primaryScreenshot(showcase));
	const ogImage = $derived(featuredShot?.webp ? `${site.url}${featuredShot.webp}` : null);

	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'ProfessionalService',
		name: site.name,
		url: site.url,
		description: site.description,
		areaServed: { '@type': 'Country', name: 'Costa Rica' },
		address: { '@type': 'PostalAddress', addressLocality: 'Cariari', addressCountry: 'CR' },
		knowsAbout: ['SvelteKit', 'Supabase', 'PostgreSQL', 'Web design', 'Web development'],
		hasOfferCatalog: {
			'@type': 'OfferCatalog',
			name: 'Selected work',
			itemListElement: projects.map((project) => ({
				'@type': 'CreativeWork',
				name: project.title,
				url: `${site.url}/${project.slug}`,
				description: project.summary
			}))
		}
	});
</script>

<svelte:head>
	<title>{site.title}</title>
	<meta name="description" content={site.description} />
	<meta name="author" content={site.author} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:locale" content="en_US" />
	<meta property="og:title" content={site.title} />
	<meta property="og:description" content={site.description} />
	<meta property="og:url" content={canonical} />
	<meta name="twitter:title" content={site.title} />
	<meta name="twitter:description" content={site.description} />
	{#if ogImage}
		<meta property="og:image" content={ogImage} />
		<meta property="og:image:alt" content={`${showcase.title} website`} />
		<meta property="og:image:width" content={String(featuredShot?.width ?? 1440)} />
		<meta property="og:image:height" content={String(featuredShot?.height ?? 900)} />
		<meta name="twitter:card" content="summary_large_image" />
		<meta name="twitter:image" content={ogImage} />
	{/if}
	{@html `<script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>`}
</svelte:head>

<section class="hero shell">
	<div class="hero-copy">
		<p class="kicker">Independent design &amp; development · {site.location}</p>
		<h1>Fast, careful websites for small businesses in Costa Rica.</h1>
		<p class="hero-lede">
			I design and build the whole thing — the interface, the data, the deploy — with SvelteKit,
			Supabase, and a bias for pages that load before you notice.
		</p>
		<div class="hero-actions">
			<a class="btn" href="#work" use:sound={'swipe'} use:buzz={'swipe'}>See the work</a>
			<a class="btn btn-ghost" href="#contact" use:sound={'swipe'} use:buzz={'swipe'}>
				Start a project
			</a>
		</div>
		<p class="hero-meta">
			<span class="hero-status">
				<span class="dot" aria-hidden="true"></span>
				{site.availability}
			</span>
			<span class="hero-zone">{site.timezoneLabel}</span>
		</p>
	</div>

	<div class="hero-visual">
		<a
			class="hero-link"
			href="/{featured.slug}"
			aria-label="View {featured.title}"
			use:sound={'card'}
			use:buzz={'basic'}>
			<ProjectFrame project={featured} priority vt={false} />
		</a>
		<p class="caption">
			<span class="caption-number">{featuredNumber}</span>
			<span>{featured.title}</span>
			<span class="caption-kind">{featured.details?.kind ?? 'Selected work'}</span>
		</p>
	</div>
</section>

<section id="work" class="work shell" aria-labelledby="work-title">
	<header class="section-head">
		<div>
			<p class="kicker">Selected work</p>
			<h2 id="work-title">Selected builds.</h2>
		</div>
		<p class="section-note">SvelteKit · Supabase · Drizzle</p>
	</header>

	<ol class="plates">
		{#each projects as project, index (project.slug)}
			<li><Card {project} {index} /></li>
		{/each}
	</ol>
</section>

<section id="about" class="about shell" aria-labelledby="about-title">
	<div class="about-head">
		<p class="kicker">About</p>
		<h2 id="about-title">I build the whole thing.</h2>
	</div>

	<div class="about-copy">
		<p>
			I'm a developer based in Cariari, Costa Rica. I work with small businesses that need a
			site to do a job: explain a service, take a booking, list properties, or run an internal
			tool.
		</p>
		<p>
			I care about fast pages, accessible interfaces, and systems a small team can actually
			maintain. I design in the browser, build with SvelteKit and Supabase, and ship to Vercel.
		</p>

		<dl class="skills">
			<div><dt>Build</dt><dd>SvelteKit · Svelte 5 · Vite</dd></div>
			<div><dt>Data</dt><dd>Supabase · Postgres · Drizzle</dd></div>
			<div><dt>Craft</dt><dd>Design systems · accessibility · performance</dd></div>
			<div><dt>Ship</dt><dd>Vercel · GitHub Actions · Playwright</dd></div>
		</dl>
	</div>
</section>

<Contacts form={data.form} />

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
		gap: clamp(2rem, 5vw, 4.5rem);
		align-items: center;
		padding-block: clamp(3rem, 7vw, 6.5rem) clamp(3rem, 6vw, 5.5rem);
	}

	.hero-copy {
		display: grid;
		gap: var(--size-3);
	}

	h1 {
		font-size: clamp(2.75rem, 1.4rem + 5.8vw, 5.5rem);
		line-height: 0.97;
		max-inline-size: 13ch;
	}

	.hero-lede {
		max-inline-size: 46ch;
		color: var(--text-2);
		font-size: clamp(1.05rem, 1rem + 0.3vw, 1.2rem);
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.7rem;
		margin-block-start: var(--size-2);
	}

	.hero-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.35rem 1rem;
		margin-block-start: var(--size-3);
		padding-block-start: var(--size-3);
		border-block-start: 1px solid var(--line);
		color: var(--text-2);
		font-size: 0.78rem;
		letter-spacing: 0.02em;
	}

	.hero-status {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--text-1);
		font-size: 0.86rem;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.08em;
	}

	.hero-zone {
		font-size: 0.86rem;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.08em;
		opacity: 0.8;
	}

	.dot {
		flex: none;
		inline-size: 0.42rem;
		block-size: 0.42rem;
		border-radius: 50%;
		background: var(--color-green);
		box-shadow: 0 0 0 3px color-mix(in oklab, var(--color-green) 16%, transparent);
	}

	.hero-visual {
		display: grid;
		gap: var(--size-2);
	}

	.hero-link {
		display: block;
		text-decoration: none;
	}

	.caption {
		display: flex;
		align-items: baseline;
		gap: 0.55rem;
		padding-block-start: var(--size-2);
		color: var(--text-2);
		font-size: 0.8rem;
	}

	.caption-number {
		color: var(--brass-deep);
		font-variant-numeric: tabular-nums;
		font-weight: 700;
	}

	.caption-kind {
		margin-inline-start: auto;
	}

	.work {
		padding-block: clamp(2rem, 4vw, 4rem);
	}

	.plates {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.about {
		display: grid;
		grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
		gap: clamp(2rem, 6vw, 5rem);
		padding-block: clamp(3rem, 6vw, 6rem);
	}

	.about-head {
		display: grid;
		gap: var(--size-2);
		align-content: start;
	}

	.about-head h2 {
		font-size: clamp(2.2rem, 1.4rem + 2.6vw, 3.6rem);
	}

	.about-copy {
		display: grid;
		gap: var(--size-3);
		max-inline-size: 58ch;
	}

	.about-copy p {
		color: var(--text-2);
		font-size: 1.05rem;
	}

	.skills {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--size-5);
		margin: var(--size-3) 0 0;
	}

	.skills div {
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		gap: var(--size-2);
		align-items: baseline;
		padding-block: 0.7rem;
	}

	dt {
		color: var(--text-2);
		font-size: 0.76rem;
		font-variant-caps: all-small-caps;
		letter-spacing: 0.06em;
	}

	dd {
		margin: 0;
		font-size: 0.9rem;
	}

	/* One orchestrated entrance, then quiet. */
	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 16px;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.hero-copy > * {
			animation: rise 0.7s var(--ease-out-3) both;
		}

		.hero-copy > :nth-child(2) {
			animation-delay: 0.06s;
		}

		.hero-copy > :nth-child(3) {
			animation-delay: 0.12s;
		}

		.hero-copy > :nth-child(4) {
			animation-delay: 0.18s;
		}

		.hero-copy > :nth-child(5) {
			animation-delay: 0.24s;
		}

		.hero-visual {
			animation: rise 0.9s 0.16s var(--ease-out-3) both;
		}
	}

	@media (max-width: 58rem) {
		.hero {
			grid-template-columns: 1fr;
		}

		h1 {
			max-inline-size: 15ch;
		}

		.about {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 36rem) {
		.skills {
			grid-template-columns: 1fr;
		}

		.hero-actions .btn {
			flex: 1 1 auto;
		}
	}
</style>
