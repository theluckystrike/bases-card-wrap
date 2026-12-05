import { describe, expect, it, vi } from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { RuleModal } from '../src/modal';
import { CORE, type ViewRule } from '../src/rules';

describe('RuleModal', () => {
	it('sets accessible labels on dropdowns and hides reset when rule is empty', () => {
		const app = App.createConfigured__({});
		const modal = new RuleModal(app as never, {
			title: 'Card wrap',
			props: ['file.name', 'note.quote'],
			propsKnown: true,
			label: (p) => (p === 'note.quote' ? 'Quote' : 'Title'),
			initial: null,
			onChange: vi.fn(async () => {}),
		});
		modal.onOpen();
		const selects = Array.from(modal.contentEl.querySelectorAll('select'));
		expect(selects.map((el) => el.getAttribute('aria-label'))).toEqual([
			'Wrap mode for All properties',
			'Wrap mode for Title',
			'Wrap mode for Quote',
		]);
		expect(modal.contentEl.querySelector('.bcw-reset-row')).toBeNull();
		modal.onClose();
	});

	it('renders line-count aria-label and resets all rules with one click', async () => {
		const app = App.createConfigured__({});
		const changes: ViewRule[] = [];
		const modal = new RuleModal(app as never, {
			title: 'Card wrap',
			props: ['note.quote'],
			propsKnown: true,
			label: () => 'Quote',
			initial: {
				all: { mode: 'clamp', lines: 4 },
				props: { 'note.quote': { mode: 'wrap', lines: 2 } },
			},
			onChange: async (rule) => {
				changes.push(rule);
			},
		});
		modal.onOpen();
		const selects = Array.from(modal.contentEl.querySelectorAll('select'));
		expect(selects.map((el) => el.getAttribute('aria-label'))).toEqual([
			'Wrap mode for All properties',
			'Line count for All properties',
			'Wrap mode for Quote',
			'Line count for Quote',
		]);
		const resetBtn = modal.contentEl.querySelector<HTMLButtonElement>('.bcw-reset-row button');
		expect(resetBtn).not.toBeNull();
		resetBtn!.click();
		await Promise.resolve();
		await Promise.resolve();
		expect(changes).toEqual([{ props: {}, all: { ...CORE } }]);
		expect(modal.contentEl.querySelector('.bcw-reset-row')).toBeNull();
		const status = modal.contentEl.querySelector<HTMLElement>('.bcw-status');
		expect(status?.getAttribute('role')).toBe('status');
		expect(status?.getAttribute('aria-live')).toBe('polite');
		expect(status?.textContent).toBe('Reset all wrap rules for this view.');
		modal.onClose();
	});

	it('preserves keyboard focus across redraws and announces updates in the live status region', async () => {
		const app = App.createConfigured__({});
		const modal = new RuleModal(app as never, {
			title: 'Card wrap',
			props: ['note.quote'],
			propsKnown: true,
			label: () => 'Quote',
			initial: null,
			onChange: vi.fn(async () => {}),
		});
		document.body.appendChild(modal.contentEl);
		modal.onOpen();

		const quoteMode = modal.contentEl.querySelector<HTMLSelectElement>('select[data-bcw-control="mode:note.quote"]');
		expect(quoteMode).not.toBeNull();
		quoteMode!.value = 'clamp';
		quoteMode!.dispatchEvent(new Event('change'));
		await Promise.resolve();
		await Promise.resolve();

		const updatedQuoteMode = modal.contentEl.querySelector<HTMLSelectElement>('select[data-bcw-control="mode:note.quote"]');
		expect(document.activeElement).toBe(updatedQuoteMode);
		const status = modal.contentEl.querySelector<HTMLElement>('.bcw-status');
		expect(status?.textContent).toBe('Updated wrap mode for Quote.');
		expect(status?.classList.contains('is-error')).toBe(false);

		const quoteLines = modal.contentEl.querySelector<HTMLSelectElement>('select[data-bcw-control="lines:note.quote"]');
		expect(quoteLines).not.toBeNull();
		quoteLines!.value = '5';
		quoteLines!.dispatchEvent(new Event('change'));
		await Promise.resolve();
		await Promise.resolve();

		const updatedQuoteLines = modal.contentEl.querySelector<HTMLSelectElement>('select[data-bcw-control="lines:note.quote"]');
		expect(document.activeElement).toBe(updatedQuoteLines);
		expect(status?.textContent).toBe('Updated line count for Quote to 5 lines.');

		modal.onClose();
		modal.contentEl.remove();
	});

	it('labels orphan rule delete buttons and reports save errors without unhandled rejections', async () => {
		const app = App.createConfigured__({});
		const modal = new RuleModal(app as never, {
			title: 'Card wrap',
			props: ['file.name'],
			propsKnown: true,
			label: (p) => (p === 'note.legacy' ? 'Legacy field' : 'Title'),
			initial: {
				all: { ...CORE },
				props: { 'note.legacy': { mode: 'wrap', lines: 3 } },
			},
			onChange: vi.fn(async () => {
				throw new Error('disk full');
			}),
		});
		modal.onOpen();

		const orphanBtn = modal.contentEl.querySelector<HTMLElement>('.bcw-orphan-row [data-bcw-control="orphan:note.legacy"]');
		expect(orphanBtn).not.toBeNull();
		expect(orphanBtn?.getAttribute('aria-label')).toBe('Delete unused rule for Legacy field');

		orphanBtn!.click();
		await Promise.resolve();
		await Promise.resolve();

		const status = modal.contentEl.querySelector<HTMLElement>('.bcw-status');
		expect(status?.textContent).toBe('Could not save wrap rule. Try again.');
		expect(status?.classList.contains('is-error')).toBe(true);
		modal.onClose();
	});

	it('does not redraw a modal that closed while saving', async () => {
		const app = App.createConfigured__({});
		let finishSave!: () => void;
		const savePromise = new Promise<void>((resolve) => {
			finishSave = resolve;
		});
		const modal = new RuleModal(app as never, {
			title: 'Card wrap',
			props: ['note.quote'],
			propsKnown: true,
			label: () => 'Quote',
			initial: { all: { mode: 'wrap', lines: 3 }, props: {} },
			onChange: () => savePromise,
		});
		modal.onOpen();
		const resetBtn = modal.contentEl.querySelector<HTMLButtonElement>('.bcw-reset-row button');
		resetBtn!.click();
		modal.onClose();
		finishSave();
		await Promise.resolve();
		await Promise.resolve();
		expect(modal.contentEl.childElementCount).toBe(0);
	});
});
