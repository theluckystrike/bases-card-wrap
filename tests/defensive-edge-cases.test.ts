import { describe, expect, it } from 'vitest';
import { parseBase } from '../src/main';
import { guardStep, normalizeViewRule, renameKeys, viewKey } from '../src/rules';
import { normalizeSettings } from '../src/settings';

describe('defensive edge cases', () => {
	it('ignores array props in normalizeViewRule and array views in normalizeSettings', () => {
		const rule = normalizeViewRule({ props: [{ mode: 'wrap', lines: 4 }], all: { mode: 'clamp', lines: 2 } });
		expect(rule.props).toEqual({});
		expect(rule.all).toEqual({ mode: 'clamp', lines: 2 });

		const settings = normalizeSettings({ views: [{ all: { mode: 'wrap', lines: 5 } }] as unknown as Record<string, never>, vaultDefault: null });
		expect(settings.views).toEqual({});
	});

	it('leaves keys untouched in renameKeys when oldPath or newPath is empty', () => {
		const k = viewKey('Notes/Books.base', 'Cards');
		const views = { [k]: 1 };
		expect(renameKeys(views, '', 'Moved.base')).toBe(views);
		expect(renameKeys(views, 'Notes/Books.base', '')).toBe(views);
	});

	it('returns wait in guardStep when timestamps or waitMs are non-finite', () => {
		expect(guardStep(false, Number.NaN, 1000, 500)).toBe('wait');
		expect(guardStep(false, 500, Number.NaN, 500)).toBe('wait');
		expect(guardStep(false, 500, 1000, Number.NaN)).toBe('wait');
	});

	it('returns null from parseBase on malformed YAML and filters blank order entries', () => {
		expect(parseBase('views:\n  - [unclosed')).toBeNull();
		expect(parseBase('- just\n- a\n- list\n')).toEqual({ views: [], labels: {} });
		expect(parseBase('properties:\n  - not-a-map\nviews:\n  - name: Cards\n    order:\n      - file.name\n      - "   "\n      - quote\n')).toEqual({
			views: [{ name: 'Cards', order: ['file.name', 'quote'] }],
			labels: {},
		});
	});
});
