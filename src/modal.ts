import { Modal, Setting, type App } from 'obsidian';
import { CORE, MAX_LINES, MIN_LINES, clampLines, isEmptyRule, normalizeViewRule, type PropRule, type ViewRule, type WrapMode } from './rules';

const MODES: Record<WrapMode, string> = {
	core: 'One line (Obsidian default)',
	wrap: 'Wrap, show the full value',
	clamp: 'Wrap up to a number of lines',
};

export interface RuleModalOptions {
	title: string;
	/** Property ids in card order, such as "file.name" and "note.quote". */
	props: string[];
	/** True when props is the full list of the view. Then a rule of a property that is not in props shows as a row to delete. */
	propsKnown?: boolean;
	label: (prop: string) => string;
	initial: ViewRule | null;
	/** Called after each change, with the full rule. The cards follow at once. */
	onChange: (rule: ViewRule) => Promise<void>;
}

/** Edits the rule of one view: one row for all properties, then one row for each property of the view. */
export class RuleModal extends Modal {
	private rule: ViewRule;
	private isOpen = false;
	private rowsEl: HTMLElement | null = null;
	private statusEl: HTMLElement | null = null;

	constructor(
		app: App,
		private readonly opts: RuleModalOptions,
	) {
		super(app);
		this.rule = normalizeViewRule(opts.initial ?? { props: {}, all: CORE });
		this.modalEl.addClass('bcw-modal');
	}

	onOpen(): void {
		this.isOpen = true;
		this.setTitle(this.opts.title);
		this.contentEl.empty();
		this.rowsEl = this.contentEl.createDiv({ cls: 'bcw-modal-rows' });
		this.statusEl = this.contentEl.createEl('p', {
			cls: 'bcw-status',
			attr: { role: 'status', 'aria-live': 'polite' },
		});
		this.draw();
	}

	onClose(): void {
		this.isOpen = false;
		this.rowsEl = null;
		this.statusEl = null;
		this.contentEl.empty();
	}

	private draw(focusKey?: string): void {
		const container = this.rowsEl;
		if (!container) return;
		container.empty();
		container.createEl('p', { text: 'Choose how each property shows on the cards of this view. The change shows at once. Obsidian gives the properties after the title one shared height, so each of them gets the space of the largest line count.', cls: 'setting-item-description' });
		this.row(container, 'all', 'All properties', 'For each property that has no row of its own below.', this.rule.all, false, (r) => {
			this.rule = { ...this.rule, all: r ?? CORE };
		});
		for (const prop of this.opts.props) {
			const own = this.rule.props[prop];
			this.row(container, prop, this.opts.label(prop), own ? '' : 'Uses the "All properties" row.', own ?? null, true, (r) => {
				const props = { ...this.rule.props };
				if (r === null) delete props[prop];
				else props[prop] = r;
				this.rule = { ...this.rule, props };
			});
		}
		if (this.opts.propsKnown) {
			// A rule of a property that is not on the cards (for example after a rename of the property) does nothing.
			for (const prop of Object.keys(this.rule.props)) {
				if (this.opts.props.includes(prop)) continue;
				const propLabel = this.opts.label(prop);
				const setting = new Setting(container).setName(propLabel).setDesc('Not on the cards of this view, so this rule does nothing.');
				setting.settingEl.addClass('bcw-orphan-row');
				setting.addExtraButton((b) => {
					b.setIcon('trash')
						.setTooltip('Delete this rule')
						.onClick(() => {
							const props = { ...this.rule.props };
							delete props[prop];
							this.rule = { ...this.rule, props };
							void this.commit(`Deleted unused rule for ${propLabel}.`, 'mode:all');
						});
					b.extraSettingsEl.setAttr('aria-label', `Delete unused rule for ${propLabel}`);
					b.extraSettingsEl.setAttr('data-bcw-control', `orphan:${prop}`);
				});
			}
		}
		if (!isEmptyRule(this.rule)) {
			const reset = new Setting(container).setName('Reset view rules').setDesc('Clear all wrap rules for this view and restore the default one-line layout.');
			reset.settingEl.addClass('bcw-reset-row');
			reset.addButton((b) => {
				b.setButtonText('Reset all')
					.setDestructive()
					.onClick(() => {
						this.rule = { props: {}, all: { ...CORE } };
						void this.commit('Reset all wrap rules for this view.', 'mode:all');
					});
				b.buttonEl.setAttr('data-bcw-control', 'reset');
			});
		}
		if (focusKey) {
			const controls = Array.from(container.querySelectorAll<HTMLElement>('[data-bcw-control]'));
			const target =
				controls.find((el) => el.getAttribute('data-bcw-control') === focusKey) ??
				controls.find((el) => el.getAttribute('data-bcw-control') === 'mode:all');
			target?.focus();
		}
	}

	/** One row: a mode dropdown and, for clamp and wrap, a line count. A property row has the extra choice "Same as all properties". */
	private row(parent: HTMLElement, controlKey: string, name: string, desc: string, value: PropRule | null, inherit: boolean, set: (r: PropRule | null) => void): void {
		const setting = new Setting(parent).setName(name);
		if (desc) setting.setDesc(desc);
		setting.settingEl.addClass('bcw-rule-row');
		setting.addDropdown((dd) => {
			dd.selectEl.setAttr('aria-label', `Wrap mode for ${name}`);
			dd.selectEl.setAttr('data-bcw-control', `mode:${controlKey}`);
			if (inherit) dd.addOption('inherit', 'Same as all properties');
			for (const [k, v] of Object.entries(MODES)) dd.addOption(k, v);
			dd.setValue(value ? value.mode : 'inherit');
			dd.onChange((v) => {
				if (v === 'inherit') set(null);
				else set({ mode: v as WrapMode, lines: value?.lines ?? 3 });
				void this.commit(`Updated wrap mode for ${name}.`, `mode:${controlKey}`);
			});
		});
		if (value && value.mode !== 'core') {
			const mode = value.mode;
			setting.addDropdown((dd) => {
				dd.selectEl.setAttr('aria-label', `Line count for ${name}`);
				dd.selectEl.setAttr('data-bcw-control', `lines:${controlKey}`);
				for (let n = MIN_LINES; n <= MAX_LINES; n++) dd.addOption(String(n), `${n} ${n === 1 ? 'line' : 'lines'}`);
				dd.setValue(String(clampLines(value.lines)));
				dd.onChange((v) => {
					const lines = clampLines(v);
					set({ mode, lines });
					void this.commit(`Updated line count for ${name} to ${lines} ${lines === 1 ? 'line' : 'lines'}.`, `lines:${controlKey}`);
				});
			});
		}
	}

	private setStatus(message: string, isError: boolean): void {
		if (!this.statusEl) return;
		this.statusEl.textContent = message;
		this.statusEl.toggleClass('is-error', isError);
	}

	private async commit(statusMessage: string, focusKey?: string): Promise<void> {
		let failed = false;
		try {
			await this.opts.onChange(this.rule);
		} catch {
			failed = true;
		}
		if (!this.isOpen) return;
		this.setStatus(failed ? 'Could not save wrap rule. Try again.' : statusMessage, failed);
		// Draw the rows again even when the save fails, so the line count shows for the new mode.
		this.draw(focusKey);
	}
}
