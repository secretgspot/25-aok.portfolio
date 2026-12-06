<script>
	import { site } from '#lib/site.js';

	/** @type {string} */
	let now = $state('');

	$effect(() => {
		const format = new Intl.DateTimeFormat('en-GB', {
			timeZone: site.timezone,
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});

		const tick = () => {
			now = format.format(new Date());
		};

		tick();
		const timer = window.setInterval(tick, 30_000);
		return () => window.clearInterval(timer);
	});
</script>

<span class="time">
	<span class="visually-hidden">Local time:</span>
	{now ? `${now} ${site.timezoneLabel}` : site.timezoneLabel}
</span>

<style>
	.time {
		white-space: nowrap;
	}
</style>
