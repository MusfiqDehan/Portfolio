import { createMachine, type MachineInstance } from '../fsm';
import { ROLE_MAP, ROLES, type RoleId } from '../../data/roles';

export type RoleLensContext = {
	nodes: string[];
	focusTab: boolean;
	updateUrl: boolean;
};

export type RoleLensEvent =
	| { type: 'SELECT'; roleId: RoleId; focusTab?: boolean; updateUrl?: boolean }
	| { type: 'NEXT' }
	| { type: 'PREV' }
	| { type: 'FIRST' }
	| { type: 'LAST' }
	| { type: 'POPSTATE'; roleId: RoleId };

const VALID_ROLES = new Set<string>(ROLES.map((r) => r.id));

export function isRoleId(value: string | null | undefined): value is RoleId {
	return Boolean(value && VALID_ROLES.has(value));
}

function readRoleFromUrl(defaultRole: RoleId): RoleId {
	if (typeof window === 'undefined') return defaultRole;
	const param = new URL(window.location.href).searchParams.get('role');
	return isRoleId(param) ? param : defaultRole;
}

export function initRoleLensMachine(): MachineInstance<RoleId, RoleLensEvent, RoleLensContext> | undefined {
	const consoleEl = document.querySelector<HTMLElement>('.role-console');
	if (!consoleEl) return undefined;

	const tabs = Array.from(consoleEl.querySelectorAll<HTMLButtonElement>('[data-role-tab]'));
	const panels = Array.from(consoleEl.querySelectorAll<HTMLElement>('[data-role-panel]'));
	const roleOrder: RoleId[] = tabs
		.map((t) => t.dataset.roleTab)
		.filter((id): id is RoleId => isRoleId(id));

	const fallbackRole: RoleId = roleOrder[0] ?? 'fullstack';
	const initialRole = readRoleFromUrl(fallbackRole);

	function getNodesForRole(roleId: RoleId): string[] {
		const tabNodes = tabs.find((t) => t.dataset.roleTab === roleId)?.dataset.nodes;
		if (tabNodes) return tabNodes.split(',').filter(Boolean);
		return ROLE_MAP[roleId]?.nodes ?? [];
	}

	const machine = createMachine<RoleId, RoleLensEvent, RoleLensContext>({
		id: 'roleConsole',
		initial: initialRole,
		context: {
			nodes: getNodesForRole(initialRole),
			focusTab: false,
			updateUrl: false,
		},
		element: consoleEl,
		states: {
			fullstack: {},
			backend: {},
			ai: {},
			devops: {},
			software: {},
		},
		on: {
			SELECT: (_ctx, event) => {
				if (!isRoleId(event.roleId)) return;
				return {
					state: event.roleId,
					context: {
						nodes: getNodesForRole(event.roleId),
						focusTab: Boolean(event.focusTab),
						updateUrl: Boolean(event.updateUrl),
					},
				};
			},
			NEXT: (_ctx, _event, state) => {
				const idx = roleOrder.indexOf(state);
				const nextRole = roleOrder[(idx + 1) % roleOrder.length] ?? fallbackRole;
				return {
					state: nextRole,
					context: {
						nodes: getNodesForRole(nextRole),
						focusTab: true,
						updateUrl: true,
					},
				};
			},
			PREV: (_ctx, _event, state) => {
				const idx = roleOrder.indexOf(state);
				const nextRole = roleOrder[(idx - 1 + roleOrder.length) % roleOrder.length] ?? fallbackRole;
				return {
					state: nextRole,
					context: {
						nodes: getNodesForRole(nextRole),
						focusTab: true,
						updateUrl: true,
					},
				};
			},
			FIRST: () => {
				const nextRole = roleOrder[0] ?? fallbackRole;
				return {
					state: nextRole,
					context: {
						nodes: getNodesForRole(nextRole),
						focusTab: true,
						updateUrl: true,
					},
				};
			},
			LAST: () => {
				const nextRole = roleOrder[roleOrder.length - 1] ?? fallbackRole;
				return {
					state: nextRole,
					context: {
						nodes: getNodesForRole(nextRole),
						focusTab: true,
						updateUrl: true,
					},
				};
			},
			POPSTATE: (_ctx, event) => ({
				state: event.roleId,
				context: {
					nodes: getNodesForRole(event.roleId),
					focusTab: false,
					updateUrl: false,
				},
			}),
		},
		onChange(roleId, ctx) {
			for (const tab of tabs) {
				const on = tab.dataset.roleTab === roleId;
				tab.classList.toggle('is-selected', on);
				tab.setAttribute('aria-selected', String(on));
				tab.setAttribute('data-state', on ? 'selected' : 'idle');
				tab.tabIndex = on ? 0 : -1;
				if (on && ctx.focusTab) tab.focus();
			}

			for (const panel of panels) {
				const on = panel.dataset.rolePanel === roleId;
				panel.classList.toggle('is-selected', on);
				panel.setAttribute('data-state', on ? 'selected' : 'idle');
			}

			// Sync hero spec rows and footer role indicators if present on the page.
			document.querySelectorAll<HTMLElement>('.spec__row[data-role], .footer-roles li[data-role]').forEach((el) => {
				el.setAttribute('data-state', el.dataset.role === roleId ? 'selected' : 'idle');
			});

			// Retint the whole page to this role's accent.
			document.documentElement.dataset.role = roleId;

			if (ctx.updateUrl) {
				const url = new URL(window.location.href);
				if (roleId === fallbackRole) url.searchParams.delete('role');
				else url.searchParams.set('role', roleId);
				history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
			}

			window.dispatchEvent(new CustomEvent('role:change', { detail: { roleId, nodes: ctx.nodes } }));
		},
	});

	tabs.forEach((tab) => {
		tab.addEventListener('click', () => {
			const roleId = tab.dataset.roleTab;
			if (isRoleId(roleId)) {
				machine.send({ type: 'SELECT', roleId, updateUrl: true });
			}
		});
	});

	consoleEl.querySelector('[role="tablist"]')?.addEventListener('keydown', (e) => {
		const event = e as KeyboardEvent;
		if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
			event.preventDefault();
			machine.send({ type: 'NEXT' });
		} else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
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
		machine.send({ type: 'POPSTATE', roleId: readRoleFromUrl(fallbackRole) });
	});

	return machine;
}
