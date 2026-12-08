#!/usr/bin/env node
/**
 * Verify the Vitrine portfolio against a local preview server.
 *
 * Covers: header/logo separation, settings popover + defaults, work plates with
 * real screenshots, detail-page case study + live-preview facade + optional lineage,
 * sitemap freshness, responsive overflow and dark mode.
 *
 * Usage:
 *   npm run build
 *   npm run preview        # in another terminal
 *   npm run verify
 */
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const base = process.env.BASE_URL ?? 'http://localhost:4173';
const shotsDir = path.join(root, '.verify-shots');

const projects = JSON.parse(await readFile(path.join(root, 'src/lib/projects.json'), 'utf8'));

/** Wait for the preview server to answer. */
for (let attempt = 0; attempt < 40; attempt += 1) {
	try {
		const res = await fetch(base);
		if (res.ok) break;
	} catch {
		// not up yet
	}
	await new Promise((resolve) => setTimeout(resolve, 500));
}

let failures = 0;
function check(label, ok, detail = '') {
	console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`);
	if (!ok) failures += 1;
}

async function settleImages(page) {
	await page.evaluate(async () => {
		await Promise.all(
			Array.from(document.images).map((img) =>
				img.complete
					? Promise.resolve()
					: new Promise((resolve) => {
							const done = () => resolve();
							img.addEventListener('load', done, { once: true });
							img.addEventListener('error', done, { once: true });
							// Lazy images below the fold may never be requested; do not wait forever.
							setTimeout(done, 1500);
						})
			)
		);
	});
	await page.waitForTimeout(120);
}

/**
 * Links and buttons without a sound action on themselves or an ancestor.
 * The contact submit is exempt: its feedback fires from the form submit handler
 * so keyboard submits get it too.
 */
async function uncoveredClickables(page) {
	return page.evaluate(() => {
		const nodes = Array.from(document.querySelectorAll('a[href], button'));

		return nodes
			.filter((node) => !node.closest('.contact-form'))
			.filter((node) => {
				let el = /** @type {HTMLElement | null} */ (node);
				for (let depth = 0; depth < 4 && el; depth += 1, el = el.parentElement) {
					if (el.dataset?.sound) return false;
				}
				return true;
			})
			.map((node) => `${node.tagName.toLowerCase()}.${node.className || ''}:${(node.textContent ?? '').trim().slice(0, 24)}`);
	});
}

const browser = await chromium.launch();
const context = await browser.newContext({
	viewport: { width: 1440, height: 960 },
	colorScheme: 'light'
});
await context.addInitScript(() => {
	localStorage.clear();

	// Track feedback so the settings toggles can be proven to work.
	window.__feedback = { oscillators: 0, vibrations: [] };

	const AudioContextClass = window.AudioContext || window.webkitAudioContext;
	if (AudioContextClass) {
		const Wrapped = class extends AudioContextClass {
			createOscillator() {
				window.__feedback.oscillators += 1;
				return super.createOscillator();
			}
		};
		window.AudioContext = Wrapped;
		window.webkitAudioContext = Wrapped;
	}

	if (typeof navigator.vibrate === 'function') {
		const original = navigator.vibrate.bind(navigator);
		navigator.vibrate = (pattern) => {
			window.__feedback.vibrations.push(pattern);
			return original(pattern);
		};
	}
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(String(error)));

await mkdir(shotsDir, { recursive: true });

// ------------------------------------------------------------------ home
await page.goto(base, { waitUntil: 'load' });
await settleImages(page);

check('home: hero heading renders', (await page.locator('.hero h1').count()) === 1);
check('home: four work plates', (await page.locator('.plate').count()) === projects.length);

const logo = page.locator('.site-header .logo');
check(
	'home: logo is a home link',
	(await logo.count()) === 1 && (await logo.evaluate((el) => el.tagName)) === 'A'
);
check('home: logo does not open settings', (await logo.getAttribute('popovertarget')) === null);
const hiddenBrand = await logo.locator('.visually-hidden').textContent();
check(
	'home: brand text is available to crawlers',
	/AOK/.test(hiddenBrand ?? '') && /Design/.test(hiddenBrand ?? ''),
	hiddenBrand?.trim()
);

const heroHref = await page.locator('.hero-link').getAttribute('href');
const heroSlug = heroHref?.replace(/^\//, '');
const heroIndex = projects.findIndex((project) => project.slug === heroSlug);
const heroNumber = (await page.locator('.caption-number').textContent())?.trim();
check('home: hero features a real project', heroIndex >= 0, heroHref ?? '');
check(
	'home: hero caption follows the featured project',
	heroNumber === String(heroIndex + 1).padStart(2, '0'),
	`${heroNumber} / ${String(heroIndex + 1).padStart(2, '0')}`
);
const availability = (await page.locator('.hero-meta').innerText()).replace(/\s+/g, ' ').trim();
check(
	'home: availability status line is present',
	/Available for select projects/.test(availability) && /GMT-6/.test(availability),
	availability
);

// The hero should not repeat the previous pick, even across a full reload.
await page.reload({ waitUntil: 'load' });
await settleImages(page);
const heroAfterReload = await page.locator('.hero-link').getAttribute('href');
check(
	'home: hero rotates on reload',
	heroAfterReload !== heroHref,
	`${heroHref} -> ${heroAfterReload}`
);
const plateText = await page.locator('.plates').innerText();
check('home: no hardcoded project year', !/\b20\d{2}\b/.test(plateText));
check('home: cards omit the tech stack', (await page.locator('.plates .tech').count()) === 0);

const homeCopy = [
	await page.locator('.hero-lede').innerText(),
	await page.locator('.about-copy').innerText(),
	plateText
].join(' ');
const metaDescription = (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
check(
	'home: stack names are confined to case studies',
	!/(SvelteKit|Svelte|Supabase|Drizzle|PostgreSQL|Postgres|Vercel|Playwright|Vite)\b/.test(
		`${homeCopy} ${metaDescription}`
	)
);

const trigger = page.locator('.settings-trigger[popovertarget="site-settings"]');
check('home: separate settings trigger exists', (await trigger.count()) === 1);

const firstPlate = page.locator('.plate').first();
const plateShot = firstPlate.locator('.plate-frame img').first();
check(
	'home: first plate shows a screenshot',
	(await plateShot.count()) === 1 &&
		(await plateShot.evaluate((img) => img.naturalWidth > 0))
);

const plateCount = await page.locator('.plate').count();
let platesWithMedia = 0;
for (let i = 0; i < plateCount; i += 1) {
	const img = page.locator('.plate').nth(i).locator('.plate-frame img').first();
	const box = await img.boundingBox();
	const loaded = await img.evaluate((el) => el.naturalWidth > 0);
	if (box && box.width > 100 && box.height > 100 && loaded) platesWithMedia += 1;
}
check('home: every plate has visible media', platesWithMedia === projects.length, `${platesWithMedia}/${projects.length}`);

const tileStyles = await page.locator('.logo-tile').evaluateAll((tiles) =>
	tiles.map((tile) => {
		const img = tile.querySelector('img');
		return {
			background: getComputedStyle(tile).backgroundColor,
			filter: img ? getComputedStyle(img).filter : ''
		};
	})
);
check(
	'home: logo tiles have no background',
	tileStyles.length > 0 && tileStyles.every((style) => style.background === 'rgba(0, 0, 0, 0)'),
	tileStyles.map((style) => style.background).join(', ')
);
check(
	'home: marks have no drop shadow',
	tileStyles.every((style) => !style.filter.includes('drop-shadow'))
);
const headerFilter = await page
	.locator('.site-header .logo img')
	.evaluate((img) => getComputedStyle(img).filter);
check('home: header mark has no drop shadow', !headerFilter.includes('drop-shadow'), headerFilter);

const grid = await page.evaluate(() => {
	const styles = getComputedStyle(document.documentElement);
	return { image: styles.backgroundImage, size: styles.backgroundSize };
});
check(
	'home: dot pattern is set',
	/radial-gradient/.test(grid.image) && /9px 9px/.test(grid.size),
	grid.size
);

const homeUncovered = await uncoveredClickables(page);
check('home: every link and button has feedback', homeUncovered.length === 0, homeUncovered.join(' | '));

const homeFeedback = await page.evaluate(() => ({
	nav: Array.from(document.querySelectorAll('.site-header nav a')).map((a) => a.dataset.sound),
	hero: document.querySelector('.hero-link')?.dataset.sound,
	plate: document.querySelector('.plate')?.dataset.sound,
	top: document.querySelector('.footer-top')?.dataset.sound,
	fields: ['name', 'email', 'message'].map((id) => document.getElementById(id)?.dataset.sound)
}));
check(
	'home: section links use the swipe cue',
	homeFeedback.nav.length === 3 && homeFeedback.nav.every((pattern) => pattern === 'swipe'),
	homeFeedback.nav.join(', ')
);
check('home: project entries use the card cue', homeFeedback.hero === 'card' && homeFeedback.plate === 'card');
check('home: back-to-top uses the swipe cue', homeFeedback.top === 'swipe', homeFeedback.top ?? '');
check(
	'home: contact fields tick on click',
	homeFeedback.fields.every((pattern) => pattern === 'tick'),
	homeFeedback.fields.join(', ')
);

const srcBefore = await logo.locator('img').getAttribute('src');
await logo.click();
await page.waitForTimeout(150);
const srcAfter = await logo.locator('img').getAttribute('src');
check('home: logo shuffles on click', srcBefore !== srcAfter, `${srcBefore} -> ${srcAfter}`);
check(
	'home: logo click does not open settings',
	(await page.evaluate(() => document.getElementById('site-settings')?.matches(':popover-open'))) === false
);

// Pointer spotlight replaces the old 3D tilt.
await firstPlate.scrollIntoViewIfNeeded();
await page.waitForTimeout(300);
const box = await firstPlate.boundingBox();
if (box) {
	const rowBox = await firstPlate.evaluate((el) => {
		const row = el.closest('li');
		const rect = row.getBoundingClientRect();
		return { x: rect.x, y: rect.y, width: rect.width };
	});
	const gutter = await page.evaluate(
		([x, y]) => {
			const el = document.elementFromPoint(x, y);
			return {
				insidePlate: Boolean(el?.closest('.plate')),
				cursor: el ? getComputedStyle(el).cursor : ''
			};
		},
		[Math.round(rowBox.x + rowBox.width / 2), Math.round(rowBox.y + 12)]
	);
	check('home: space between plates is not a click target', !gutter.insidePlate && gutter.cursor !== 'pointer');

	await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.25);
	await page.waitForTimeout(350);
	const spotlight = await firstPlate.evaluate((el) => ({
		mx: el.style.getPropertyValue('--mx'),
		my: el.style.getPropertyValue('--my'),
		opacity: getComputedStyle(el.querySelector('.plate-frame'), '::after').opacity
	}));
	check('home: pointer sets spotlight position', spotlight.mx !== '' && spotlight.my !== '', `${spotlight.mx}, ${spotlight.my}`);
	check('home: spotlight fades in', parseFloat(spotlight.opacity) > 0.5, spotlight.opacity);

	const hover = await firstPlate.evaluate((el) => ({
		frame: getComputedStyle(el.querySelector('.plate-frame')).scale,
		shot: getComputedStyle(el.querySelector('.plate-frame .screen img')).scale
	}));
	check(
		'home: screenshot zooms inside the frame on hover',
		parseFloat(hover.shot) > 1 && (hover.frame === 'none' || parseFloat(hover.frame) === 1),
		`frame ${hover.frame}, shot ${hover.shot}`
	);
	await page.mouse.move(box.x + box.width / 2, box.y - 80);
	await page.waitForTimeout(350);
	const cleared = await firstPlate.evaluate((el) => el.style.getPropertyValue('--mx'));
	check('home: spotlight clears on leave', cleared === '');
}

await page.screenshot({ path: path.join(shotsDir, 'home-light.png'), fullPage: false });

// ----------------------------------------------------------- settings
await trigger.click();
await page.waitForTimeout(150);
const panelOpen = await page.evaluate(() =>
	document.getElementById('site-settings')?.matches(':popover-open')
);
check('settings: trigger opens popover', panelOpen === true);
check('settings: panel has a title', (await page.locator('#settings-title').count()) === 1);
check('settings: sound defaults off', (await page.locator('#site-settings label:has-text("Sound effects") input').isChecked()) === false);
check('settings: haptics defaults off', (await page.locator('#site-settings label:has-text("Haptics") input').isChecked()) === false);

await page.locator('#site-settings label:has-text("Sound effects") input').check();
await page.waitForTimeout(250);
check(
	'settings: enabling sound plays a chime',
	(await page.evaluate(() => window.__feedback.oscillators)) > 0,
	String(await page.evaluate(() => window.__feedback.oscillators))
);

await page.locator('#site-settings label:has-text("Haptics") input').check();
await page.waitForTimeout(150);
check(
	'settings: enabling haptics vibrates',
	(await page.evaluate(() => window.__feedback.vibrations.length)) > 0,
	String(await page.evaluate(() => window.__feedback.vibrations.length))
);

const storedSettings = await page.evaluate(() => JSON.parse(localStorage.getItem('aok:settings') ?? '{}'));
check(
	'settings: toggles persist on this device',
	storedSettings.sound === true && storedSettings.haptics === true,
	JSON.stringify(storedSettings)
);

await page.locator('#site-settings input[value="dark"]').check();
await page.waitForTimeout(200);
check(
	'settings: dark theme applies',
	(await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark'
);
const darkBg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
check('settings: dark theme paints ink', darkBg === 'rgb(3, 5, 7)', darkBg);
await page.locator('#site-settings input[value="system"]').check();
await page.waitForTimeout(150);
check(
	'settings: system theme clears override',
	(await page.evaluate(() => document.documentElement.dataset.theme)) === undefined
);

await page.keyboard.press('Escape');
await page.waitForTimeout(120);
check(
	'settings: Escape closes popover',
	(await page.evaluate(() => document.getElementById('site-settings')?.matches(':popover-open'))) === false
);

// ----------------------------------------------------------- details
for (const project of projects) {
	await page.goto(`${base}/${project.slug}`, { waitUntil: 'load' });
	await settleImages(page);

	const title = await page.locator('.case-head h1').innerText();
	check(`${project.slug}: case study title`, title.trim() === project.title, title);

	const headText = await page.locator('.case-head').innerText();
	check(`${project.slug}: no hardcoded project year`, !/\b20\d{2}\b/.test(headText));

	const hero = page.locator('.live .facade .frame img').first();
	check(
		`${project.slug}: live hero screenshot loads`,
		(await hero.count()) === 1 && (await hero.evaluate((img) => img.naturalWidth > 0))
	);

	const phone = page.locator('.live .facade .phone img').first();
	check(
		`${project.slug}: live hero includes the phone capture`,
		(await phone.count()) === 1 && (await phone.evaluate((img) => img.naturalWidth > 0))
	);

	check(
		`${project.slug}: case study has four movements`,
		(await page.locator('.story .movement').count()) === 4,
		String(await page.locator('.story .movement').count())
	);
	check(
		`${project.slug}: case study lists capabilities`,
		(await page.locator('.capabilities li').count()) >= 4,
		String(await page.locator('.capabilities li').count())
	);

	const lineage = project.lineage;
	if (lineage && lineage.entries.length > 1) {
		check(
			`${project.slug}: lineage strip has every era`,
			(await page.locator('.lineage-entry').count()) === lineage.entries.length,
			String(await page.locator('.lineage-entry').count())
		);
		// Lazy captures only load once the strip approaches the viewport.
		await page.locator('.lineage').scrollIntoViewIfNeeded();
		await settleImages(page);
		const lineageImages = await page
			.locator('.lineage img')
			.evaluateAll((images) => images.map((image) => image.naturalWidth > 0));
		check(
			`${project.slug}: lineage images load`,
			lineageImages.length > 0 && lineageImages.every(Boolean),
			String(lineageImages.length)
		);
		check(
			`${project.slug}: every era has a visual`,
			(await page.locator('.lineage .entry-media').count()) === lineage.entries.length
		);

		const documented = lineage.entries.filter((entry) => (entry.changes?.length ?? 0) > 0).length;
		if (documented > 0) {
			const changeNotes = await page.locator('.lineage .entry-changes li').count();
			check(
				`${project.slug}: lineage documents concrete changes`,
				changeNotes >= documented * 2,
				String(changeNotes)
			);
		}

		check(
			`${project.slug}: lineage follows the case study`,
			await page.evaluate(() => {
				const story = document.querySelector('.story');
				const section = document.querySelector('.lineage');
				return Boolean(
					story &&
						section &&
						story.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING
				);
			})
		);
	} else {
		check(
			`${project.slug}: lineage stays optional`,
			(await page.locator('.lineage').count()) === 0
		);
	}

	check(`${project.slug}: project index appears once`, (await page.locator('.back-index').count()) === 0);

	check(`${project.slug}: screens section removed`, (await page.locator('.screens').count()) === 0);

	check(`${project.slug}: live-preview facade`, (await page.locator('.live .facade button.play').count()) === 1);
	const playCue = await page.locator('.live .facade button.play').getAttribute('data-sound');
	check(`${project.slug}: live preview uses the live cue`, playCue === 'live_instance', playCue ?? '');
	await page.locator('.live .facade button.play').click();
	await page.waitForTimeout(300);
	const closeCue = await page.locator('.live .close-preview').getAttribute('data-sound');
	check(`${project.slug}: close preview uses the close cue`, closeCue === 'close', closeCue ?? '');
	check(
		`${project.slug}: facade loads iframe on demand`,
		(await page.locator('.live .stage iframe').count()) === 1 &&
			(await page.locator('.live .stage iframe').getAttribute('src')) === project.url
	);
	await page.locator('.live .close-preview').click();
	await page.waitForTimeout(200);
	check(`${project.slug}: preview can be closed`, (await page.locator('.live .facade').count()) === 1);

	const pagers = await page.locator('.project-nav .pager').count();
	check(`${project.slug}: prev/next navigation`, pagers >= 1 && pagers <= 2, `${pagers} pagers`);

	const detailUncovered = await uncoveredClickables(page);
	check(
		`${project.slug}: every link and button has feedback`,
		detailUncovered.length === 0,
		detailUncovered.join(' | ')
	);

	const detailFeedback = await page.evaluate(() => ({
		back: document.querySelector('.back a')?.dataset.sound,
		pager: document.querySelector('.pager')?.dataset.sound,
		live: document.querySelector('.case-head .meta a')?.dataset.sound,
		liveHeader: document.querySelector('.live-head .external')
	}));
	check(
		`${project.slug}: navigation uses the swipe cue`,
		detailFeedback.back === 'swipe' && detailFeedback.pager === 'swipe',
		JSON.stringify(detailFeedback)
	);
	check(`${project.slug}: outbound link uses the click cue`, detailFeedback.live === 'click', String(detailFeedback.live ?? ''));
	check(
		`${project.slug}: live section has no duplicate site link`,
		detailFeedback.liveHeader === null
	);

	await page.screenshot({ path: path.join(shotsDir, `${project.slug}-desktop.png`) });
}

// ------------------------------------------------------------- sitemap
const sitemap = await fetch(`${base}/sitemap.xml`);
const sitemapBody = await sitemap.text();
check('sitemap: responds 200', sitemap.ok, String(sitemap.status));
check(
	'sitemap: lists every project',
	projects.every((project) => sitemapBody.includes(`/${project.slug}</loc>`))
);
check('sitemap: carries lastmod', (sitemapBody.match(/<lastmod>/g) ?? []).length >= projects.length + 1);

// --------------------------------------------------------------- error
await page.goto(`${base}/this-page-does-not-exist`, { waitUntil: 'load' });
await settleImages(page);
const errorUncovered = await uncoveredClickables(page);
check('error: every link and button has feedback', errorUncovered.length === 0, errorUncovered.join(' | '));

// -------------------------------------------------------------- mobile
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base, { waitUntil: 'load' });
await settleImages(page);
const overflow = await page.evaluate(() => ({
	scroll: document.documentElement.scrollWidth,
	client: document.documentElement.clientWidth
}));
check('mobile: no horizontal overflow', overflow.scroll <= overflow.client + 1, `${overflow.scroll}/${overflow.client}`);

await page.locator('.settings-trigger').click();
await page.waitForTimeout(150);
const panelBox = await page.locator('#site-settings').boundingBox();
check(
	'mobile: settings panel fits viewport',
	panelBox && panelBox.x >= 0 && panelBox.x + panelBox.width <= 391,
	JSON.stringify(panelBox)
);
await page.keyboard.press('Escape');
await page.screenshot({ path: path.join(shotsDir, 'home-mobile.png') });

// ---------------------------------------------------------------- dark
await context.close();
const darkContext = await browser.newContext({
	viewport: { width: 1440, height: 960 },
	colorScheme: 'dark'
});
const darkPage = await darkContext.newPage();
await darkPage.goto(base, { waitUntil: 'load' });
await settleImages(darkPage);
const darkScheme = await darkPage.evaluate(() => ({
	scheme: getComputedStyle(document.documentElement).colorScheme,
	background: getComputedStyle(document.documentElement).backgroundColor
}));
check('dark: prefers-color-scheme resolves to ink', darkScheme.background === 'rgb(3, 5, 7)', JSON.stringify(darkScheme));
await darkPage.screenshot({ path: path.join(shotsDir, 'home-dark.png') });

await browser.close();

if (errors.length) {
	console.log('\nPage errors:', errors);
	failures += 1;
}

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
