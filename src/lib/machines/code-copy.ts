import { createMachine, type MachineInstance } from '../fsm';

export type CodeCopyState = 'idle' | 'copied' | 'error';

export type CodeCopyContext = {
	code: string;
	timer: number | null;
};

export type CodeCopyEvent =
	| { type: 'COPY' }
	| { type: 'SUCCESS' }
	| { type: 'FAIL' }
	| { type: 'RESET' };

const LANG_DISPLAY: Record<string, string> = {
	py: 'Python',
	python: 'Python',
	ts: 'TypeScript',
	typescript: 'TypeScript',
	js: 'JavaScript',
	javascript: 'JavaScript',
	sql: 'SQL',
	bash: 'Bash',
	sh: 'Shell',
	yaml: 'YAML',
	yml: 'YAML',
	toml: 'TOML',
	json: 'JSON',
	text: 'Plaintext',
	plaintext: 'Plaintext',
};

const COPY_ICON_SVG =
	'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

const CHECK_ICON_SVG =
	'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

/**
 * Initializes code copy buttons and language headers for all code blocks
 * within .article-body and any standalone .astro-code blocks.
 */
export function initCodeCopyMachines(): Map<string, MachineInstance<CodeCopyState, CodeCopyEvent, CodeCopyContext>> {
	const machines = new Map<string, MachineInstance<CodeCopyState, CodeCopyEvent, CodeCopyContext>>();
	const codeBlocks = Array.from(document.querySelectorAll<HTMLPreElement>('pre.astro-code'));

	codeBlocks.forEach((pre, index) => {
		// Prevent double initialization
		if (pre.dataset.hasCopy === 'true') return;
		pre.dataset.hasCopy = 'true';

		const rawLang = pre.getAttribute('data-language') ?? '';
		const displayLang = LANG_DISPLAY[rawLang.toLowerCase()] ?? (rawLang ? rawLang.toUpperCase() : 'CODE');
		const codeText = pre.querySelector('code')?.innerText ?? pre.innerText;

		// Create outer container
		const wrapper = document.createElement('div');
		wrapper.className = 'code-block';
		if (rawLang) wrapper.setAttribute('data-language', rawLang);

		// Create header bar
		const header = document.createElement('div');
		header.className = 'code-block__header';

		const langBadge = document.createElement('span');
		langBadge.className = 'code-block__lang';
		langBadge.textContent = displayLang;

		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'code-block__copy';
		button.setAttribute('aria-label', `Copy ${displayLang} code snippet to clipboard`);
		button.setAttribute('title', 'Copy code');

		const iconSlot = document.createElement('span');
		iconSlot.className = 'code-block__copy-icon';
		iconSlot.innerHTML = COPY_ICON_SVG;

		const textSlot = document.createElement('span');
		textSlot.className = 'code-block__copy-text';
		textSlot.textContent = 'Copy';

		button.appendChild(iconSlot);
		button.appendChild(textSlot);
		header.appendChild(langBadge);
		header.appendChild(button);

		// Insert wrapper into DOM
		pre.parentNode?.insertBefore(wrapper, pre);
		wrapper.appendChild(header);
		wrapper.appendChild(pre);

		const machineId = `codeCopy:${index}`;

		const machine = createMachine<CodeCopyState, CodeCopyEvent, CodeCopyContext>({
			id: machineId,
			initial: 'idle',
			context: {
				code: codeText,
				timer: null,
			},
			element: button,
			states: {
				idle: {
					on: {
						COPY: (ctx) => {
							if (ctx.timer) window.clearTimeout(ctx.timer);

							// Attempt modern clipboard write
							if (navigator.clipboard && window.isSecureContext) {
								navigator.clipboard
									.writeText(ctx.code)
									.then(() => machine.send({ type: 'SUCCESS' }))
									.catch(() => fallbackCopy(ctx.code, machine));
							} else {
								fallbackCopy(ctx.code, machine);
							}
							return undefined;
						},
						SUCCESS: () => {
							const timer = window.setTimeout(() => {
								machine.send({ type: 'RESET' });
							}, 2000);
							return { state: 'copied', context: { timer } };
						},
						FAIL: () => {
							const timer = window.setTimeout(() => {
								machine.send({ type: 'RESET' });
							}, 2500);
							return { state: 'error', context: { timer } };
						},
					},
				},
				copied: {
					on: {
						RESET: (ctx) => {
							if (ctx.timer) window.clearTimeout(ctx.timer);
							return { state: 'idle', context: { timer: null } };
						},
						COPY: (ctx) => {
							if (ctx.timer) window.clearTimeout(ctx.timer);
							const timer = window.setTimeout(() => {
								machine.send({ type: 'RESET' });
							}, 2000);
							return { context: { timer } };
						},
					},
				},
				error: {
					on: {
						RESET: (ctx) => {
							if (ctx.timer) window.clearTimeout(ctx.timer);
							return { state: 'idle', context: { timer: null } };
						},
						COPY: (ctx) => {
							if (ctx.timer) window.clearTimeout(ctx.timer);
							fallbackCopy(ctx.code, machine);
							return undefined;
						},
						SUCCESS: () => {
							const timer = window.setTimeout(() => {
								machine.send({ type: 'RESET' });
							}, 2000);
							return { state: 'copied', context: { timer } };
						},
						FAIL: () => {
							const timer = window.setTimeout(() => {
								machine.send({ type: 'RESET' });
							}, 2500);
							return { context: { timer } };
						},
					},
				},
			},
			onChange(state) {
				if (state === 'copied') {
					iconSlot.innerHTML = CHECK_ICON_SVG;
					textSlot.textContent = 'Copied!';
					button.setAttribute('aria-label', 'Code copied to clipboard');
				} else if (state === 'error') {
					iconSlot.innerHTML = COPY_ICON_SVG;
					textSlot.textContent = 'Failed';
					button.setAttribute('aria-label', 'Failed to copy code');
				} else {
					iconSlot.innerHTML = COPY_ICON_SVG;
					textSlot.textContent = 'Copy';
					button.setAttribute('aria-label', `Copy ${displayLang} code snippet to clipboard`);
				}
			},
		});

		button.addEventListener('click', () => {
			machine.send({ type: 'COPY' });
		});

		machines.set(machineId, machine);
	});

	return machines;
}

function fallbackCopy(
	text: string,
	machine: MachineInstance<CodeCopyState, CodeCopyEvent, CodeCopyContext>
) {
	try {
		const textArea = document.createElement('textarea');
		textArea.value = text;
		textArea.style.position = 'fixed';
		textArea.style.top = '-9999px';
		textArea.style.left = '-9999px';
		textArea.setAttribute('readonly', '');
		document.body.appendChild(textArea);
		textArea.select();
		const successful = document.execCommand('copy');
		document.body.removeChild(textArea);
		if (successful) {
			machine.send({ type: 'SUCCESS' });
		} else {
			machine.send({ type: 'FAIL' });
		}
	} catch {
		machine.send({ type: 'FAIL' });
	}
}
