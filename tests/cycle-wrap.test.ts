import { describe, expect, it } from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import BasesCardWrapPlugin from '../src/main';
import { cycleViewRule, DEFAULT_LINES, viewKey, type ViewRule } from '../src/rules';
import manifest from '../manifest.json';

describe('cycleViewRule', () => {
	it('starts at clamp with default lines when no rule is set', () => {
		expect(cycleViewRule(null)).toEqual({
			props: {},
			all: { mode: 'clamp', lines: DEFAULT_LINES },
		});
		expect(cycleViewRule(undefined)).toEqual({
			props: {},
			all: { mode: 'clamp', lines: DEFAULT_LINES },
		});
	});

	it('cycles core -> clamp -> wrap -> core while preserving line count and property overrides', () => {
		const initial: ViewRule = {
			props: { 'note.quote': { mode: 'clamp', lines: 5 } },
			all: { mode: 'core', lines: 4 },
		};

		const step1 = cycleViewRule(initial);
		expect(step1).toEqual({
			props: { 'note.quote': { mode: 'clamp', lines: 5 } },
			all: { mode: 'clamp', lines: 4 },
		});
		// Does not mutate input
		expect(initial.all.mode).toBe('core');

		const step2 = cycleViewRule(step1);
		expect(step2).toEqual({
			props: { 'note.quote': { mode: 'clamp', lines: 5 } },
			all: { mode: 'wrap', lines: 4 },
		});

		const step3 = cycleViewRule(step2);
		expect(step3).toEqual({
			props: { 'note.quote': { mode: 'clamp', lines: 5 } },
			all: { mode: 'core', lines: 4 },
		});
	});

	it('clamps out-of-range line counts when cycling', () => {
		const weird: ViewRule = {
			props: {},
			all: { mode: 'core', lines: 99 },
		};
		expect(cycleViewRule(weird).all).toEqual({ mode: 'clamp', lines: 10 });
	});
});

describe('BasesCardWrapPlugin.cycleViewWrap', () => {
	it('cycles a view through clamp, wrap, and back to default (removed)', async () => {
		const app = App.createConfigured__({ files: {} });
		const plugin = new BasesCardWrapPlugin(app as never, manifest as never);
		await plugin.loadSettings();
		const key = viewKey('Quotes.base', 'Cards');

		const first = await plugin.cycleViewWrap('Quotes.base', 'Cards');
		expect(first.all).toEqual({ mode: 'clamp', lines: DEFAULT_LINES });
		expect(plugin.settings.views[key]).toEqual(first);

		const second = await plugin.cycleViewWrap('Quotes.base', 'Cards');
		expect(second.all).toEqual({ mode: 'wrap', lines: DEFAULT_LINES });
		expect(plugin.settings.views[key]).toEqual(second);

		const third = await plugin.cycleViewWrap('Quotes.base', 'Cards');
		expect(third.all).toEqual({ mode: 'core', lines: DEFAULT_LINES });
		expect(plugin.settings.views[key]).toBeUndefined();
	});

	it('retains per-property rules when cycling all-properties mode back to core', async () => {
		const app = App.createConfigured__({ files: {} });
		const plugin = new BasesCardWrapPlugin(app as never, manifest as never);
		await plugin.loadSettings();
		const key = viewKey('Books.base', 'Gallery');
		await plugin.setViewRule(key, {
			props: { 'note.summary': { mode: 'clamp', lines: 6 } },
			all: { mode: 'wrap', lines: 2 },
		});

		const next = await plugin.cycleViewWrap('Books.base', 'Gallery');
		expect(next.all).toEqual({ mode: 'core', lines: 2 });
		expect(plugin.settings.views[key]).toEqual({
			props: { 'note.summary': { mode: 'clamp', lines: 6 } },
			all: { mode: 'core', lines: 2 },
		});
	});
});
