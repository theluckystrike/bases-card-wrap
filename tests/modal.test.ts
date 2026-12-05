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
		modal.onClose();
	});
});
