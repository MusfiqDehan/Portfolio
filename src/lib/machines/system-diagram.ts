import { createMachine, getMachineRegistry, type MachineInstance } from '../fsm';
import { ARCH_NODES } from '../../data/architecture';
import { ROLE_MAP, type RoleId } from '../../data/roles';
import { isRoleId } from './role-lens';

export type DiagramInspectionState = 'idle' | 'previewing' | 'pinned';

export type DiagramContext = {
	focusRole: RoleId | 'all';
	litNodes: string[];
	hoveredNode: string | null;
	focusedNode: string | null;
	pinnedNode: string | null;
};

export type DiagramEvent =
	| { type: 'ROLE_CHANGE'; roleId: RoleId | 'all'; nodes: string[] }
	| { type: 'NODE_HOVER_ENTER'; nodeId: string }
	| { type: 'NODE_HOVER_LEAVE'; nodeId: string }
	| { type: 'NODE_FOCUS'; nodeId: string }
	| { type: 'NODE_BLUR'; nodeId: string }
	| { type: 'NODE_TOGGLE_PIN'; nodeId: string }
	| { type: 'UNPIN' };

const NODE_DETAIL = new Map(ARCH_NODES.map((n) => [n.id, { label: n.label, text: n.detail }]));

function resolveInspectionState(ctx: DiagramContext): DiagramInspectionState {
	if (ctx.pinnedNode) return 'pinned';
	if (ctx.hoveredNode || ctx.focusedNode) return 'previewing';
	return 'idle';
}

function resolveInitialRoleFocus(): { roleId: RoleId | 'all'; nodes: string[] } {
	const roleMachine = getMachineRegistry()?.get('roleConsole');
	if (roleMachine) {
		const state = roleMachine.getState();
		const ctx = roleMachine.getContext() as { nodes?: string[] };
		if (isRoleId(state)) {
			return { roleId: state, nodes: ctx.nodes ?? ROLE_MAP[state].nodes };
		}
	}
	const docRole = document.documentElement.dataset.role;
	if (isRoleId(docRole)) {
		return { roleId: docRole, nodes: ROLE_MAP[docRole].nodes };
	}
	return { roleId: 'all', nodes: [] };
}

export function initSystemDiagramMachines(): MachineInstance<
	DiagramInspectionState,
	DiagramEvent,
	DiagramContext
>[] {
	const diagrams = Array.from(document.querySelectorAll<HTMLElement>('.sysd'));
	if (!diagrams.length) return [];

	const initialFocus = resolveInitialRoleFocus();
	const instances: MachineInstance<DiagramInspectionState, DiagramEvent, DiagramContext>[] = [];

	diagrams.forEach((diagram, index) => {
		const readout = diagram.querySelector<HTMLElement>('.sysd__readout');
		const keyEl = readout?.querySelector<HTMLElement>('.sysd__readout-key');
		const valEl = readout?.querySelector<HTMLElement>('.sysd__readout-val');
		const idleCopy = {
			key: keyEl?.textContent ?? 'Hover a node',
			val: valEl?.textContent ?? '',
		};

		const nodeEls = Array.from(diagram.querySelectorAll<SVGGElement>('.sysd__node'));
		const edgeEls = Array.from(diagram.querySelectorAll<SVGGElement>('.sysd__edge'));
		const machineId = diagram.id ? `systemDiagram:${diagram.id}` : `systemDiagram:${index}`;

		const machine = createMachine<DiagramInspectionState, DiagramEvent, DiagramContext>({
			id: machineId,
			initial: 'idle',
			context: {
				focusRole: initialFocus.roleId,
				litNodes: initialFocus.nodes,
				hoveredNode: null,
				focusedNode: null,
				pinnedNode: null,
			},
			element: diagram,
			states: {
				idle: {},
				previewing: {},
				pinned: {},
			},
			on: {
				ROLE_CHANGE: (ctx, event) => {
					const next: DiagramContext = {
						...ctx,
						focusRole: event.roleId,
						litNodes: event.nodes,
					};
					return { state: resolveInspectionState(next), context: next };
				},
				NODE_HOVER_ENTER: (ctx, event) => {
					const next: DiagramContext = { ...ctx, hoveredNode: event.nodeId };
					return { state: resolveInspectionState(next), context: next };
				},
				NODE_HOVER_LEAVE: (ctx, event) => {
					if (ctx.hoveredNode !== event.nodeId) return;
					const next: DiagramContext = { ...ctx, hoveredNode: null };
					return { state: resolveInspectionState(next), context: next };
				},
				NODE_FOCUS: (ctx, event) => {
					const next: DiagramContext = { ...ctx, focusedNode: event.nodeId };
					return { state: resolveInspectionState(next), context: next };
				},
				NODE_BLUR: (ctx, event) => {
					if (ctx.focusedNode !== event.nodeId) return;
					const next: DiagramContext = { ...ctx, focusedNode: null };
					return { state: resolveInspectionState(next), context: next };
				},
				NODE_TOGGLE_PIN: (ctx, event) => {
					const pinnedNode = ctx.pinnedNode === event.nodeId ? null : event.nodeId;
					const next: DiagramContext = { ...ctx, pinnedNode };
					return { state: resolveInspectionState(next), context: next };
				},
				UNPIN: (ctx) => {
					if (!ctx.pinnedNode) return;
					const next: DiagramContext = { ...ctx, pinnedNode: null };
					return { state: resolveInspectionState(next), context: next };
				},
			},
			onChange(_state, ctx) {
				diagram.dataset.focus = ctx.focusRole;
				const litSet = new Set(ctx.litNodes);
				// Priority: hovered node peeks temporarily; otherwise pinned node holds the readout;
				// otherwise keyboard-focused node displays; otherwise idle.
				const activeNodeId = ctx.hoveredNode ?? ctx.pinnedNode ?? ctx.focusedNode ?? null;

				for (const nodeEl of nodeEls) {
					const id = nodeEl.dataset.node ?? '';
					const isLit = litSet.has(id);
					const isPinned = ctx.pinnedNode === id;
					const isActive = activeNodeId === id || isPinned;

					nodeEl.classList.toggle('is-lit', isLit);
					nodeEl.classList.toggle('is-active', isActive);
					nodeEl.classList.toggle('is-pinned', isPinned);
					nodeEl.setAttribute('aria-pressed', String(isPinned));
					nodeEl.setAttribute(
						'data-state',
						isPinned ? 'pinned' : isActive ? 'active' : isLit ? 'lit' : 'dim'
					);
				}

				for (const edgeEl of edgeEls) {
					const from = edgeEl.getAttribute('data-from') ?? '';
					const to = edgeEl.getAttribute('data-to') ?? '';
					const isLit = litSet.has(from) && litSet.has(to);
					edgeEl.classList.toggle('is-lit', isLit);
					edgeEl.setAttribute('data-state', isLit ? 'lit' : 'dim');
				}

				if (keyEl && valEl) {
					const detail = activeNodeId ? NODE_DETAIL.get(activeNodeId) : null;
					keyEl.textContent = detail ? detail.label : idleCopy.key;
					valEl.textContent = detail ? detail.text : idleCopy.val;
				}
			},
		});

		nodeEls.forEach((nodeEl, idx) => {
			const id = nodeEl.dataset.node;
			if (!id) return;

			nodeEl.addEventListener('pointerenter', () =>
				machine.send({ type: 'NODE_HOVER_ENTER', nodeId: id })
			);
			nodeEl.addEventListener('pointerleave', () =>
				machine.send({ type: 'NODE_HOVER_LEAVE', nodeId: id })
			);
			nodeEl.addEventListener('focus', () => machine.send({ type: 'NODE_FOCUS', nodeId: id }));
			nodeEl.addEventListener('blur', () => machine.send({ type: 'NODE_BLUR', nodeId: id }));
			nodeEl.addEventListener('click', () =>
				machine.send({ type: 'NODE_TOGGLE_PIN', nodeId: id })
			);

			nodeEl.addEventListener('keydown', (e) => {
				const event = e as KeyboardEvent;
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					machine.send({ type: 'NODE_TOGGLE_PIN', nodeId: id });
				} else if (event.key === 'Escape') {
					event.preventDefault();
					machine.send({ type: 'UNPIN' });
				} else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
					event.preventDefault();
					nodeEls[(idx + 1) % nodeEls.length]?.focus();
				} else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
					event.preventDefault();
					nodeEls[(idx - 1 + nodeEls.length) % nodeEls.length]?.focus();
				} else if (event.key === 'Home') {
					event.preventDefault();
					nodeEls[0]?.focus();
				} else if (event.key === 'End') {
					event.preventDefault();
					nodeEls[nodeEls.length - 1]?.focus();
				}
			});
		});

		instances.push(machine);
	});

	window.addEventListener('role:change', (event) => {
		const detail = (event as CustomEvent<{ nodes: string[]; roleId: string | null }>).detail;
		const roleId = isRoleId(detail?.roleId) ? detail.roleId : 'all';
		const nodes = detail?.nodes ?? [];
		for (const machine of instances) {
			machine.send({ type: 'ROLE_CHANGE', roleId, nodes });
		}
	});

	return instances;
}
