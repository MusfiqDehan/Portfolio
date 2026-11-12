/**
 * Zero-dependency Finite State Machine (FSM) kernel.
 *
 * Elevates UX, DX, and AX simultaneously:
 * - UX: Eliminates impossible states, race conditions, and forgotten ARIA/DOM updates
 *   by funneling all transitions through a single deterministic state + context reducer.
 * - DX: Strongly typed states, events, and contexts with declarative state tables.
 * - AX: Automatically projects machine state onto `data-state` in the DOM and registers
 *   every active machine in `window.__PORTFOLIO_MACHINES__` for deterministic inspection
 *   and programmatic control by browser agents and automated tests.
 */

export type MachineEvent = { type: string };

export type TransitionObject<S extends string, C> = {
	state?: S;
	context?: Partial<C>;
	effect?: () => void;
};

export type TransitionResult<S extends string, C> = S | TransitionObject<S, C> | void | undefined;

export type EventHandler<S extends string, E extends MachineEvent, C, K extends E['type']> = (
	ctx: Readonly<C>,
	event: Extract<E, { type: K }>,
	state: S
) => TransitionResult<S, C>;

export type TransitionMap<S extends string, E extends MachineEvent, C> = {
	[K in E['type']]?: EventHandler<S, E, C, K>;
};

export interface StateNode<S extends string, E extends MachineEvent, C> {
	on?: TransitionMap<S, E, C>;
}

export interface MachineConfig<S extends string, E extends MachineEvent, C extends object> {
	/** Unique identifier used in `window.__PORTFOLIO_MACHINES__`. */
	id: string;
	/** Initial state of the machine. */
	initial: S;
	/** Extended state / context owned by the machine. */
	context: C;
	/** Optional root element whose `data-state` attribute tracks `state`. */
	element?: Element | null;
	/** Per-state transition table. */
	states: Record<S, StateNode<S, E, C>>;
	/** Global transitions handled regardless of the current state (unless overridden by the active state). */
	on?: TransitionMap<S, E, C>;
	/** Side-effect hook invoked on initialization and after every handled transition. */
	onChange?: (state: S, ctx: Readonly<C>, event: E | { type: '__INIT__' }, prevState: S) => void;
}

export type MachineListener<S extends string, E extends MachineEvent, C> = (
	state: S,
	ctx: Readonly<C>,
	event: E,
	prevState: S
) => void;

export interface MachineInstance<S extends string, E extends MachineEvent, C extends object> {
	readonly id: string;
	getState(): S;
	getContext(): Readonly<C>;
	send(event: E): S;
	subscribe(listener: MachineListener<S, E, C>): () => void;
	destroy(): void;
}

declare global {
	interface Window {
		__PORTFOLIO_MACHINES__?: Map<string, MachineInstance<any, any, any>>;
	}
}

export function getMachineRegistry(): Map<string, MachineInstance<any, any, any>> | undefined {
	if (typeof window === 'undefined') return undefined;
	if (!window.__PORTFOLIO_MACHINES__) {
		window.__PORTFOLIO_MACHINES__ = new Map();
	}
	return window.__PORTFOLIO_MACHINES__;
}

export function createMachine<S extends string, E extends MachineEvent, C extends object>(
	config: MachineConfig<S, E, C>
): MachineInstance<S, E, C> {
	let currentState: S = config.initial;
	let currentContext: C = { ...config.context };
	const listeners = new Set<MachineListener<S, E, C>>();

	function syncDomAttribute(state: S) {
		if (config.element) {
			config.element.setAttribute('data-state', state);
		}
	}

	syncDomAttribute(currentState);
	config.onChange?.(currentState, currentContext, { type: '__INIT__' }, currentState);

	const instance: MachineInstance<S, E, C> = {
		id: config.id,
		getState() {
			return currentState;
		},
		getContext() {
			return currentContext;
		},
		send(event: E): S {
			const stateNode = config.states[currentState];
			const eventType = event.type as E['type'];
			const handler = (stateNode?.on?.[eventType] ?? config.on?.[eventType]) as
				| ((ctx: Readonly<C>, ev: E, st: S) => TransitionResult<S, C>)
				| undefined;

			if (!handler) return currentState;

			const result = handler(currentContext, event, currentState);
			if (result === undefined) return currentState;

			const prevState = currentState;
			let effect: (() => void) | undefined;

			if (typeof result === 'string') {
				currentState = result;
			} else {
				if (result.state !== undefined) {
					currentState = result.state;
				}
				if (result.context !== undefined) {
					currentContext = { ...currentContext, ...result.context };
				}
				effect = result.effect;
			}

			syncDomAttribute(currentState);
			config.onChange?.(currentState, currentContext, event, prevState);
			effect?.();

			for (const listener of listeners) {
				listener(currentState, currentContext, event, prevState);
			}

			return currentState;
		},
		subscribe(listener: MachineListener<S, E, C>) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		destroy() {
			listeners.clear();
			getMachineRegistry()?.delete(config.id);
		},
	};

	getMachineRegistry()?.set(config.id, instance);
	return instance;
}
