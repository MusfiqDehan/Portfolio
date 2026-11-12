import { createMachine, type MachineInstance } from '../fsm';

export type FilterGroupContext = {
	selected: string;
	shownCount: number;
	totalCount: number;
	animate: boolean;
	updateUrl: boolean;
	focusTab: boolean;
};

export type FilterGroupEvent =
	| { type: 'SELECT'; value: string; animate?: boolean; updateUrl?: boolean; focusTab?: boolean }
	| { type: 'NEXT' }
	| { type: 'PREV' }
	| { type: 'FIRST' }
	| { type: 'LAST' }
	| { type: 'POPSTATE'; value: string };

/**
 * Initializes all `<div data-filter>` card-grid filter machines (Work & Writing pages).
 */
export function initFilterGroupMachines(): MachineInstance<string, FilterGroupEvent, FilterGroupContext>[] {
	const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-filter]:not(button)'));
	const instances: MachineInstance<string, FilterGroupEvent, FilterGroupContext>[] = [];

	groups.forEach((group, idx) => {
		const grid = document.querySelector<HTMLElement>(group.dataset.target ?? '');
		const track = group.querySelector<HTMLElement>('.ftabs__track');
		if (!grid || !track) return;

		const tabs = Array.from(group.querySelectorAll<HTMLButtonElement>('.ftab'));
		const values = tabs.map((t) => t.dataset.value ?? 'all');
		const status = group.querySelector<HTMLElement>('[data-filter-status]');
		const param = group.dataset.param || 'category';
		const noun = group.dataset.noun || 'items';
		const nounOne = group.dataset.nounOne || noun;
		const items = Array.from(grid.children) as HTMLElement[];

		const stateNodes: Record<string, {}> = {};
		for (const v of values) stateNodes[v] = {};

		function readUrlValue(): string {
			const req = new URL(window.location.href).searchParams.get(param);
			return req && values.includes(req) ? req : 'all';
		}

		const initialValue = readUrlValue();
		const machineId = group.id ? `filter:${group.id}` : `filter:${idx}`;

		const machine = createMachine<string, FilterGroupEvent, FilterGroupContext>({
			id: machineId,
			initial: initialValue,
			context: {
				selected: initialValue,
				shownCount: items.length,
				totalCount: items.length,
				animate: false,
				updateUrl: false,
				focusTab: false,
			},
			element: group,
			states: stateNodes,
			on: {
				SELECT: (ctx, event) => {
					if (!values.includes(event.value)) return;
					return {
						state: event.value,
						context: {
							...ctx,
							selected: event.value,
							animate: event.animate ?? true,
							updateUrl: event.updateUrl ?? true,
							focusTab: event.focusTab ?? false,
						},
					};
				},
				NEXT: (ctx, _ev, state) => {
					const i = values.indexOf(state);
					const nextVal = values[(i + 1) % values.length] ?? 'all';
					return {
						state: nextVal,
						context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
					};
				},
				PREV: (ctx, _ev, state) => {
					const i = values.indexOf(state);
					const nextVal = values[(i - 1 + values.length) % values.length] ?? 'all';
					return {
						state: nextVal,
						context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
					};
				},
				FIRST: (ctx) => {
					const nextVal = values[0] ?? 'all';
					return {
						state: nextVal,
						context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
					};
				},
				LAST: (ctx) => {
					const nextVal = values[values.length - 1] ?? 'all';
					return {
						state: nextVal,
						context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
					};
				},
				POPSTATE: (ctx, event) => {
					const nextVal = values.includes(event.value) ? event.value : 'all';
					return {
						state: nextVal,
						context: { ...ctx, selected: nextVal, animate: false, updateUrl: false, focusTab: false },
					};
				},
			},
			onChange(value, ctx) {
				let shown = 0;

				for (const item of items) {
					const match = value === 'all' || item.dataset.role === value;
					item.hidden = !match;
					item.setAttribute('data-filter-state', match ? 'visible' : 'hidden');
					if (match) {
						shown++;
						// A card filtered out before the reveal observer saw it would stay
						// at opacity 0 when brought back, so settle it explicitly.
						item.classList.add('is-revealed');
						item.setAttribute('data-state', 'revealed');
					}
				}

				if (ctx.animate) {
					grid.classList.remove('is-filter-swapping');
					void grid.offsetWidth;
					grid.classList.add('is-filter-swapping');
				}

				for (const tab of tabs) {
					const on = tab.dataset.value === value;
					tab.classList.toggle('is-on', on);
					tab.setAttribute('aria-checked', String(on));
					tab.setAttribute('data-state', on ? 'selected' : 'idle');
					tab.tabIndex = on ? 0 : -1;
					if (on) {
						if (ctx.focusTab) tab.focus();
						track.scrollTo({
							left: tab.offsetLeft - track.clientWidth / 2 + tab.clientWidth / 2,
							behavior: ctx.animate ? 'smooth' : 'auto',
						});
					}
				}

				if (status) {
					const name = tabs.find((t) => t.dataset.value === value)?.querySelector('.ftab__label')?.textContent;
					const word = shown === 1 ? nounOne : noun;
					status.textContent =
						value === 'all' ? `Showing all ${shown} ${word}.` : `Showing ${shown} ${word} in ${name}.`;
				}

				if (ctx.updateUrl) {
					const url = new URL(window.location.href);
					if (value === 'all') url.searchParams.delete(param);
					else url.searchParams.set(param, value);
					history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
				}
			},
		});

		grid.addEventListener('animationend', (e) => {
			if ((e as AnimationEvent).animationName === 'filterIn') {
				grid.classList.remove('is-filter-swapping');
			}
		});

		tabs.forEach((tab) => {
			tab.addEventListener('click', () => {
				if (tab.dataset.value) {
					machine.send({ type: 'SELECT', value: tab.dataset.value, animate: true, updateUrl: true });
				}
			});
		});

		track.addEventListener('keydown', (event) => {
			if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
				event.preventDefault();
				machine.send({ type: 'NEXT' });
			} else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
				event.preventDefault();
				machine.send({ type: 'PREV' });
			} else if (event.key === 'Home') {
				event.preventDefault();
				machine.send({ type: 'FIRST' });
			} else if (event.key === 'End') {
				event.preventDefault();
				machine.send({ type: 'LAST' });
			}
		});

		window.addEventListener('popstate', () => {
			machine.send({ type: 'POPSTATE', value: readUrlValue() });
		});

		instances.push(machine);
	});

	return instances;
}

/**
 * Initializes the Resume Skill Matrix filter machine (`mode: 'dim'`).
 * Brings full radio-group keyboard navigation, screen-reader status announcements,
 * and `?role=` URL deep-linking while dimming non-matching skills in place.
 */
export function initSkillMatrixMachine():
	| MachineInstance<string, FilterGroupEvent, FilterGroupContext>
	| undefined {
	const container = document.querySelector<HTMLElement>('.matrix-filter');
	const matrix = document.getElementById('skillMatrix');
	if (!container || !matrix) return undefined;

	const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>('.mfilter'));
	const values = buttons.map((b) => b.dataset.filter ?? 'all');
	const skills = Array.from(matrix.querySelectorAll<HTMLElement>('.skill'));
	const groups = Array.from(matrix.querySelectorAll<HTMLElement>('.mgroup'));
	const status = container.querySelector<HTMLElement>('[data-filter-status]');

	const stateNodes: Record<string, {}> = {};
	for (const v of values) stateNodes[v] = {};

	function readUrlRole(): string {
		const params = new URL(window.location.href).searchParams;
		const req = params.get('role') ?? params.get('category');
		return req && values.includes(req) ? req : 'all';
	}

	const initialValue = readUrlRole();

	const machine = createMachine<string, FilterGroupEvent, FilterGroupContext>({
		id: 'skillMatrix',
		initial: initialValue,
		context: {
			selected: initialValue,
			shownCount: skills.length,
			totalCount: skills.length,
			animate: false,
			updateUrl: false,
			focusTab: false,
		},
		element: container,
		states: stateNodes,
		on: {
			SELECT: (ctx, event) => {
				if (!values.includes(event.value)) return;
				return {
					state: event.value,
					context: {
						...ctx,
						selected: event.value,
						animate: event.animate ?? true,
						updateUrl: event.updateUrl ?? true,
						focusTab: event.focusTab ?? false,
					},
				};
			},
			NEXT: (ctx, _ev, state) => {
				const i = values.indexOf(state);
				const nextVal = values[(i + 1) % values.length] ?? 'all';
				return {
					state: nextVal,
					context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
				};
			},
			PREV: (ctx, _ev, state) => {
				const i = values.indexOf(state);
				const nextVal = values[(i - 1 + values.length) % values.length] ?? 'all';
				return {
					state: nextVal,
					context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
				};
			},
			FIRST: (ctx) => {
				const nextVal = values[0] ?? 'all';
				return {
					state: nextVal,
					context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
				};
			},
			LAST: (ctx) => {
				const nextVal = values[values.length - 1] ?? 'all';
				return {
					state: nextVal,
					context: { ...ctx, selected: nextVal, animate: true, updateUrl: true, focusTab: true },
				};
			},
			POPSTATE: (ctx, event) => {
				const nextVal = values.includes(event.value) ? event.value : 'all';
				return {
					state: nextVal,
					context: { ...ctx, selected: nextVal, animate: false, updateUrl: false, focusTab: false },
				};
			},
		},
		onChange(value, ctx) {
			for (const btn of buttons) {
				const on = btn.dataset.filter === value;
				btn.classList.toggle('is-on', on);
				btn.setAttribute('aria-checked', String(on));
				btn.setAttribute('data-state', on ? 'selected' : 'idle');
				btn.tabIndex = on ? 0 : -1;
				if (on && ctx.focusTab) btn.focus();
			}

			document.documentElement.dataset.role = value === 'all' ? '' : value;

			let activeSkills = 0;
			for (const skill of skills) {
				const match = value === 'all' || (skill.dataset.roles ?? '').split(' ').includes(value);
				skill.classList.toggle('is-dim', !match);
				skill.setAttribute('data-state', match ? 'lit' : 'dim');
				if (match) activeSkills++;
			}

			let activeGroups = 0;
			for (const group of groups) {
				const any = Array.from(group.querySelectorAll('.skill')).some((s) => !s.classList.contains('is-dim'));
				group.classList.toggle('is-empty', !any);
				group.setAttribute('data-state', any ? 'active' : 'empty');
				if (any) activeGroups++;
			}

			if (status) {
				const label = buttons.find((b) => b.dataset.filter === value)?.textContent?.trim() ?? value;
				status.textContent =
					value === 'all'
						? `Showing all ${activeSkills} skills across ${activeGroups} groups.`
						: `Highlighting ${activeSkills} ${label} skills across ${activeGroups} groups.`;
			}

			if (ctx.updateUrl) {
				const url = new URL(window.location.href);
				if (value === 'all') url.searchParams.delete('role');
				else url.searchParams.set('role', value);
				history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
			}
		},
	});

	buttons.forEach((button) => {
		button.addEventListener('click', () => {
			const val = button.dataset.filter;
			if (val) machine.send({ type: 'SELECT', value: val, animate: true, updateUrl: true });
		});
	});

	container.addEventListener('keydown', (event) => {
		if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
			event.preventDefault();
			machine.send({ type: 'NEXT' });
		} else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
			event.preventDefault();
			machine.send({ type: 'PREV' });
		} else if (event.key === 'Home') {
			event.preventDefault();
			machine.send({ type: 'FIRST' });
		} else if (event.key === 'End') {
			event.preventDefault();
			machine.send({ type: 'LAST' });
		}
	});

	window.addEventListener('popstate', () => {
		machine.send({ type: 'POPSTATE', value: readUrlRole() });
	});

	return machine;
}
