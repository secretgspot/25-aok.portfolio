/**
 * Normalize the AOK mark set.
 *
 * Every source mark is a square canvas with a lot of transparent padding, so at
 * header size the artwork reads much smaller than its box. Trim each mark to its
 * ink, center it on a fresh square with a small even margin, and write it back.
 *
 * Run with: node scripts/normalize-logos.mjs
 */
import sharp from 'sharp';
import { readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

const sets = [
	{ dir: 'static/logos', size: 256 },
	{ dir: 'static/logos/projects', size: 256 }
];

/** @param {() => Promise<T>} fn @template T */
async function withRetry(fn) {
	let lastError;
	for (let attempt = 0; attempt < 6; attempt += 1) {
		try {
			return await fn();
		} catch (error) {
			lastError = error;
			await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
		}
	}
	throw lastError;
}

for (const set of sets) {
	const dir = path.join(root, set.dir);
	const files = (await readdir(dir)).filter((file) => file.endsWith('.webp')).sort();
	const pad = Math.round(set.size * 0.04);
	const content = set.size - pad * 2;
	let before = 0;
	let after = 0;
	let changed = 0;

	for (const file of files) {
		const filePath = path.join(dir, file);
		before += (await stat(filePath)).size;

		try {
			const normalized = await withRetry(async () => {
				// Read into a buffer first: libvips keeps a handle on a file it
				// opened directly, which blocks writing the result back on Windows.
				const source = await readFile(filePath);
				const trimmed = await sharp(source).trim({ threshold: 1 }).toBuffer();
				return sharp(trimmed)
					.resize(content, content, {
						fit: 'contain',
						background: transparent,
						kernel: 'lanczos3'
					})
					.extend({ top: pad, bottom: pad, left: pad, right: pad, background: transparent })
					.webp({ quality: 92, alphaQuality: 100, effort: 6 })
					.toBuffer();
			});

			// Write in place: Dropbox/Windows can deny unlink/rename while syncing,
			// but it allows overwriting the existing file.
			await withRetry(async () => {
				await writeFile(filePath, normalized);
			});

			after += normalized.length;
			changed += 1;
		} catch (error) {
			console.warn(`skip ${set.dir}/${file}: ${error.message}`);
			after += (await stat(filePath)).size;
		}

		await new Promise((resolve) => setTimeout(resolve, 20));
	}

	console.log(
		`${set.dir}: ${changed}/${files.length} marks normalized, ${(before / 1024).toFixed(0)} KiB -> ${(after / 1024).toFixed(0)} KiB`
	);
}
