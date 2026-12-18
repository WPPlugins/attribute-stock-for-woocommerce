/******/ (() => { // webpackBootstrap
/******/ 	"use strict";

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/utils.js
// Store the references to globals in case someone tries to monkey patch these, causing the below
// to de-opt (this occurs often when using popular extensions).
var is_array = Array.isArray;
var index_of = Array.prototype.indexOf;
var includes = Array.prototype.includes;
var array_from = Array.from;
var object_keys = Object.keys;
var define_property = Object.defineProperty;
var get_descriptor = Object.getOwnPropertyDescriptor;
var get_descriptors = Object.getOwnPropertyDescriptors;
var object_prototype = Object.prototype;
var array_prototype = Array.prototype;
var get_prototype_of = Object.getPrototypeOf;
var is_extensible = Object.isExtensible;
var has_own_property = Object.prototype.hasOwnProperty;

/**
 * @param {any} thing
 * @returns {thing is Function}
 */
function is_function(thing) {
	return typeof thing === 'function';
}

const noop = () => {};

// Adapted from https://github.com/then/is-promise/blob/master/index.js
// Distributed under MIT License https://github.com/then/is-promise/blob/master/LICENSE

/**
 * @template [T=any]
 * @param {any} value
 * @returns {value is PromiseLike<T>}
 */
function is_promise(value) {
	return typeof value?.then === 'function';
}

/** @param {Function} fn */
function run(fn) {
	return fn();
}

/** @param {Array<() => void>} arr */
function run_all(arr) {
	for (var i = 0; i < arr.length; i++) {
		arr[i]();
	}
}

/**
 * `array.push(...items)` overflows the stack for large `items`.
 * @template T
 * @param {T[]} array
 * @param {T[]} items
 */
function push_array(array, items) {
	for (var i = 0; i < items.length; i++) {
		array.push(items[i]);
	}
}

/**
 * TODO replace with Promise.withResolvers once supported widely enough
 * @template [T=void]
 */
function deferred() {
	/** @type {(value: T) => void} */
	var resolve;

	/** @type {(reason: any) => void} */
	var reject;

	/** @type {Promise<T>} */
	var promise = new Promise((res, rej) => {
		resolve = res;
		reject = rej;
	});

	// @ts-expect-error
	return { promise, resolve, reject };
}

/**
 * @template V
 * @param {V} value
 * @param {V | (() => V)} fallback
 * @param {boolean} [lazy]
 * @returns {V}
 */
function fallback(value, fallback, lazy = false) {
	return value === undefined
		? lazy
			? /** @type {() => V} */ (fallback)()
			: /** @type {V} */ (fallback)
		: value;
}

/**
 * When encountering a situation like `let [a, b, c] = $derived(blah())`,
 * we need to stash an intermediate value that `a`, `b`, and `c` derive
 * from, in case it's an iterable
 * @template T
 * @param {ArrayLike<T> | Iterable<T>} value
 * @param {number} [n]
 * @returns {Array<T>}
 */
function to_array(value, n) {
	// return arrays unchanged
	if (Array.isArray(value)) {
		return value;
	}

	// if `n` is unspecified (indicates a rest element, which means
	// we're not concerned about unbounded iterables) convert to an
	// array with `Array.from`
	if (n === undefined) {
		return Array.from(value);
	}

	// if value is array-like but not iterable, copy at most `n` values
	if (!(Symbol.iterator in value)) {
		const length = Math.min(n, /** @type {ArrayLike<T>} */ (value).length);
		return Array.from({ length }, (_, i) => /** @type {ArrayLike<T>} */ (value)[i]);
	}

	// otherwise, populate an array with `n` values

	/** @type {T[]} */
	const array = [];

	for (const element of value) {
		array.push(element);
		if (array.length === n) break;
	}

	return array;
}

/**
 * @param {Record<string | symbol, unknown>} obj
 * @param {Array<string | symbol>} keys
 * @returns {Record<string | symbol, unknown>}
 */
function exclude_from_object(obj, keys) {
	/** @type {Record<string | symbol, unknown>} */
	var result = {};

	for (var key in obj) {
		if (!keys.includes(key)) {
			result[key] = obj[key];
		}
	}

	for (var symbol of Object.getOwnPropertySymbols(obj)) {
		if (Object.propertyIsEnumerable.call(obj, symbol) && !keys.includes(symbol)) {
			result[symbol] = obj[symbol];
		}
	}

	return result;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/constants.js
// General flags
const DERIVED = 1 << 1;
const EFFECT = 1 << 2;
const RENDER_EFFECT = 1 << 3;
/**
 * An effect that does not destroy its child effects when it reruns.
 * Runs as part of render effects, i.e. not eagerly as part of tree traversal or effect flushing.
 */
const MANAGED_EFFECT = 1 << 24;
/**
 * An effect that does not destroy its child effects when it reruns (like MANAGED_EFFECT).
 * Runs eagerly as part of tree traversal or effect flushing.
 */
const BLOCK_EFFECT = 1 << 4;
const BRANCH_EFFECT = 1 << 5;
const ROOT_EFFECT = 1 << 6;
const BOUNDARY_EFFECT = 1 << 7;
/**
 * Set on the effect that `pause_effect` was called on, i.e. the root of a paused subtree,
 * as opposed to its descendants which are merely `INERT`. This allows `resume_effect` on
 * an ancestor to skip subtrees that were paused for their own reasons (such as a block
 * whose condition is still false) rather than resurrecting them.
 */
const PAUSED = 1 << 8;
/**
 * Indicates that a reaction is connected to an effect root — either it is an effect,
 * or it is a derived that is depended on by at least one effect. If a derived has
 * no dependents, we can disconnect it from the graph, allowing it to either be
 * GC'd or reconnected later if an effect comes to depend on it again
 */
const CONNECTED = 1 << 9;
const CLEAN = 1 << 10;
const DIRTY = 1 << 11;
const MAYBE_DIRTY = 1 << 12;
const INERT = 1 << 13;
const DESTROYED = 1 << 14;
/** Set once a reaction has run for the first time */
const REACTION_RAN = 1 << 15;
/** Effect is in the process of getting destroyed. Can be observed in child teardown functions */
const DESTROYING = 1 << 25;

// Flags exclusive to effects
/**
 * 'Transparent' effects do not create a transition boundary.
 * This is on a block effect 99% of the time but may also be on a branch effect if its parent block effect was pruned
 */
const EFFECT_TRANSPARENT = 1 << 16;
const EAGER_EFFECT = 1 << 17;
const HEAD_EFFECT = 1 << 18;
const EFFECT_PRESERVED = 1 << 19;
const USER_EFFECT = 1 << 20;
const EFFECT_OFFSCREEN = 1 << 25;

// Flags used for async
const REACTION_IS_UPDATING = 1 << 21;
const ASYNC = 1 << 22;

const ERROR_VALUE = 1 << 23;

/** A run of the reaction asked for an abort signal (see `getAbortSignal`) */
const HAS_ABORT_CONTROLLER = 1 << 27;

// Flags exclusive to deriveds
/** The global state of the derived is a value that was assigned to it, rather than a run of it */
const ASSIGNED = 1 << 26;

const STATE_SYMBOL = Symbol('$state');
/** Marks component export objects, so that `proxy(...)` leaves them untouched */
const COMPONENT_SYMBOL = Symbol('component');
const LEGACY_PROPS = Symbol('legacy props');
const LOADING_ATTR_SYMBOL = Symbol('');
const PROXY_PATH_SYMBOL = Symbol('proxy path');
const ATTRIBUTES_CACHE = Symbol('attributes');
const CLASS_CACHE = Symbol('class');
const STYLE_CACHE = Symbol('style');
const TEXT_CACHE = Symbol('text');
const FORM_RESET_HANDLER = Symbol('form reset');
/** An anchor might change, via this symbol on the original anchor we can tell HMR about the updated anchor */
const HMR_ANCHOR = Symbol('hmr anchor');

/** allow users to ignore aborted signal errors if `reason.name === 'StaleReactionError` */
const STALE_REACTION = new (class StaleReactionError extends Error {
	name = 'StaleReactionError';
	message = 'The reaction that called `getAbortSignal()` was re-run or destroyed';
})();

const IS_XHTML =
	// We gotta write it like this because after downleveling the pure comment may end up in the wrong location
	!!globalThis.document?.contentType &&
	/* @__PURE__ */ globalThis.document.contentType.includes('xml');
const ELEMENT_NODE = 1;
const TEXT_NODE = 3;
const COMMENT_NODE = 8;
const DOCUMENT_FRAGMENT_NODE = 11;

const CUSTOM_RENDERER_NODE_TYPE_MAP = /** @type {const} */ ({
	fragment: DOCUMENT_FRAGMENT_NODE,
	element: ELEMENT_NODE,
	text: TEXT_NODE,
	comment: COMMENT_NODE
});

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/constants.js
const EACH_ITEM_REACTIVE = 1;
const EACH_INDEX_REACTIVE = 1 << 1;
/** See EachBlock interface metadata.is_controlled for an explanation what this is */
const EACH_IS_CONTROLLED = 1 << 2;
const EACH_IS_ANIMATED = 1 << 3;
const EACH_ITEM_IMMUTABLE = 1 << 4;

const PROPS_IS_IMMUTABLE = 1;
const PROPS_IS_RUNES = 1 << 1;
const PROPS_IS_UPDATED = 1 << 2;
const PROPS_IS_BINDABLE = 1 << 3;
const PROPS_IS_LAZY_INITIAL = 1 << 4;

const TRANSITION_IN = 1;
const TRANSITION_OUT = 1 << 1;
const TRANSITION_GLOBAL = 1 << 2;

const TEMPLATE_FRAGMENT = 1;
const TEMPLATE_USE_IMPORT_NODE = 1 << 1;
const TEMPLATE_USE_SVG = (/* unused pure expression or super */ null && (1 << 2));
const TEMPLATE_USE_MATHML = (/* unused pure expression or super */ null && (1 << 3));

const HYDRATION_START = '[';
/** used to indicate that an `{:else}...` block was rendered */
const HYDRATION_START_ELSE = '[!';
/** used to indicate that a boundary's `failed` snippet was rendered on the server */
const HYDRATION_START_FAILED = '[?';
const HYDRATION_END = ']';
const HYDRATION_ERROR = {};

const ELEMENT_IS_NAMESPACED = 1;
const ELEMENT_PRESERVE_ATTRIBUTE_CASE = (/* unused pure expression or super */ null && (1 << 1));
const ELEMENT_IS_INPUT = (/* unused pure expression or super */ null && (1 << 2));

const UNINITIALIZED = Symbol('uninitialized');

// Dev-time component properties
const FILENAME = Symbol('filename');
const HMR = Symbol('hmr');

const NAMESPACE_HTML = 'http://www.w3.org/1999/xhtml';
const NAMESPACE_SVG = 'http://www.w3.org/2000/svg';
const NAMESPACE_MATHML = 'http://www.w3.org/1998/Math/MathML';

// we use a list of ignorable runtime warnings because not every runtime warning
// can be ignored and we want to keep the validation for svelte-ignore in place
const IGNORABLE_RUNTIME_WARNINGS = /** @type {const} */ ((/* unused pure expression or super */ null && ([
	'await_waterfall',
	'await_reactivity_loss',
	'state_snapshot_uncloneable',
	'binding_property_non_reactive',
	'hydration_attribute_changed',
	'hydration_html_changed',
	'ownership_invalid_binding',
	'ownership_invalid_mutation'
])));

const ATTACHMENT_KEY = '@attach';

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/warnings.js
/* This file is generated by scripts/process-messages/index.js. Do not edit! */



var bold = 'font-weight: bold';
var normal = 'font-weight: normal';

/**
 * Assignment to `%property%` property (%location%) will evaluate to the right-hand side, not the value of `%property%` following the assignment. This may result in unexpected behaviour.
 * @param {string} property
 * @param {string} location
 */
function assignment_value_stale(property, location) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] assignment_value_stale\n%cAssignment to \`${property}\` property (${location}) will evaluate to the right-hand side, not the value of \`${property}\` following the assignment. This may result in unexpected behaviour.\nhttps://svelte.dev/e/assignment_value_stale`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/assignment_value_stale`);
	}
}

/**
 * Detected reactivity loss when reading `%name%`. This happens when state is read in an async function after an earlier `await`
 * @param {string} name
 */
function await_reactivity_loss(name) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] await_reactivity_loss\n%cDetected reactivity loss when reading \`${name}\`. This happens when state is read in an async function after an earlier \`await\`\nhttps://svelte.dev/e/await_reactivity_loss`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/await_reactivity_loss`);
	}
}

/**
 * An async derived, `%name%` (%location%) was not read immediately after it resolved. This often indicates an unnecessary waterfall, which can slow down your app
 * @param {string} name
 * @param {string} location
 */
function await_waterfall(name, location) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] await_waterfall\n%cAn async derived, \`${name}\` (${location}) was not read immediately after it resolved. This often indicates an unnecessary waterfall, which can slow down your app\nhttps://svelte.dev/e/await_waterfall`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/await_waterfall`);
	}
}

/**
 * `%binding%` (%location%) is binding to a non-reactive property
 * @param {string} binding
 * @param {string | undefined | null} [location]
 */
function binding_property_non_reactive(binding, location) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(
			`%c[svelte] binding_property_non_reactive\n%c${location
				? `\`${binding}\` (${location}) is binding to a non-reactive property`
				: `\`${binding}\` is binding to a non-reactive property`}\nhttps://svelte.dev/e/binding_property_non_reactive`,
			bold,
			normal
		);
	} else {
		console.warn(`https://svelte.dev/e/binding_property_non_reactive`);
	}
}

/**
 * Your `console.%method%` contained `$state` proxies. Consider using `$inspect(...)` or `$state.snapshot(...)` instead
 * @param {string} method
 */
function console_log_state(method) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] console_log_state\n%cYour \`console.${method}\` contained \`$state\` proxies. Consider using \`$inspect(...)\` or \`$state.snapshot(...)\` instead\nhttps://svelte.dev/e/console_log_state`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/console_log_state`);
	}
}

/**
 * Reading a derived belonging to a now-destroyed effect may result in stale values
 */
function derived_inert() {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] derived_inert\n%cReading a derived belonging to a now-destroyed effect may result in stale values\nhttps://svelte.dev/e/derived_inert`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/derived_inert`);
	}
}

/**
 * %handler% should be a function. Did you mean to %suggestion%?
 * @param {string} handler
 * @param {string} suggestion
 */
function event_handler_invalid(handler, suggestion) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] event_handler_invalid\n%c${handler} should be a function. Did you mean to ${suggestion}?\nhttps://svelte.dev/e/event_handler_invalid`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/event_handler_invalid`);
	}
}

/**
 * Expected to find a hydratable with key `%key%` during hydration, but did not.
 * @param {string} key
 */
function hydratable_missing_but_expected(key) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] hydratable_missing_but_expected\n%cExpected to find a hydratable with key \`${key}\` during hydration, but did not.\nhttps://svelte.dev/e/hydratable_missing_but_expected`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/hydratable_missing_but_expected`);
	}
}

/**
 * The `%attribute%` attribute on `%html%` changed its value between server and client renders. The client value, `%value%`, will be ignored in favour of the server value
 * @param {string} attribute
 * @param {string} html
 * @param {string} value
 */
function hydration_attribute_changed(attribute, html, value) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] hydration_attribute_changed\n%cThe \`${attribute}\` attribute on \`${html}\` changed its value between server and client renders. The client value, \`${value}\`, will be ignored in favour of the server value\nhttps://svelte.dev/e/hydration_attribute_changed`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/hydration_attribute_changed`);
	}
}

/**
 * The value of an `{@html ...}` block %location% changed between server and client renders. The client value will be ignored in favour of the server value
 * @param {string | undefined | null} [location]
 */
function hydration_html_changed(location) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(
			`%c[svelte] hydration_html_changed\n%c${location
				? `The value of an \`{@html ...}\` block ${location} changed between server and client renders. The client value will be ignored in favour of the server value`
				: 'The value of an `{@html ...}` block changed between server and client renders. The client value will be ignored in favour of the server value'}\nhttps://svelte.dev/e/hydration_html_changed`,
			bold,
			normal
		);
	} else {
		console.warn(`https://svelte.dev/e/hydration_html_changed`);
	}
}

/**
 * Hydration failed because the initial UI does not match what was rendered on the server. The error occurred near %location%
 * @param {string | undefined | null} [location]
 */
function hydration_mismatch(location) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(
			`%c[svelte] hydration_mismatch\n%c${location
				? `Hydration failed because the initial UI does not match what was rendered on the server. The error occurred near ${location}`
				: 'Hydration failed because the initial UI does not match what was rendered on the server'}\nhttps://svelte.dev/e/hydration_mismatch`,
			bold,
			normal
		);
	} else {
		console.warn(`https://svelte.dev/e/hydration_mismatch`);
	}
}

/**
 * The `render` function passed to `createRawSnippet` should return HTML for a single element
 */
function invalid_raw_snippet_render() {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] invalid_raw_snippet_render\n%cThe \`render\` function passed to \`createRawSnippet\` should return HTML for a single element\nhttps://svelte.dev/e/invalid_raw_snippet_render`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/invalid_raw_snippet_render`);
	}
}

/**
 * Detected a migrated `$:` reactive block in `%filename%` that both accesses and updates the same reactive value. This may cause recursive updates when converted to an `$effect`.
 * @param {string} filename
 */
function legacy_recursive_reactive_block(filename) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] legacy_recursive_reactive_block\n%cDetected a migrated \`$:\` reactive block in \`${filename}\` that both accesses and updates the same reactive value. This may cause recursive updates when converted to an \`$effect\`.\nhttps://svelte.dev/e/legacy_recursive_reactive_block`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/legacy_recursive_reactive_block`);
	}
}

/**
 * Tried to unmount a component that was not mounted
 */
function lifecycle_double_unmount() {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] lifecycle_double_unmount\n%cTried to unmount a component that was not mounted\nhttps://svelte.dev/e/lifecycle_double_unmount`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/lifecycle_double_unmount`);
	}
}

/**
 * %parent% passed property `%prop%` to %child% with `bind:`, but its parent component %owner% did not declare `%prop%` as a binding. Consider creating a binding between %owner% and %parent% (e.g. `bind:%prop%={...}` instead of `%prop%={...}`)
 * @param {string} parent
 * @param {string} prop
 * @param {string} child
 * @param {string} owner
 */
function ownership_invalid_binding(parent, prop, child, owner) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] ownership_invalid_binding\n%c${parent} passed property \`${prop}\` to ${child} with \`bind:\`, but its parent component ${owner} did not declare \`${prop}\` as a binding. Consider creating a binding between ${owner} and ${parent} (e.g. \`bind:${prop}={...}\` instead of \`${prop}={...}\`)\nhttps://svelte.dev/e/ownership_invalid_binding`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/ownership_invalid_binding`);
	}
}

/**
 * Mutating unbound props (`%name%`, at %location%) is strongly discouraged. Consider using `bind:%prop%={...}` in %parent% (or using a callback) instead
 * @param {string} name
 * @param {string} location
 * @param {string} prop
 * @param {string} parent
 */
function ownership_invalid_mutation(name, location, prop, parent) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] ownership_invalid_mutation\n%cMutating unbound props (\`${name}\`, at ${location}) is strongly discouraged. Consider using \`bind:${prop}={...}\` in ${parent} (or using a callback) instead\nhttps://svelte.dev/e/ownership_invalid_mutation`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/ownership_invalid_mutation`);
	}
}

/**
 * The `value` property of a `<select multiple>` element should be an array, but it received a non-array value. The selection will be kept as is.
 */
function select_multiple_invalid_value() {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] select_multiple_invalid_value\n%cThe \`value\` property of a \`<select multiple>\` element should be an array, but it received a non-array value. The selection will be kept as is.\nhttps://svelte.dev/e/select_multiple_invalid_value`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/select_multiple_invalid_value`);
	}
}

/**
 * Reactive `$state(...)` proxies and the values they proxy have different identities. Because of this, comparisons with `%operator%` will produce unexpected results
 * @param {string} operator
 */
function state_proxy_equality_mismatch(operator) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] state_proxy_equality_mismatch\n%cReactive \`$state(...)\` proxies and the values they proxy have different identities. Because of this, comparisons with \`${operator}\` will produce unexpected results\nhttps://svelte.dev/e/state_proxy_equality_mismatch`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/state_proxy_equality_mismatch`);
	}
}

/**
 * A `<svelte:boundary>` `reset` function only resets the boundary the first time it is called
 */
function svelte_boundary_reset_noop() {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] svelte_boundary_reset_noop\n%cA \`<svelte:boundary>\` \`reset\` function only resets the boundary the first time it is called\nhttps://svelte.dev/e/svelte_boundary_reset_noop`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/svelte_boundary_reset_noop`);
	}
}

/**
 * The `slide` transition does not work correctly for elements with `display: %value%`
 * @param {string} value
 */
function transition_slide_display(value) {
	if ((/* inlined export ["default"] */false)) {
		console.warn(`%c[svelte] transition_slide_display\n%cThe \`slide\` transition does not work correctly for elements with \`display: ${value}\`\nhttps://svelte.dev/e/transition_slide_display`, bold, normal);
	} else {
		console.warn(`https://svelte.dev/e/transition_slide_display`);
	}
}
;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/hydration.js
/** @import { TemplateNode } from '#client' */






/**
 * Use this variable to guard everything related to hydration code so it can be treeshaken out
 * if the user doesn't use the `hydrate` method and these code paths are therefore not needed.
 */
let hydrating = false;

/** @param {boolean} value */
function set_hydrating(value) {
	hydrating = value;
}

/**
 * The node that is currently being hydrated. This starts out as the first node inside the opening
 * <!--[--> comment, and updates each time a component calls `$.child(...)` or `$.sibling(...)`.
 * When entering a block (e.g. `{#if ...}`), `hydrate_node` is the block opening comment; by the
 * time we leave the block it is the closing comment, which serves as the block's anchor.
 * @type {TemplateNode}
 */
let hydrate_node;

/** @param {TemplateNode | null} node */
function set_hydrate_node(node) {
	if (node === null) {
		hydration_mismatch();
		throw HYDRATION_ERROR;
	}

	return (hydrate_node = node);
}

function hydrate_next() {
	return set_hydrate_node(get_next_sibling(hydrate_node));
}

/** @param {TemplateNode} node */
function hydration_reset(node) {
	if (!hydrating) return;

	// If the node has remaining siblings, something has gone wrong
	if (get_next_sibling(hydrate_node) !== null) {
		hydration_mismatch();
		throw HYDRATION_ERROR;
	}

	hydrate_node = node;
}

/**
 * @param {HTMLTemplateElement} template
 */
function hydrate_template(template) {
	if (hydrating) {
		// @ts-expect-error TemplateNode doesn't include DocumentFragment, but it's actually fine
		hydrate_node = template.content;
	}
}

function next(count = 1) {
	if (hydrating) {
		var i = count;
		var node = hydrate_node;

		while (i--) {
			node = /** @type {TemplateNode} */ (get_next_sibling(node));
		}

		hydrate_node = node;
	}
}

/**
 * Skips or removes (depending on {@link remove}) all nodes starting at `hydrate_node` up until the next hydration end comment
 * @param {boolean} remove
 */
function skip_nodes(remove = true) {
	var depth = 0;
	var node = hydrate_node;

	while (true) {
		if (node_type(node) === (/* inlined export .COMMENT_NODE */8)) {
			var data = get_node_value(node) ?? '';

			if (data === (/* inlined export .HYDRATION_END */"]")) {
				if (depth === 0) return node;
				depth -= 1;
			} else if (
				data === (/* inlined export .HYDRATION_START */"[") ||
				data === (/* inlined export .HYDRATION_START_ELSE */"[!") ||
				// "[?" followed by the serialized error, for failed boundaries
				data.startsWith((/* inlined export .HYDRATION_START_FAILED */"[?")) ||
				// "[1", "[2", etc. for if blocks
				(data[0] === '[' && !isNaN(Number(data.slice(1))))
			) {
				depth += 1;
			}
		}

		var next = /** @type {TemplateNode} */ (get_next_sibling(node));
		if (remove) remove_node(node);
		node = next;
	}
}

/**
 *
 * @param {TemplateNode} node
 */
function read_hydration_instruction(node) {
	if (!node || node_type(node) !== (/* inlined export .COMMENT_NODE */8)) {
		hydration_mismatch();
		throw HYDRATION_ERROR;
	}

	return get_node_value(node) ?? '';
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/equality.js
/** @import { Equals } from '#client' */

/** @type {Equals} */
function equals(value) {
	return value === this.v;
}

/**
 * @param {unknown} a
 * @param {unknown} b
 * @returns {boolean}
 */
function safe_not_equal(a, b) {
	return a != a
		? b == b
		: a !== b || (a !== null && typeof a === 'object') || typeof a === 'function';
}

/** @type {Equals} */
function safe_equals(value) {
	return !safe_not_equal(value, this.v);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/errors.js
/* This file is generated by scripts/process-messages/index.js. Do not edit! */





/**
 * Can only create a `$derived(...)` with an `await` expression during component initialization or in a declaration tag
 * @returns {never}
 */
function async_derived_orphan() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`async_derived_orphan\nCan only create a \`$derived(...)\` with an \`await\` expression during component initialization or in a declaration tag\nhttps://svelte.dev/e/async_derived_orphan`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/async_derived_orphan`);
	}
}

/**
 * Using `bind:value` together with a checkbox input is not allowed. Use `bind:checked` instead
 * @returns {never}
 */
function bind_invalid_checkbox_value() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`bind_invalid_checkbox_value\nUsing \`bind:value\` together with a checkbox input is not allowed. Use \`bind:checked\` instead\nhttps://svelte.dev/e/bind_invalid_checkbox_value`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/bind_invalid_checkbox_value`);
	}
}

/**
 * Component %component% has an export named `%key%` that a consumer component is trying to access using `bind:%key%`, which is disallowed. Instead, use `bind:this` (e.g. `<%name% bind:this={component} />`) and then access the property on the bound component instance (e.g. `component.%key%`)
 * @param {string} component
 * @param {string} key
 * @param {string} name
 * @returns {never}
 */
function bind_invalid_export(component, key, name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`bind_invalid_export\nComponent ${component} has an export named \`${key}\` that a consumer component is trying to access using \`bind:${key}\`, which is disallowed. Instead, use \`bind:this\` (e.g. \`<${name} bind:this={component} />\`) and then access the property on the bound component instance (e.g. \`component.${key}\`)\nhttps://svelte.dev/e/bind_invalid_export`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/bind_invalid_export`);
	}
}

/**
 * A component is attempting to bind to a non-bindable property `%key%` belonging to %component% (i.e. `<%name% bind:%key%={...}>`). To mark a property as bindable: `let { %key% = $bindable() } = $props()`
 * @param {string} key
 * @param {string} component
 * @param {string} name
 * @returns {never}
 */
function bind_not_bindable(key, component, name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`bind_not_bindable\nA component is attempting to bind to a non-bindable property \`${key}\` belonging to ${component} (i.e. \`<${name} bind:${key}={...}>\`). To mark a property as bindable: \`let { ${key} = $bindable() } = $props()\`\nhttps://svelte.dev/e/bind_not_bindable`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/bind_not_bindable`);
	}
}

/**
 * Calling `%method%` on a component instance (of %component%) is no longer valid in Svelte 5
 * @param {string} method
 * @param {string} component
 * @returns {never}
 */
function component_api_changed(method, component) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`component_api_changed\nCalling \`${method}\` on a component instance (of ${component}) is no longer valid in Svelte 5\nhttps://svelte.dev/e/component_api_changed`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/component_api_changed`);
	}
}

/**
 * Attempted to instantiate %component% with `new %name%`, which is no longer valid in Svelte 5. If this component is not under your control, set the `compatibility.componentApi` compiler option to `4` to keep it working.
 * @param {string} component
 * @param {string} name
 * @returns {never}
 */
function component_api_invalid_new(component, name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`component_api_invalid_new\nAttempted to instantiate ${component} with \`new ${name}\`, which is no longer valid in Svelte 5. If this component is not under your control, set the \`compatibility.componentApi\` compiler option to \`4\` to keep it working.\nhttps://svelte.dev/e/component_api_invalid_new`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/component_api_invalid_new`);
	}
}

/**
 * `%operation%` is not supported when rendering with a custom renderer
 * @param {string} operation
 * @returns {never}
 */
function custom_renderer_unsupported_operation(operation) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`custom_renderer_unsupported_operation\n\`${operation}\` is not supported when rendering with a custom renderer\nhttps://svelte.dev/e/custom_renderer_unsupported_operation`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/custom_renderer_unsupported_operation`);
	}
}

/**
 * A derived value cannot reference itself recursively
 * @returns {never}
 */
function derived_references_self() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`derived_references_self\nA derived value cannot reference itself recursively\nhttps://svelte.dev/e/derived_references_self`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/derived_references_self`);
	}
}

/**
 * Keyed each block has duplicate key `%value%` at indexes %a% and %b%
 * @param {string} a
 * @param {string} b
 * @param {string | undefined | null} [value]
 * @returns {never}
 */
function each_key_duplicate(a, b, value) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`each_key_duplicate\n${value
			? `Keyed each block has duplicate key \`${value}\` at indexes ${a} and ${b}`
			: `Keyed each block has duplicate key at indexes ${a} and ${b}`}\nhttps://svelte.dev/e/each_key_duplicate`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/each_key_duplicate`);
	}
}

/**
 * Keyed each block has key that is not idempotent — the key for item at index %index% was `%a%` but is now `%b%`. Keys must be the same each time for a given item
 * @param {string} index
 * @param {string} a
 * @param {string} b
 * @returns {never}
 */
function each_key_volatile(index, a, b) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`each_key_volatile\nKeyed each block has key that is not idempotent — the key for item at index ${index} was \`${a}\` but is now \`${b}\`. Keys must be the same each time for a given item\nhttps://svelte.dev/e/each_key_volatile`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/each_key_volatile`);
	}
}

/**
 * `%rune%` cannot be used inside an effect cleanup function
 * @param {string} rune
 * @returns {never}
 */
function effect_in_teardown(rune) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`effect_in_teardown\n\`${rune}\` cannot be used inside an effect cleanup function\nhttps://svelte.dev/e/effect_in_teardown`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/effect_in_teardown`);
	}
}

/**
 * Effect cannot be created inside a `$derived` value that was not itself created inside an effect
 * @returns {never}
 */
function effect_in_unowned_derived() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`effect_in_unowned_derived\nEffect cannot be created inside a \`$derived\` value that was not itself created inside an effect\nhttps://svelte.dev/e/effect_in_unowned_derived`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/effect_in_unowned_derived`);
	}
}

/**
 * `%rune%` can only be used inside an effect (e.g. during component initialisation)
 * @param {string} rune
 * @returns {never}
 */
function effect_orphan(rune) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`effect_orphan\n\`${rune}\` can only be used inside an effect (e.g. during component initialisation)\nhttps://svelte.dev/e/effect_orphan`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/effect_orphan`);
	}
}

/**
 * `$effect.pending()` can only be called inside an effect or derived
 * @returns {never}
 */
function effect_pending_outside_reaction() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`effect_pending_outside_reaction\n\`$effect.pending()\` can only be called inside an effect or derived\nhttps://svelte.dev/e/effect_pending_outside_reaction`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/effect_pending_outside_reaction`);
	}
}

/**
 * Maximum update depth exceeded. This typically indicates that an effect reads and writes the same piece of state
 * @returns {never}
 */
function effect_update_depth_exceeded() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`effect_update_depth_exceeded\nMaximum update depth exceeded. This typically indicates that an effect reads and writes the same piece of state\nhttps://svelte.dev/e/effect_update_depth_exceeded`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/effect_update_depth_exceeded`);
	}
}

/**
 * Cannot use `flushSync` inside an effect
 * @returns {never}
 */
function flush_sync_in_effect() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`flush_sync_in_effect\nCannot use \`flushSync\` inside an effect\nhttps://svelte.dev/e/flush_sync_in_effect`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/flush_sync_in_effect`);
	}
}

/**
 * Cannot commit a fork that was already discarded
 * @returns {never}
 */
function fork_discarded() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`fork_discarded\nCannot commit a fork that was already discarded\nhttps://svelte.dev/e/fork_discarded`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/fork_discarded`);
	}
}

/**
 * Cannot create a fork inside an effect or when state changes are pending
 * @returns {never}
 */
function fork_timing() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`fork_timing\nCannot create a fork inside an effect or when state changes are pending\nhttps://svelte.dev/e/fork_timing`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/fork_timing`);
	}
}

/**
 * `getAbortSignal()` cannot be called after an `await`
 * @returns {never}
 */
function get_abort_signal_after_await() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`get_abort_signal_after_await\n\`getAbortSignal()\` cannot be called after an \`await\`\nhttps://svelte.dev/e/get_abort_signal_after_await`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/get_abort_signal_after_await`);
	}
}

/**
 * `getAbortSignal()` can only be called inside an effect or derived
 * @returns {never}
 */
function get_abort_signal_outside_reaction() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`get_abort_signal_outside_reaction\n\`getAbortSignal()\` can only be called inside an effect or derived\nhttps://svelte.dev/e/get_abort_signal_outside_reaction`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/get_abort_signal_outside_reaction`);
	}
}

/**
 * Expected to find a hydratable with key `%key%` during hydration, but did not.
 * @param {string} key
 * @returns {never}
 */
function hydratable_missing_but_required(key) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`hydratable_missing_but_required\nExpected to find a hydratable with key \`${key}\` during hydration, but did not.\nhttps://svelte.dev/e/hydratable_missing_but_required`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/hydratable_missing_but_required`);
	}
}

/**
 * Failed to hydrate the application
 * @returns {never}
 */
function hydration_failed() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`hydration_failed\nFailed to hydrate the application\nhttps://svelte.dev/e/hydration_failed`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/hydration_failed`);
	}
}

/**
 * Could not `{@render}` snippet due to the expression being `null` or `undefined`. Consider using optional chaining `{@render snippet?.()}`
 * @returns {never}
 */
function invalid_snippet() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`invalid_snippet\nCould not \`{@render}\` snippet due to the expression being \`null\` or \`undefined\`. Consider using optional chaining \`{@render snippet?.()}\`\nhttps://svelte.dev/e/invalid_snippet`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/invalid_snippet`);
	}
}

/**
 * `createRawSnippet` cannot be used with a custom renderer
 * @returns {never}
 */
function invalid_snippet_in_custom_renderer() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`invalid_snippet_in_custom_renderer\n\`createRawSnippet\` cannot be used with a custom renderer\nhttps://svelte.dev/e/invalid_snippet_in_custom_renderer`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/invalid_snippet_in_custom_renderer`);
	}
}

/**
 * `%name%(...)` cannot be used in runes mode
 * @param {string} name
 * @returns {never}
 */
function lifecycle_legacy_only(name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`lifecycle_legacy_only\n\`${name}(...)\` cannot be used in runes mode\nhttps://svelte.dev/e/lifecycle_legacy_only`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/lifecycle_legacy_only`);
	}
}

/**
 * Cannot do `bind:%key%={undefined}` when `%key%` has a fallback value
 * @param {string} key
 * @returns {never}
 */
function props_invalid_value(key) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`props_invalid_value\nCannot do \`bind:${key}={undefined}\` when \`${key}\` has a fallback value\nhttps://svelte.dev/e/props_invalid_value`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/props_invalid_value`);
	}
}

/**
 * Rest element properties of `$props()` such as `%property%` are readonly
 * @param {string} property
 * @returns {never}
 */
function props_rest_readonly(property) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`props_rest_readonly\nRest element properties of \`$props()\` such as \`${property}\` are readonly\nhttps://svelte.dev/e/props_rest_readonly`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/props_rest_readonly`);
	}
}

/**
 * Cannot render content belonging to %guest% inside %host%. A custom renderer must define `embed` or `host` to be combined with another renderer
 * @param {string} guest
 * @param {string} host
 * @returns {never}
 */
function renderer_cannot_cross(guest, host) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`renderer_cannot_cross\nCannot render content belonging to ${guest} inside ${host}. A custom renderer must define \`embed\` or \`host\` to be combined with another renderer\nhttps://svelte.dev/e/renderer_cannot_cross`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/renderer_cannot_cross`);
	}
}

/**
 * The `%rune%` rune is only available inside `.svelte` and `.svelte.js/ts` files
 * @param {string} rune
 * @returns {never}
 */
function rune_outside_svelte(rune) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`rune_outside_svelte\nThe \`${rune}\` rune is only available inside \`.svelte\` and \`.svelte.js/ts\` files\nhttps://svelte.dev/e/rune_outside_svelte`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/rune_outside_svelte`);
	}
}

/**
 * A snippet created in a component that was compiled without `experimental.customRenderer` cannot be rendered by a custom renderer
 * @returns {never}
 */
function snippet_renderer_mismatch() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`snippet_renderer_mismatch\nA snippet created in a component that was compiled without \`experimental.customRenderer\` cannot be rendered by a custom renderer\nhttps://svelte.dev/e/snippet_renderer_mismatch`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/snippet_renderer_mismatch`);
	}
}

/**
 * Property descriptors defined on `$state` objects must contain `value` and always be `enumerable`, `configurable` and `writable`.
 * @returns {never}
 */
function state_descriptors_fixed() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`state_descriptors_fixed\nProperty descriptors defined on \`$state\` objects must contain \`value\` and always be \`enumerable\`, \`configurable\` and \`writable\`.\nhttps://svelte.dev/e/state_descriptors_fixed`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/state_descriptors_fixed`);
	}
}

/**
 * Cannot set prototype of `$state` object
 * @returns {never}
 */
function state_prototype_fixed() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`state_prototype_fixed\nCannot set prototype of \`$state\` object\nhttps://svelte.dev/e/state_prototype_fixed`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/state_prototype_fixed`);
	}
}

/**
 * Updating state inside `$derived(...)`, `$inspect(...)` or a template expression is forbidden. If the value should not be reactive, declare it without `$state`
 * @returns {never}
 */
function state_unsafe_mutation() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`state_unsafe_mutation\nUpdating state inside \`$derived(...)\`, \`$inspect(...)\` or a template expression is forbidden. If the value should not be reactive, declare it without \`$state\`\nhttps://svelte.dev/e/state_unsafe_mutation`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/state_unsafe_mutation`);
	}
}

/**
 * A `<svelte:boundary>` `reset` function cannot be called while an error is still being handled
 * @returns {never}
 */
function svelte_boundary_reset_onerror() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`svelte_boundary_reset_onerror\nA \`<svelte:boundary>\` \`reset\` function cannot be called while an error is still being handled\nhttps://svelte.dev/e/svelte_boundary_reset_onerror`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/svelte_boundary_reset_onerror`);
	}
}
;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/flags/index.js
/** True if experimental.async=true */
let async_mode_flag = false;
/** True if we're not certain that we only have Svelte 5 code in the compilation */
let legacy_mode_flag = false;
/** True if $inspect.trace is used */
let tracing_mode_flag = false;
/** True if custom renderers are used */
let custom_renderers_flag = false;

function enable_async_mode_flag() {
	async_mode_flag = true;
}

/** ONLY USE THIS DURING TESTING */
function disable_async_mode_flag() {
	async_mode_flag = false;
}

function enable_legacy_mode_flag() {
	legacy_mode_flag = true;
}

function enable_tracing_mode_flag() {
	tracing_mode_flag = true;
}

function enable_custom_renderers_flag() {
	custom_renderers_flag = true;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/clone.js
/* unused harmony import specifier */ var w;
/* unused harmony import specifier */ var clone_is_array;
/* unused harmony import specifier */ var clone_get_prototype_of;
/* unused harmony import specifier */ var clone_object_prototype;
/** @import { Snapshot } from './types' */




/**
 * In dev, we keep track of which properties could not be cloned. In prod
 * we don't bother, but we keep a dummy array around so that the
 * signature stays the same
 * @type {string[]}
 */
const empty = (/* unused pure expression or super */ null && ([]));

/**
 * @template T
 * @param {T} value
 * @param {boolean} [skip_warning]
 * @param {boolean} [no_tojson]
 * @returns {Snapshot<T>}
 */
function snapshot(value, skip_warning = false, no_tojson = false) {
	if ((/* inlined export ["default"] */false) && !skip_warning) {
		/** @type {string[]} */
		const paths = [];

		const copy = clone(value, new Map(), '', paths, null, no_tojson);
		if (paths.length === 1 && paths[0] === '') {
			// value could not be cloned
			w.state_snapshot_uncloneable();
		} else if (paths.length > 0) {
			// some properties could not be cloned
			const slice = paths.length > 10 ? paths.slice(0, 7) : paths.slice(0, 10);
			const excess = paths.length - slice.length;

			let uncloned = slice.map((path) => `- <value>${path}`).join('\n');
			if (excess > 0) uncloned += `\n- ...and ${excess} more`;

			w.state_snapshot_uncloneable(uncloned);
		}

		return copy;
	}

	return clone(value, new Map(), '', empty, null, no_tojson);
}

/**
 * @template T
 * @param {T} value
 * @param {Map<T, Snapshot<T>>} cloned
 * @param {string} path
 * @param {string[]} paths
 * @param {null | T} [original] The original value, if `value` was produced from a `toJSON` call
 * @param {boolean} [no_tojson]
 * @returns {Snapshot<T>}
 */
function clone(value, cloned, path, paths, original = null, no_tojson = false) {
	if (typeof value === 'object' && value !== null) {
		var unwrapped = cloned.get(value);
		if (unwrapped !== undefined) return unwrapped;

		if (value instanceof Map) return /** @type {Snapshot<T>} */ (new Map(value));
		if (value instanceof Set) return /** @type {Snapshot<T>} */ (new Set(value));

		if (clone_is_array(value)) {
			var copy = /** @type {Snapshot<any>} */ (Array(value.length));
			cloned.set(value, copy);

			if (original !== null) {
				cloned.set(original, copy);
			}

			for (var i = 0; i < value.length; i += 1) {
				var element = value[i];
				if (i in value) {
					copy[i] = clone(element, cloned, (/* inlined export ["default"] */false) ? `${path}[${i}]` : path, paths, null, no_tojson);
				}
			}

			return copy;
		}

		if (clone_get_prototype_of(value) === clone_object_prototype) {
			/** @type {Snapshot<any>} */
			copy = {};
			cloned.set(value, copy);

			if (original !== null) {
				cloned.set(original, copy);
			}

			for (var key of Object.keys(value)) {
				copy[key] = clone(
					// @ts-expect-error
					value[key],
					cloned,
					(/* inlined export ["default"] */false) ? `${path}.${key}` : path,
					paths,
					null,
					no_tojson
				);
			}

			return copy;
		}

		if (value instanceof Date) {
			// Ensure SvelteDate snapshots are tracked
			value.getTime();
			return /** @type {Snapshot<T>} */ (structuredClone(value));
		}

		if (typeof (/** @type {T & { toJSON?: any } } */ (value).toJSON) === 'function' && !no_tojson) {
			return clone(
				/** @type {T & { toJSON(): any } } */ (value).toJSON(),
				cloned,
				(/* inlined export ["default"] */false) ? `${path}.toJSON()` : path,
				paths,
				// Associate the instance with the toJSON clone
				value
			);
		}
	}

	if (value instanceof EventTarget) {
		// can't be cloned
		return /** @type {Snapshot<T>} */ (value);
	}

	try {
		return /** @type {Snapshot<T>} */ (structuredClone(value));
	} catch (e) {
		if ((/* inlined export ["default"] */false)) {
			paths.push(path);
		}

		return /** @type {Snapshot<T>} */ (value);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/task.js



/** @type {Array<() => void>} */
let micro_tasks = [];

function run_micro_tasks() {
	var tasks = micro_tasks;
	micro_tasks = [];
	run_all(tasks);
}

/**
 * @param {() => void} fn
 */
function queue_micro_task(fn) {
	if (micro_tasks.length === 0 && !is_flushing_sync) {
		var tasks = micro_tasks;
		queueMicrotask(() => {
			// If this is false, a flushSync happened in the meantime. Do _not_ run new scheduled microtasks in that case
			// as the ordering of microtasks would be broken at that point - consider this case:
			// - queue_micro_task schedules microtask A to flush task X
			// - synchronously after, flushSync runs, processing task X
			// - synchronously after, some other microtask B is scheduled, but not through queue_micro_task but for example a Promise.resolve() in user code
			// - synchronously after, queue_micro_task schedules microtask C to flush task Y
			// - one tick later, microtask A now resolves, flushing task Y before microtask B, which is incorrect
			// This if check prevents that race condition (that realistically will only happen in tests)
			if (tasks === micro_tasks) run_micro_tasks();
		});
	}

	micro_tasks.push(fn);
}

/**
 * Synchronously run any queued tasks.
 */
function flush_tasks() {
	while (micro_tasks.length > 0) {
		run_micro_tasks();
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/status.js
/** @import { Derived, Signal } from '#client' */


const STATUS_MASK = ~((/* inlined export .DIRTY */2048) | (/* inlined export .MAYBE_DIRTY */4096) | (/* inlined export .CLEAN */1024));

/**
 * @param {Signal} signal
 * @param {number} status
 */
function set_signal_status(signal, status) {
	signal.f = (signal.f & STATUS_MASK) | status;
}

/**
 * Set a derived's status to CLEAN or MAYBE_DIRTY based on its connection state.
 * @param {Derived} derived
 */
function update_derived_status(derived) {
	// Only mark as MAYBE_DIRTY if disconnected and has dependencies.
	if ((derived.f & (/* inlined export .CONNECTED */512)) !== 0 || derived.edges === null) {
		set_signal_status(derived, (/* inlined export .CLEAN */1024));
	} else {
		set_signal_status(derived, (/* inlined export .MAYBE_DIRTY */4096));
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/errors.js
/* This file is generated by scripts/process-messages/index.js. Do not edit! */



/**
 * You need to specify a custom condition to use a custom renderer in a non-browser environment such as Node. Add the `svelte-custom-renderer` resolve condition (eg. run Node with `--conditions=svelte-custom-renderer`).
 * 
 * If you're using a bundler, add `svelte-custom-renderer` to its list of resolve conditions instead.
 * @returns {never}
 */
function custom_renderer_unavailable_on_server() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`custom_renderer_unavailable_on_server\nYou need to specify a custom condition to use a custom renderer in a non-browser environment such as Node. Add the \`svelte-custom-renderer\` resolve condition (eg. run Node with \`--conditions=svelte-custom-renderer\`).

If you're using a bundler, add \`svelte-custom-renderer\` to its list of resolve conditions instead.\nhttps://svelte.dev/e/custom_renderer_unavailable_on_server`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/custom_renderer_unavailable_on_server`);
	}
}

/**
 * Cannot use `%name%(...)` unless the `experimental.async` compiler option is `true`
 * @param {string} name
 * @returns {never}
 */
function experimental_async_required(name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`experimental_async_required\nCannot use \`${name}(...)\` unless the \`experimental.async\` compiler option is \`true\`\nhttps://svelte.dev/e/experimental_async_required`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/experimental_async_required`);
	}
}

/**
 * Cannot use `{@render children(...)}` if the parent component uses `let:` directives. Consider using a named snippet instead
 * @returns {never}
 */
function invalid_default_snippet() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`invalid_default_snippet\nCannot use \`{@render children(...)}\` if the parent component uses \`let:\` directives. Consider using a named snippet instead\nhttps://svelte.dev/e/invalid_default_snippet`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/invalid_default_snippet`);
	}
}

/**
 * A snippet function was passed invalid arguments. Snippets should only be instantiated via `{@render ...}`
 * @returns {never}
 */
function invalid_snippet_arguments() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`invalid_snippet_arguments\nA snippet function was passed invalid arguments. Snippets should only be instantiated via \`{@render ...}\`\nhttps://svelte.dev/e/invalid_snippet_arguments`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/invalid_snippet_arguments`);
	}
}

/**
 * An invariant violation occurred, meaning Svelte's internal assumptions were flawed. This is a bug in Svelte, not your app — please open an issue at https://github.com/sveltejs/svelte, citing the following message: "%message%"
 * @param {string} message
 * @returns {never}
 */
function invariant_violation(message) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`invariant_violation\nAn invariant violation occurred, meaning Svelte's internal assumptions were flawed. This is a bug in Svelte, not your app — please open an issue at https://github.com/sveltejs/svelte, citing the following message: "${message}"\nhttps://svelte.dev/e/invariant_violation`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/invariant_violation`);
	}
}

/**
 * `%name%(...)` can only be used during component initialisation
 * @param {string} name
 * @returns {never}
 */
function lifecycle_outside_component(name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`lifecycle_outside_component\n\`${name}(...)\` can only be used during component initialisation\nhttps://svelte.dev/e/lifecycle_outside_component`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/lifecycle_outside_component`);
	}
}

/**
 * Context was not set in the current component or any of its ancestors
 * @returns {never}
 */
function missing_context() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`missing_context\nContext was not set in the current component or any of its ancestors\nhttps://svelte.dev/e/missing_context`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/missing_context`);
	}
}

/**
 * `setContext` must be called when a component first initializes, not in a subsequent effect or after an `await` expression
 * @returns {never}
 */
function set_context_after_init() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`set_context_after_init\n\`setContext\` must be called when a component first initializes, not in a subsequent effect or after an \`await\` expression\nhttps://svelte.dev/e/set_context_after_init`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/set_context_after_init`);
	}
}

/**
 * Attempted to render a snippet without a `{@render}` block. This would cause the snippet code to be stringified instead of its content being rendered to the DOM. To fix this, change `{snippet}` to `{@render snippet()}`.
 * @returns {never}
 */
function snippet_without_render_tag() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`snippet_without_render_tag\nAttempted to render a snippet without a \`{@render}\` block. This would cause the snippet code to be stringified instead of its content being rendered to the DOM. To fix this, change \`{snippet}\` to \`{@render snippet()}\`.\nhttps://svelte.dev/e/snippet_without_render_tag`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/snippet_without_render_tag`);
	}
}

/**
 * `%name%` is not a store with a `subscribe` method
 * @param {string} name
 * @returns {never}
 */
function store_invalid_shape(name) {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`store_invalid_shape\n\`${name}\` is not a store with a \`subscribe\` method\nhttps://svelte.dev/e/store_invalid_shape`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/store_invalid_shape`);
	}
}

/**
 * The `this` prop on `<svelte:element>` must be a string, if defined
 * @returns {never}
 */
function svelte_element_invalid_this_value() {
	if ((/* inlined export ["default"] */false)) {
		const error = new Error(`svelte_element_invalid_this_value\nThe \`this\` prop on \`<svelte:element>\` must be a string, if defined\nhttps://svelte.dev/e/svelte_element_invalid_this_value`);

		error.name = 'Svelte error';

		throw error;
	} else {
		throw new Error(`https://svelte.dev/e/svelte_element_invalid_this_value`);
	}
}
;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/dev.js




/**
 * @param {string} label
 * @returns {Error & { stack: string } | null}
 */
function get_error(label) {
	const error = new Error();
	const stack = get_stack();

	if (stack.length === 0) {
		return null;
	}

	stack.unshift('\n');

	define_property(error, 'stack', {
		value: stack.join('\n')
	});

	define_property(error, 'name', {
		value: label
	});

	return /** @type {Error & { stack: string }} */ (error);
}

/**
 * @returns {string[]}
 */
function get_stack() {
	// @ts-ignore - doesn't exist everywhere
	const limit = Error.stackTraceLimit;
	// @ts-ignore - doesn't exist everywhere
	Error.stackTraceLimit = Infinity;
	const stack = new Error().stack;
	// @ts-ignore - doesn't exist everywhere
	Error.stackTraceLimit = limit;

	if (!stack) return [];

	const lines = stack.split('\n');
	const new_lines = [];

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const posixified = line.replaceAll('\\', '/');

		if (line.trim() === 'Error') {
			continue;
		}

		if (line.includes('validate_each_keys')) {
			return [];
		}

		if (posixified.includes('svelte/src/internal') || posixified.includes('node_modules/.vite')) {
			continue;
		}

		new_lines.push(line);
	}

	return new_lines;
}

/**
 * @param {boolean} condition
 * @param {string} message
 */
function invariant(condition, message) {
	if (!(/* inlined export ["default"] */false)) {
		throw new Error('invariant(...) was not guarded by if (DEV)');
	}

	if (!condition) invariant_violation(message);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/context.js
/* unused harmony import specifier */ var context_missing_context;


/**
 * @template T
 * @param {(key: object) => T} get_context
 * @param {(key: object, context: T) => T} set_context
 * @param {(key: object) => boolean} has_context
 * @returns {[() => T, (context: T) => T, () => boolean]}
 */
function create_context(get_context, set_context, has_context) {
	const key = {};

	return [
		() => {
			if (!has_context(key)) {
				context_missing_context();
			}

			return get_context(key);
		},
		(context) => set_context(key, context),
		() => has_context(key)
	];
}

/**
 * @typedef {{ p: Context | null, c: Map<unknown, unknown> | null }} Context
 */

/**
 * @param {Context} context
 * @returns {Map<unknown, unknown> | null}
 */
function get_parent_context(context) {
	let parent = context.p;
	while (parent !== null && parent.c === null) {
		parent = parent.p;
	}
	return parent?.c ?? null;
}

/**
 * @param {Context | null} context
 * @param {string} name
 * @returns {Map<unknown, unknown>}
 */
function get_or_init_context_map(context, name) {
	if (context === null) {
		lifecycle_outside_component(name);
	}

	return (context.c ??= new Map(get_parent_context(context) || undefined));
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/context.js
/* unused harmony import specifier */ var context_FILENAME;
/* unused harmony import specifier */ var context_create_context;
/* unused harmony import specifier */ var context_get_or_init_context_map;
/** @import { ComponentContext, DevStackEntry, Effect } from '#client' */










/** @type {ComponentContext | null} */
let component_context = null;

/** @param {ComponentContext | null} context */
function set_component_context(context) {
	component_context = context;
}

/** @type {DevStackEntry | null} */
let dev_stack = null;

/** @param {DevStackEntry | null} stack */
function set_dev_stack(stack) {
	dev_stack = stack;
}

/**
 * Execute a callback with a new dev stack entry
 * @param {() => any} callback - Function to execute
 * @param {DevStackEntry['type']} type - Type of block/component
 * @param {any} component - Component function
 * @param {number} line - Line number
 * @param {number} column - Column number
 * @param {Record<string, any>} [additional] - Any additional properties to add to the dev stack entry
 * @returns {any}
 */
function add_svelte_meta(callback, type, component, line, column, additional) {
	const parent = dev_stack;

	dev_stack = {
		type,
		file: component[context_FILENAME],
		line,
		column,
		parent,
		...additional
	};

	try {
		return callback();
	} finally {
		dev_stack = parent;
	}
}

/**
 * The current component function. Different from current component context:
 * ```html
 * <!-- App.svelte -->
 * <Foo>
 *   <Bar /> <!-- context == Foo.svelte, function == App.svelte -->
 * </Foo>
 * ```
 * @type {ComponentContext['function']}
 */
let dev_current_component_function = null;

/** @param {ComponentContext['function']} fn */
function set_dev_current_component_function(fn) {
	dev_current_component_function = fn;
}

/**
 * Returns a `[get, set, has]` triplet of functions for working with context in a type-safe way.
 *
 * `get` will throw an error if `set` has not yet been called in the current component or any of
 * its ancestors.
 *
 * @template T
 * @returns {[() => T, (context: T) => T, () => boolean]}
 * @since 5.40.0
 */
function createContext() {
	return /** @type {[() => T, (context: T) => T, () => boolean]} */ (
		context_create_context(getContext, setContext, hasContext)
	);
}

/**
 * Retrieves the context set with the specified `key` in the current component or any of its
 * ancestors. If multiple components set the same key, the value from the closest one is returned.
 * A `setContext` call in the current component is only visible to `getContext` calls that run after it.
 * Must be called during component initialisation.
 *
 * [`createContext`](https://svelte.dev/docs/svelte/svelte#createContext) is a type-safe alternative.
 *
 * @template T
 * @param {any} key
 * @returns {T}
 */
function getContext(key) {
	const context_map = get_or_init_context_map(component_context, 'getContext');
	const result = /** @type {T} */ (context_map.get(key));
	return result;
}

/**
 * Associates an arbitrary `context` object with the current component and the specified `key`
 * and returns that object. The context is then available to the component itself and all of its
 * descendants (including slotted content) with `getContext`.
 *
 * Like lifecycle functions, this must be called during component initialisation.
 *
 * [`createContext`](https://svelte.dev/docs/svelte/svelte#createContext) is a type-safe alternative.
 *
 * @template T
 * @param {any} key
 * @param {T} context
 * @returns {T}
 */
function setContext(key, context) {
	const context_map = get_or_init_context_map(component_context, 'setContext');

	if (async_mode_flag) {
		var flags = /** @type {Effect} */ (runtime_active_effect).f;
		var valid =
			!runtime_active_reaction &&
			(flags & (/* inlined export .BRANCH_EFFECT */32)) !== 0 &&
			// pop() runs synchronously, so this indicates we're setting context after an await
			!(/** @type {ComponentContext} */ (component_context).i);

		if (!valid) {
			set_context_after_init();
		}
	}

	context_map.set(key, context);
	return context;
}

/**
 * Checks whether a given `key` has been set in the context of the current component or any of
 * its ancestors. Must be called during component initialisation.
 *
 * @param {any} key
 * @returns {boolean}
 */
function hasContext(key) {
	const context_map = context_get_or_init_context_map(component_context, 'hasContext');
	return context_map.has(key);
}

/**
 * Retrieves the whole context map that belongs to the current component, including entries
 * inherited from its ancestors. Must be called during component initialisation. Useful, for
 * example, if you programmatically create a component and want to pass the existing context to it.
 *
 * @template {Map<any, any>} [T=Map<any, any>]
 * @returns {T}
 */
function getAllContexts() {
	const context_map = context_get_or_init_context_map(component_context, 'getAllContexts');
	return /** @type {T} */ (context_map);
}

/**
 * @param {Record<string, unknown>} props
 * @param {any} runes
 * @param {Function} [fn]
 * @returns {void}
 */
function push(props, runes = false, fn) {
	component_context = {
		p: component_context,
		i: false,
		c: null,
		e: null,
		s: props,
		x: null,
		r: /** @type {Effect} */ (runtime_active_effect),
		l: legacy_mode_flag && !runes ? { s: null, u: null, $: [] } : null
	};

	if ((/* inlined export ["default"] */false)) {
		// component function
		component_context.function = fn;
		dev_current_component_function = fn;
	}
}

/**
 * @template {Record<string, any>} T
 * @param {T} [component]
 * @returns {T}
 */
function pop(component) {
	var context = /** @type {ComponentContext} */ (component_context);
	var effects = context.e;

	if (effects !== null) {
		context.e = null;

		for (var fn of effects) {
			create_user_effect(fn);
		}
	}

	if (component !== undefined) {
		context.x = component;
	}

	context.i = true;

	component_context = context.p;

	if ((/* inlined export ["default"] */false)) {
		dev_current_component_function = component_context?.function ?? null;
	}

	return mark_as_component(component);
}

/**
 * Add a symbol to the object (or create one if undefined) to mark it as a component so it isn't proxified.
 * @param {any} component
 */
function mark_as_component(component = {}) {
	define_property(component, COMPONENT_SYMBOL, { value: true });
	return component;
}

/** @returns {boolean} */
function is_runes() {
	return !legacy_mode_flag || (component_context !== null && component_context.l === null);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/custom-renderer/state.js
/** @import { Renderer } from './types.js'; */



/**
 * @type {Renderer<any> | null}
 */
let current_renderer = null;

/**
 * @param {Renderer<any> | null} value
 */
function set_renderer(value) {
	current_renderer = value;
}

/** How many `push_renderer` calls haven't been matched by a `pop_renderer` yet */
var depth = 0;

/** @type {number[]} Depths of pushes that suspended hydration, including nested hydrate calls */
var suspended_hydration_at = [];

/**
 * Makes `value` the current renderer (`null` for the DOM), returning the previous one.
 * Every call must be matched by a call to `pop_renderer` with the returned value
 * (in a `finally` block, if anything in between can throw).
 *
 * Custom renderers never hydrate, so hydration is suspended while one is active.
 * This doesn't allocate, since it runs for every effect when custom renderers are used.
 * @param {Renderer<any> | null} value
 * @returns {Renderer<any> | null}
 */
function push_renderer(value) {
	var previous = current_renderer;
	current_renderer = value;
	depth += 1;

	// this is to allow hydration code to treeshake
	if (hydrating && value !== null) {
		set_hydrating(false);
		suspended_hydration_at.push(depth);
	}

	return previous;
}

/**
 * Restores the renderer that was current before the matching `push_renderer` call
 * @param {Renderer<any> | null} previous The value returned by `push_renderer`
 */
function pop_renderer(previous) {
	if (suspended_hydration_at[suspended_hydration_at.length - 1] === depth) {
		suspended_hydration_at.pop();
		set_hydrating(true);
	}

	depth -= 1;
	current_renderer = previous;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/async.js
/* unused harmony import specifier */ var async_STALE_REACTION;
/* unused harmony import specifier */ var async_dev_stack;
/* unused harmony import specifier */ var async_set_dev_stack;
/* unused harmony import specifier */ var invoke_error_boundary;
/* unused harmony import specifier */ var active_effect;
/* unused harmony import specifier */ var current_batch;
/* unused harmony import specifier */ var set_reactivity_loss_tracker;
/* unused harmony import specifier */ var reactivity_loss_tracker;
/* unused harmony import specifier */ var async_effect;
/** @import { Effect, Source, Value } from '#client' */
/** @import { Batch } from './batch.js' */











/**
 * @param {Blocker[]} blockers
 * @param {Array<() => any>} sync
 * @param {Array<() => Promise<any>>} async
 * @param {(values: Value[]) => any} fn
 */
function flatten(blockers, sync, async, fn) {
	var parent = /** @type {Effect} */ (runtime_active_effect);
	var deriveds = sync.map(is_runes() ? derived : derived_safe_equal);

	if ((/* inlined export ["default"] */false)) {
		deriveds.forEach((d, i) => {
			// TODO this is kinda useful for debugging but a lousy implementation —
			// maybe the compiler could pass through the template string
			d.label = sync[i]
				.toString()
				.replace('() => ', '')
				.replaceAll('$.eager(() => ', '$state.eager(')
				.replace(/\$\.get\((.+?)\)/g, (_, id) => id);
		});
	}

	// Filter out already-settled blockers - no need to wait for them
	var pending = blockers.filter((b) => !b.settled);

	if (pending.length > 0) {
		var restore = capture();
		var decrement_pending = increment_pending();
		var p = pending.length === 1 ? pending[0].promise : Promise.all(pending.map((b) => b.promise));

		p.then(() => {
			if ((parent.f & (/* inlined export .DESTROYED */16384)) !== 0) {
				return;
			}

			// Keep the caller's context, but use the script's batch to read its first values.
			restore(pending[0].run.get_batch());

			try {
				run();
			} catch (error) {
				error_handling_invoke_error_boundary(error, parent);
			}

			unset_context();
		}).finally(decrement_pending);
	} else {
		run();
	}

	function run() {
		if (blockers.some((b) => b.failed)) return;

		if (async.length === 0) {
			fn(deriveds);
			return;
		}

		var signals = async.map((fn) => async_expression(fn));

		/** @type {Effect | null} */
		var effect = null;

		block(() => {
			for (var s of signals) {
				if (is_uninitialized(s)) {
					runtime_get(s);
					return;
				}
			}

			if (effect !== null) {
				/** @type {Batch} */ (batch_current_batch).revalidate_branch(effect);
			} else {
				effect = branch(() => {
					try {
						fn([...deriveds, ...signals]);
					} catch (error) {
						error_handling_invoke_error_boundary(error, parent);
					}
				});
			}
		}, (/* inlined export .EFFECT_TRANSPARENT */65536));
	}
}

/**
 * @param {Blocker[]} blockers
 * @param {(values: Value[]) => any} fn
 */
function run_after_blockers(blockers, fn) {
	flatten(blockers, [], [], fn);
}

/**
 * Captures the current effect context so that we can restore it after
 * some asynchronous work has happened (so that e.g. `await a + b`
 * causes `b` to be registered as a dependency).
 */
function capture() {
	var previous_effect = /** @type {Effect} */ (runtime_active_effect);
	var previous_reaction = runtime_active_reaction;
	var previous_component_context = component_context;
	var previous_batch = /** @type {Batch} */ (batch_current_batch);
	var previous_renderer = custom_renderers_flag ? current_renderer : null;

	if ((/* inlined export ["default"] */false)) {
		var previous_dev_stack = async_dev_stack;
	}

	/**
	 * @param {Batch | null} [batch] the batch to continue in, if not the one that was active before
	 */
	return function restore(batch = previous_batch) {
		set_active_effect(previous_effect);
		set_active_reaction(previous_reaction);
		set_component_context(previous_component_context);

		if (custom_renderers_flag) {
			set_renderer(previous_renderer);
		}

		if (batch !== null && (previous_effect.f & (/* inlined export .DESTROYED */16384)) === 0) {
			// A batch that was merged into another one continues as that one.
			// TODO we only need the check here because `{#await ...}` blocks
			// are anomalous. Once we retire them we can get rid of it
			merge_target(batch).activate();
		}

		if ((/* inlined export ["default"] */false)) {
			set_reactivity_loss_tracker(null);
			async_set_dev_stack(previous_dev_stack);
		}
	};
}

/** `true` between a `save` thunk restoring a context and the end of that synchronous segment */
var restored = false;

/**
 * Wraps an `await` expression in such a way that the effect context that was
 * active before the expression evaluated can be reapplied afterwards —
 * `await a + b` becomes `(await $.save(a))() + b`
 * @template T
 * @param {Promise<T>} promise
 * @returns {Promise<() => T>}
 */
async function save(promise) {
	var restore = capture();
	// the context restored by an earlier `save` in this expression must not
	// outlive the synchronous segment that is about to end at this `await`
	unsave();
	var value = await promise;

	return () => {
		restore();
		restored = true;
		return value;
	};
}

/**
 * Unset the context if a `save` thunk restored it in the current synchronous segment,
 * so that a foreign microtask can never run inside a restored reaction context.
 * Called at every suspension point, and at the end of async expression bodies —
 * `async () => (await $.save(a))().b` becomes `async () => { try { return (await $.save(a))().b; } finally { $.unsave(); } }`
 * @template T
 * @param {T} [value]
 * @returns {T}
 */
function unsave(value) {
	if (restored) unset_context();
	return /** @type {T} */ (value);
}

/**
 * Reset `current_async_effect` after the `promise` resolves, so
 * that we can emit `await_reactivity_loss` warnings
 * @template T
 * @param {Promise<T>} promise
 * @returns {Promise<() => T>}
 */
async function track_reactivity_loss(promise) {
	unsave();
	var previous_reactivity_loss_tracker = reactivity_loss_tracker;
	// Ensure that unrelated reads after an async operation is kicked off don't cause false positives
	queueMicrotask(() => {
		if (reactivity_loss_tracker === previous_reactivity_loss_tracker) {
			set_reactivity_loss_tracker(null);
		}
	});

	var value = await promise;

	return () => {
		set_reactivity_loss_tracker(previous_reactivity_loss_tracker);
		// While this can result in false negatives it also guards against the more important
		// false positives that would occur if this is the last in a chain of async operations,
		// and the reactivity_loss_tracker would then stay around until the next async operation happens.
		queueMicrotask(() => {
			if (reactivity_loss_tracker === previous_reactivity_loss_tracker) {
				set_reactivity_loss_tracker(null);
			}
		});

		return value;
	};
}

/**
 * Used in `for await` loops in DEV, so
 * that we can emit `await_reactivity_loss` warnings
 * after each `async_iterator` result resolves and
 * after the `async_iterator` return resolves (if it runs)
 * @template T
 * @template TReturn
 * @param {Iterable<T> | AsyncIterable<T>} iterable
 * @returns {AsyncGenerator<T, TReturn | undefined>}
 */
async function* for_await_track_reactivity_loss(iterable) {
	// This is based on the algorithms described in ECMA-262:
	// ForIn/OfBodyEvaluation
	// https://tc39.es/ecma262/multipage/ecmascript-language-statements-and-declarations.html#sec-runtime-semantics-forin-div-ofbodyevaluation-lhs-stmt-iterator-lhskind-labelset
	// AsyncIteratorClose
	// https://tc39.es/ecma262/multipage/abstract-operations.html#sec-asynciteratorclose

	/** @type {AsyncIterator<T, TReturn>} */
	// @ts-ignore
	const iterator = iterable[Symbol.asyncIterator]?.() ?? iterable[Symbol.iterator]?.();

	if (iterator === undefined) {
		throw new TypeError('value is not async iterable');
	}

	// eslint-disable-next-line no-useless-assignment
	let invoke_return = true;

	try {
		while (true) {
			const { done, value } = (await track_reactivity_loss(iterator.next()))();
			if (done) {
				invoke_return = false;
				break;
			}
			var prev = reactivity_loss_tracker;
			try {
				yield value;
			} catch (e) {
				set_reactivity_loss_tracker(prev);
				// If the yield throws, we need to call `return` but not return its value, instead rethrow
				if (iterator.return !== undefined) {
					(await track_reactivity_loss(iterator.return()))();
				}
				throw e;
			}
			set_reactivity_loss_tracker(prev);
		}
	} catch (error) {
		invoke_return = false;
		throw error;
	} finally {
		// If the iterator had an abrupt completion (break) and `return` is defined on the iterator, call it and return the value
		if (invoke_return && iterator.return !== undefined) {
			// eslint-disable-next-line no-unsafe-finally
			return /** @type {TReturn} */ ((await track_reactivity_loss(iterator.return()))().value);
		}
	}
}

function unset_context(deactivate_batch = true) {
	restored = false;
	set_active_effect(null);
	set_active_reaction(null);
	set_component_context(null);
	if (custom_renderers_flag) {
		set_renderer(null);
	}
	if (deactivate_batch) batch_current_batch?.deactivate();

	if ((/* inlined export ["default"] */false)) {
		set_reactivity_loss_tracker(null);
		async_set_dev_stack(null);
	}
}

/**
 * The script's state while a `run` step executes.
 * Async expressions set `batch` when they deliver their first value. `continued` holds callbacks
 * to run after the script resumes, and `signals` lists the expressions in creation order.
 * @type {Runner | null}
 */
let current_runner = null;

class Runner {
	/** @type {ReturnType<typeof capture>} */
	#restore;

	/**
	 * Other batches that share this run
	 * @type {Set<Batch>}
	 */
	#adopters = new Set();

	/** @type {Batch} */
	#batch;

	/** @type {Array<() => void>} */
	continued = [];

	/**
	 * Async deriveds created during this run
	 * @type {Source[]}
	 */
	signals = [];

	/** Whether the full initialization promise chain is still pending. */
	running = true;

	constructor() {
		// TODO this should be unnecessary! these should just be class initializers. but
		// something somewhere (vitest?) must be doing some transpilation that breaks classes
		this.#batch = /** @type {Batch} */ (current_batch);
		this.#restore = capture();
	}

	/** The batch to continue in, even if the original fork was discarded. */
	get_batch() {
		if (!merge_target(this.#batch).linked) {
			for (const b of this.#adopters) {
				var target = merge_target(b);
				if (target.linked) this.#batch = target;
			}
		}

		return this.#batch;
	}

	restore() {
		this.#restore(this.get_batch());
	}

	/**
	 *
	 * @param {Array<() => void | Promise<void>>} thunks
	 */
	run(thunks) {
		var active = /** @type {Effect} */ (active_effect);

		var promise = Promise.resolve(this.#invoke(thunks[0]));
		var blockers = [new Blocker(this, promise)];

		for (const fn of thunks.slice(1)) {
			promise = promise.then(() => {
				if ((active.f & (/* inlined export .DESTROYED */16384)) !== 0) {
					throw async_STALE_REACTION;
				}

				try {
					this.restore();
					return this.#invoke(fn);
				} finally {
					// We gotta unset context directly in case the function returns a promise, in which case
					// unset_context in .finally() would be too late
					unset_context();
					// Release buffered results now that the script has used the previous step's first values.
					this.#continue();
				}
			});

			blockers.push(new Blocker(this, promise));
		}

		promise = promise
			.catch((error) => {
				if ((active.f & (/* inlined export .DESTROYED */16384)) === 0) {
					this.restore();

					try {
						invoke_error_boundary(error, active);
					} finally {
						unset_context();
					}
				}
			})
			// The last step has no following step to release its buffered results.
			.finally(() => this.#continue());

		async_effect(() => {
			// Inside an effect so later adopting branches can rerun this
			var batch = /** @type {Batch} */ (current_batch);
			this.#adopters.add(batch);
			var decrement_pending = increment_pending();

			promise.finally(() => {
				// An adopting batch must also run effects created after it adopted the script's branch.
				var target = merge_target(batch);

				if (target.linked && (active.f & (/* inlined export .DESTROYED */16384)) === 0) {
					target.revalidate_branch(active);
				}

				decrement_pending();

				this.running = false;
			});
		});

		return blockers;
	}

	/**
	 * Switch away from the previous batch (which is now obsolete)
	 * to another one
	 * @param {Batch} batch
	 */
	switch(batch) {
		this.#batch = batch;
	}

	#continue() {
		for (const fn of this.continued.splice(0)) fn();
	}

	/**
	 * @param {() => void | Promise<void>} fn
	 */
	#invoke(fn) {
		var previous_runner = current_runner;
		current_runner = this;

		try {
			return fn();
		} finally {
			current_runner = previous_runner;
		}
	}
}

class Blocker {
	settled = false;
	failed = false;

	/**
	 * @param {Runner} run
	 * @param {Promise<any>} promise
	 */
	constructor(run, promise) {
		this.run = run;
		this.promise = promise
			.catch(() => {
				this.failed = true;
			})
			.finally(() => {
				this.settled = true;
				unset_context();
			});
	}
}

/**
 * @param {Array<() => void | Promise<void>>} thunks
 */
function async_run(thunks) {
	return new Runner().run(thunks);
}

/**
 * @param {Blocker[]} blockers
 */
function wait(blockers) {
	return Promise.all(blockers.map((b) => b.promise));
}

/**
 * Adds pending work to the current batch, and to the boundary of the active effect. If the batch is merged
 * into another one before the work is done, it's that batch's from then on (see `Batch#merge`)
 * @returns {() => void}
 */
function increment_pending() {
	var effect = /** @type {Effect} */ (runtime_active_effect);
	var boundary = effect.b; // undefined if called outside the render tree, e.g. a standalone $effect.root
	var batch = merge_target(/** @type {Batch} */ (batch_current_batch));

	/** The nearest boundary with a pending snippet, if there is one */
	var pending = boundary;

	while (pending && !pending.is_pending) {
		pending = pending.parent;
	}

	batch.increment(effect);
	pending?.increment(effect, batch);
	boundary?.update_effect_pending(1);

	return () => {
		merge_target(batch).decrement(effect);
		// The boundary keeps counts under the originating batch, even if it was merged.
		pending?.decrement(effect, batch);
		boundary?.update_effect_pending(-1);
	};
}

/**
 * The batch that `batch` was merged into, if any (transitively), else `batch` itself
 * @param {Batch} batch
 */
function merge_target(batch) {
	while (batch.merged !== null) batch = batch.merged;
	return batch;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/debug.js
/* unused harmony import specifier */ var debug_MANAGED_EFFECT;
/* unused harmony import specifier */ var debug_ASYNC;
/* unused harmony import specifier */ var debug_snapshot;
/* unused harmony import specifier */ var untrack;
/** @import { Derived, Effect, Value } from '#client' */





/**
 *
 * @param {Effect} effect
 */
function root(effect) {
	while (effect.parent !== null) {
		effect = effect.parent;
	}

	return effect;
}

/**
 *
 * @param {Effect} effect
 * @param {boolean} append_effect
 * @returns {string}
 */
function effect_label(effect, append_effect = false) {
	const flags = effect.f;

	let label = `(unknown ${append_effect ? 'effect' : ''})`;

	if ((flags & (/* inlined export .ROOT_EFFECT */64)) !== 0) {
		label = 'root';
	} else if ((flags & (/* inlined export .BOUNDARY_EFFECT */128)) !== 0) {
		label = 'boundary';
	} else if ((flags & (/* inlined export .BLOCK_EFFECT */16)) !== 0) {
		label = 'block';
	} else if ((flags & debug_MANAGED_EFFECT) !== 0) {
		label = 'managed';
	} else if ((flags & debug_ASYNC) !== 0) {
		label = 'async';
	} else if ((flags & (/* inlined export .BRANCH_EFFECT */32)) !== 0) {
		label = 'branch';
	} else if ((flags & (/* inlined export .RENDER_EFFECT */8)) !== 0) {
		label = 'render effect';
	} else if ((flags & (/* inlined export .EFFECT */4)) !== 0) {
		label = 'effect';
	}

	if (append_effect && !label.endsWith('effect')) {
		label += ' effect';
	}

	return label;
}

/**
 * @param {Effect} effect
 * @param {Effect[]} highlighted
 */
function log_effect_tree(effect, highlighted = [], depth = 0, is_reachable = true) {
	const flags = effect.f;
	let label = effect_label(effect);

	let status =
		(flags & (/* inlined export .CLEAN */1024)) !== 0 ? 'clean' : (flags & (/* inlined export .MAYBE_DIRTY */4096)) !== 0 ? 'maybe dirty' : 'dirty';

	let styles = [`font-weight: ${status === 'clean' ? 'normal' : 'bold'}`];

	if (status !== 'clean' && !is_reachable) {
		label = `⚠️ ${label}`;
		styles.push(`color: red`);
	}

	if ((flags & (/* inlined export .INERT */8192)) !== 0) {
		styles.push('font-style: italic');
	}

	if (highlighted.includes(effect)) {
		styles.push('background-color: yellow');
	}

	// eslint-disable-next-line no-console
	console.group(`%c${label} (${status})`, styles.join('; '));

	if (depth === 0) {
		const callsite = new Error().stack
			?.split('\n')[2]
			.replace(/\s+at (?: \w+\(?)?(.+)\)?/, (m, $1) => $1.replace(/\?[^:]+/, ''));

		// eslint-disable-next-line no-console
		console.log(callsite);
	} else {
		// eslint-disable-next-line no-console
		console.groupCollapsed(`%cfn`, `font-weight: normal`);
		// eslint-disable-next-line no-console
		console.log(effect.fn);
		// eslint-disable-next-line no-console
		console.groupEnd();
	}

	if (effect.edges !== null) {
		// eslint-disable-next-line no-console
		console.groupCollapsed('%cdeps', 'font-weight: normal');

		for (const dep of effect.edges) {
			log_dep(dep);
		}

		// eslint-disable-next-line no-console
		console.groupEnd();
	}

	if (effect.nodes) {
		// eslint-disable-next-line no-console
		console.log(effect.nodes.start);

		if (effect.nodes.start !== effect.nodes.end) {
			// eslint-disable-next-line no-console
			console.log(effect.nodes.end);
		}
	}

	var child_is_reachable = is_reachable && ((flags & (/* inlined export .BRANCH_EFFECT */32)) === 0 || (flags & (/* inlined export .CLEAN */1024)) === 0);

	let child = effect.first;
	while (child !== null) {
		log_effect_tree(child, highlighted, depth + 1, child_is_reachable);
		child = child.next;
	}

	// eslint-disable-next-line no-console
	console.groupEnd();
}

/**
 *
 * @param {Value} dep
 */
function log_dep(dep) {
	if ((dep.f & (/* inlined export .DERIVED */2)) !== 0) {
		const derived = /** @type {Derived} */ (dep);

		// eslint-disable-next-line no-console
		console.groupCollapsed(
			`%c$derived %c${dep.label ?? '<unknown>'}`,
			'font-weight: bold; color: CornflowerBlue',
			'font-weight: normal',
			untrack(() => debug_snapshot(derived.v))
		);

		if (derived.edges) {
			for (const d of derived.edges) {
				log_dep(d);
			}
		}

		// eslint-disable-next-line no-console
		console.groupEnd();
	} else {
		// eslint-disable-next-line no-console
		console.log(
			`%c$state %c${dep.label ?? '<unknown>'}`,
			'font-weight: bold; color: CornflowerBlue',
			'font-weight: normal',
			untrack(() => debug_snapshot(dep.v))
		);
	}
}

/**
 * Logs all reactions of a source or derived transitively
 * @param {Derived | Value} signal
 */
function log_reactions(signal) {
	/** @type {Set<Derived | Value>} */
	const visited = new Set();

	/**
	 * Returns an array of flag names that are set on the given flags bitmask
	 * @param {number} flags
	 * @returns {string[]}
	 */
	function get_derived_flag_names(flags) {
		/** @type {string[]} */
		const names = [];

		if ((flags & (/* inlined export .CLEAN */1024)) !== 0) names.push('CLEAN');
		if ((flags & (/* inlined export .DIRTY */2048)) !== 0) names.push('DIRTY');
		if ((flags & (/* inlined export .MAYBE_DIRTY */4096)) !== 0) names.push('MAYBE_DIRTY');
		if ((flags & (/* inlined export .CONNECTED */512)) !== 0) names.push('CONNECTED');
		if ((flags & (/* inlined export .INERT */8192)) !== 0) names.push('INERT');
		if ((flags & (/* inlined export .DESTROYED */16384)) !== 0) names.push('DESTROYED');

		return names;
	}

	/**
	 * @param {Derived | Value} d
	 * @param {number} depth
	 */
	function log_derived(d, depth) {
		const flags = d.f;
		const flag_names = get_derived_flag_names(flags);
		const flags_str = flag_names.length > 0 ? `(${flag_names.join(', ')})` : '(no flags)';

		// eslint-disable-next-line no-console
		console.group(
			`%c${flags & (/* inlined export .DERIVED */2) ? '$derived' : '$state'} %c${d.label ?? '<unknown>'} %c${flags_str}`,
			'font-weight: bold; color: CornflowerBlue',
			'font-weight: normal; color: inherit',
			'font-weight: normal; color: gray'
		);

		// eslint-disable-next-line no-console
		console.log(untrack(() => debug_snapshot(d.v)));

		if ('fn' in d) {
			// eslint-disable-next-line no-console
			console.log('%cfn:', 'font-weight: bold', d.fn);
		}

		if (d.reactions !== null && d.reactions.length > 0) {
			// eslint-disable-next-line no-console
			console.group('%creactions', 'font-weight: bold');

			for (const reaction of d.reactions) {
				if ((reaction.f & (/* inlined export .DERIVED */2)) !== 0) {
					const derived_reaction = /** @type {Derived} */ (reaction);

					if (visited.has(derived_reaction)) {
						// eslint-disable-next-line no-console
						console.log(
							`%c$derived %c${derived_reaction.label ?? '<unknown>'} %c(already seen)`,
							'font-weight: bold; color: CornflowerBlue',
							'font-weight: normal; color: inherit',
							'font-weight: bold; color: orange'
						);
					} else {
						visited.add(derived_reaction);
						log_derived(derived_reaction, depth + 1);
					}
				} else {
					// It's an effect
					const label = effect_label(/** @type {Effect} */ (reaction), true);
					const status = (flags & (/* inlined export .MAYBE_DIRTY */4096)) !== 0 ? 'maybe dirty' : 'dirty';

					// Collect parent statuses
					/** @type {string[]} */
					const parent_statuses = [];
					let show = false;
					let current = /** @type {Effect} */ (reaction).parent;
					while (current !== null) {
						const parent_flags = current.f;
						if ((parent_flags & ((/* inlined export .ROOT_EFFECT */64) | (/* inlined export .BRANCH_EFFECT */32))) !== 0) {
							const parent_status = (parent_flags & (/* inlined export .CLEAN */1024)) !== 0 ? 'clean' : 'not clean';
							if (parent_status === 'clean' && parent_statuses.includes('not clean')) show = true;
							parent_statuses.push(parent_status);
						}
						if (!current.parent) break;
						current = current.parent;
					}

					// Check if reaction is reachable from root
					const seen_effects = new Set();
					let reachable = false;
					/**
					 * @param {Effect | null} effect
					 */
					function check_reachable(effect) {
						if (effect === null || reachable) return;
						if (effect === reaction) {
							reachable = true;
							return;
						}
						if (effect.f & (/* inlined export .DESTROYED */16384)) return;
						if (seen_effects.has(effect)) {
							throw new Error('');
						}
						seen_effects.add(effect);
						let child = effect.first;
						while (child !== null) {
							check_reachable(child);
							child = child.next;
						}
					}
					try {
						if (current) check_reachable(current);
					} catch (e) {
						// eslint-disable-next-line no-console
						console.log(
							`%c⚠️ Circular reference detected in effect tree`,
							'font-weight: bold; color: red',
							seen_effects
						);
					}

					if (!reachable) {
						// eslint-disable-next-line no-console
						console.log(
							`%c⚠️ Effect is NOT reachable from its parent chain`,
							'font-weight: bold; color: red'
						);
					}

					const parent_status_str = show ? ` (${parent_statuses.join(', ')})` : '';

					// eslint-disable-next-line no-console
					console.log(
						`%c${label} (${status})${parent_status_str}`,
						`font-weight: bold; color: ${parent_status_str ? 'red' : 'green'}`,
						reaction
					);
				}
			}

			// eslint-disable-next-line no-console
			console.groupEnd();
		} else {
			// eslint-disable-next-line no-console
			console.log('%cno reactions', 'font-style: italic; color: gray');
		}

		// eslint-disable-next-line no-console
		console.groupEnd();
	}

	// eslint-disable-next-line no-console
	console.group(`%cDerived Reactions Graph`, 'font-weight: bold; color: purple');

	visited.add(signal);
	log_derived(signal, 0);

	// eslint-disable-next-line no-console
	console.groupEnd();
}

/**
 * Traverses an effect tree and logs branches where a non-clean branch exists below a clean branch
 * @param {Effect} effect
 */
function log_inconsistent_branches(effect) {
	const root_effect = root(effect);

	/**
	 * @typedef {{
	 *   effect: Effect,
	 *   status: 'clean' | 'maybe dirty' | 'dirty',
	 *   parent_clean: boolean,
	 *   children: BranchInfo[]
	 * }} BranchInfo
	 */

	/**
	 * Collects branch effects from the tree
	 * @param {Effect} eff
	 * @param {boolean} parent_clean - whether any ancestor branch is clean
	 * @returns {BranchInfo[]}
	 */
	function collect_branches(eff, parent_clean) {
		/** @type {BranchInfo[]} */
		const branches = [];
		const flags = eff.f;
		const is_branch = (flags & (/* inlined export .BRANCH_EFFECT */32)) !== 0;

		if (is_branch) {
			const status =
				(flags & (/* inlined export .CLEAN */1024)) !== 0 ? 'clean' : (flags & (/* inlined export .MAYBE_DIRTY */4096)) !== 0 ? 'maybe dirty' : 'dirty';

			/** @type {BranchInfo[]} */
			const child_branches = [];

			let child = eff.first;
			while (child !== null) {
				child_branches.push(...collect_branches(child, status === 'clean'));
				child = child.next;
			}

			branches.push({
				effect: eff,
				status,
				parent_clean,
				children: child_branches
			});
		} else {
			// Not a branch, continue traversing
			let child = eff.first;
			while (child !== null) {
				branches.push(...collect_branches(child, parent_clean));
				child = child.next;
			}
		}

		return branches;
	}

	/**
	 * Checks if a branch tree contains any inconsistencies (non-clean below clean)
	 * @param {BranchInfo} branch
	 * @param {boolean} ancestor_clean
	 * @returns {boolean}
	 */
	function has_inconsistency(branch, ancestor_clean) {
		const is_inconsistent = ancestor_clean && branch.status !== 'clean';
		if (is_inconsistent) return true;

		const new_ancestor_clean = ancestor_clean || branch.status === 'clean';
		for (const child of branch.children) {
			if (has_inconsistency(child, new_ancestor_clean)) return true;
		}
		return false;
	}

	/**
	 * Logs a branch and its children, but only if there are inconsistencies
	 * @param {BranchInfo} branch
	 * @param {boolean} ancestor_clean
	 * @param {number} depth
	 */
	function log_branch(branch, ancestor_clean, depth) {
		const is_inconsistent = ancestor_clean && branch.status !== 'clean';
		const new_ancestor_clean = ancestor_clean || branch.status === 'clean';

		// Only log if this branch or any descendant has an inconsistency
		if (!has_inconsistency(branch, ancestor_clean) && !is_inconsistent) {
			return;
		}

		const style = is_inconsistent
			? 'font-weight: bold; color: red'
			: branch.status === 'clean'
				? 'font-weight: normal; color: green'
				: 'font-weight: bold; color: orange';

		const warning = is_inconsistent ? ' ⚠️ INCONSISTENT' : '';

		// eslint-disable-next-line no-console
		console.group(`%cbranch (${branch.status})${warning}`, style);

		// eslint-disable-next-line no-console
		console.log('%ceffect:', 'font-weight: bold', branch.effect);

		if (branch.effect.fn) {
			// eslint-disable-next-line no-console
			console.log('%cfn:', 'font-weight: bold', branch.effect.fn);
		}

		if (branch.effect.edges !== null) {
			// eslint-disable-next-line no-console
			console.groupCollapsed('%cdeps', 'font-weight: normal');
			for (const dep of branch.effect.edges) {
				log_dep(dep);
			}
			// eslint-disable-next-line no-console
			console.groupEnd();
		}

		if (is_inconsistent) {
			log_effect_tree(branch.effect);
		} else if (branch.children.length > 0) {
			// eslint-disable-next-line no-console
			console.group('%cchild branches', 'font-weight: bold');
			for (const child of branch.children) {
				log_branch(child, new_ancestor_clean, depth + 1);
			}
			// eslint-disable-next-line no-console
			console.groupEnd();
		}

		// eslint-disable-next-line no-console
		console.groupEnd();
	}

	const branches = collect_branches(root_effect, false);

	// Check if there are any inconsistencies at all
	let has_any_inconsistency = false;
	for (const branch of branches) {
		if (has_inconsistency(branch, false)) {
			has_any_inconsistency = true;
			break;
		}
	}

	if (!has_any_inconsistency) {
		// eslint-disable-next-line no-console
		console.log('%cNo inconsistent branches found', 'font-weight: bold; color: green');
		return;
	}

	// eslint-disable-next-line no-console
	console.group(`%cInconsistent Branches (non-clean below clean)`, 'font-weight: bold; color: red');

	for (const branch of branches) {
		log_branch(branch, false, 0);
	}

	// eslint-disable-next-line no-console
	console.groupEnd();

	return true;
}

/**
 * Stringify a derived function, removing `$.track_reactivity_loss` and `$.get` etc
 * @param {Function} fn
 */
function stringify_derived(fn) {
	return `{${fn
		.toString()
		.replace(/^async \(\) => /, '')
		.replace(/^\(/, '')
		.replace(/\$\.get\((.+?)\)/g, (_, name) => name)
		.replace(/\$\.track_reactivity_loss\((.+?)\)\(\)/g, (_, name) => name)
		.replace(/\)$/, '')}}`;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/deriveds.js
/* unused harmony import specifier */ var skipped_deps;
/* unused harmony import specifier */ var new_deps;
/* unused harmony import specifier */ var deriveds_active_effect;
/* unused harmony import specifier */ var get;
/* unused harmony import specifier */ var push_reaction_value;
/* unused harmony import specifier */ var e;
/* unused harmony import specifier */ var deriveds_w;
/* unused harmony import specifier */ var set_eager_effects;
/* unused harmony import specifier */ var deriveds_get_error;
/* unused harmony import specifier */ var deriveds_invariant;
/* unused harmony import specifier */ var deriveds_async_mode_flag;
/* unused harmony import specifier */ var deriveds_UNINITIALIZED;
/* unused harmony import specifier */ var view_batch;
/* unused harmony import specifier */ var deriveds_current_batch;
/* unused harmony import specifier */ var deriveds_current_runner;
/* unused harmony import specifier */ var deriveds_merge_target;
/* unused harmony import specifier */ var deriveds_stringify_derived;
/** @import { BatchRecord, BatchValue, Derived, DerivedRecord, Effect, Reaction, Source, Value } from '#client' */
/** @import { Batch } from './batch.js'; */


















/**
 * This allows us to track 'reactivity loss' that occurs when signals
 * are read after a non-context-restoring `await`. Dev-only
 * @type {{ effect: Effect, effect_deps: Set<Value>, warned: boolean } | null}
 */
let deriveds_reactivity_loss_tracker = null;

/** @param {{ effect: Effect, effect_deps: Set<Value>, warned: boolean } | null} v */
function deriveds_set_reactivity_loss_tracker(v) {
	deriveds_reactivity_loss_tracker = v;
}

const recent_async_deriveds = new Set();

/**
 * @template V
 * @param {() => V} fn
 * @returns {Derived<V>}
 */
/*#__NO_SIDE_EFFECTS__*/
function derived(fn) {
	var flags = (/* inlined export .DERIVED */2) | (/* inlined export .DIRTY */2048);

	if (runtime_active_effect !== null) {
		// Since deriveds are evaluated lazily, any effects created inside them are
		// created too late to ensure that the parent effect is added to the tree
		runtime_active_effect.f |= (/* inlined export .EFFECT_PRESERVED */524288);
	}

	/** @type {Derived<V>} */
	const signal = {
		ctx: component_context,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: equals,
		f: flags,
		fn,
		reactions: null,
		rv: 0,
		v: /** @type {V} */ (UNINITIALIZED),
		wv: 0,
		parent: runtime_active_effect,
		ac: null
	};

	if ((/* inlined export ["default"] */false) && tracing_mode_flag) {
		signal.created = deriveds_get_error('created at');
	}

	return signal;
}

const OBSOLETE = Symbol('obsolete');

/**
 * @template V
 * @param {() => V | Promise<V>} fn
 * @param {string} [label]
 * @param {string} [location] If provided, print a warning if the value is not read immediately after update
 * @param {(error: unknown) => void} [onready] Called when the first result is captured; receives its error, if any
 * @returns {Source<V>}
 */
/*#__NO_SIDE_EFFECTS__*/
function async_expression(fn, label, location, onready) {
	var signal = sources_source(/** @type {V} */ (UNINITIALIZED));
	signal.f |= ASYNC;

	if ((/* inlined export ["default"] */false)) signal.label = label ?? deriveds_stringify_derived(fn);

	/** @type {Set<ReturnType<typeof deferred<V>>>} */
	var deferreds = new Set();

	// `run` continues in the creating batch's view; other batches' results wait until then.
	// A superseded or obsolete run lets another batch supply the first value.
	var runner = current_runner;

	/**
	 * The batch whose run delivers the first value (`null`: whichever comes first)
	 * @type {Batch | null}
	 */
	var resolver = runner && batch_current_batch;

	/**
	 * Results buffered until the script continues; `null` disables buffering.
	 * @type {Array<() => void> | null}
	 */
	var waiting = runner && [];

	/**
	 * Retry buffered results, or release them once the script has continued.
	 * @param {boolean} [continued]
	 */
	function flush_waiting(continued = false) {
		var fns = /** @type {Array<() => void>} */ (waiting);
		waiting = continued ? null : [];
		if (continued) resolver = null;
		for (const fn of fns) fn();
	}

	effects_async_effect(() => {
		var effect = /** @type {Effect} */ (runtime_active_effect);

		if ((/* inlined export ["default"] */false)) {
			deriveds_reactivity_loss_tracker = { effect, effect_deps: new Set(), warned: false };
		}

		/** @type {ReturnType<typeof deferred<V>>} */
		var d = deferred();

		try {
			var result = fn();
			if (result === UNINITIALIZED) return;

			// If this code is changed at some point, make sure to still access the then property
			// of fn() to read any signals it might access, so that we track them as dependencies.
			var promise = Promise.resolve(result);
			// The then getter may also call `getAbortSignal()`, so capture its signal afterwards.
			var abort_signal = abort_controller?.signal;

			// We call `unset_context` to undo any `save` calls that happen inside `fn()`
			promise
				.then(
					(value) => {
						if (!abort_signal?.aborted) d.resolve(value);
					},
					(e) => {
						// An aborted run waits for its replacement, even if the user catches the abort.
						// A script awaiting another reaction's aborted promise must release its resolver:
						// the eager merge includes the signal's owner, but not necessarily this waiter.
						if (abort_signal?.aborted || (e === STALE_REACTION && runner === null)) {
							return;
						}

						d.reject(e === STALE_REACTION ? OBSOLETE : e);
					}
				)
				.finally(unset_context);
		} catch (error) {
			d.reject(error);
		}

		if ((/* inlined export ["default"] */false)) {
			if (deriveds_reactivity_loss_tracker) {
				// Reused deps from previous run (indices 0 to skipped_deps-1)
				// We deliberately only track direct dependencies of the async expression to encourage
				// dependencies being directly visible at the point of the expression
				if (effect.deps !== null) {
					for (let i = 0; i < skipped_deps; i += 1) {
						deriveds_reactivity_loss_tracker.effect_deps.add(effect.deps[i]);
					}
				}

				// New deps discovered this run
				if (new_deps !== null) {
					for (let i = 0; i < new_deps.length; i += 1) {
						deriveds_reactivity_loss_tracker.effect_deps.add(new_deps[i]);
					}
				}
			}

			deriveds_reactivity_loss_tracker = null;
		}

		var batch = /** @type {Batch} */ (batch_current_batch);
		var decrement_pending = increment_pending();

		batch.async_deriveds.get(effect)?.reject(OBSOLETE);
		deferreds.add(d);
		batch.async_deriveds.set(effect, d);

		/**
		 * @param {any} value
		 * @param {unknown} error
		 */
		const handler = (value, error = undefined) => {
			if ((/* inlined export ["default"] */false)) {
				deriveds_invariant(view_batch === null, 'Batch is currently active');

				deriveds_reactivity_loss_tracker = null;
			}

			if (waiting !== null && error !== OBSOLETE) {
				resolver ??= batch;

				if (merge_target(batch) !== merge_target(resolver)) {
					// Recheck staleness after waiting: the batch may have rerun or been discarded.
					// Merged batches remain valid while their merge target is linked.
					waiting.push(() => {
						var obsolete =
							(effect.f & (/* inlined export .DESTROYED */16384)) !== 0 ||
							(batch.linked ? batch.async_deriveds.get(effect) !== d : !merge_target(batch).linked);

						handler(value, obsolete ? OBSOLETE : error);
					});

					return;
				}
			}

			decrement_pending();
			deferreds.delete(d);

			if (error) {
				// If the resolver's run is obsolete, let the next result supply the first value.
				// Do the same on failure if other results are pending. Try buffered results first.
				// A rerun in the same batch keeps ownership.
				if (
					waiting !== null &&
					resolver !== null &&
					(deferreds.size > 0 || error === OBSOLETE) &&
					merge_target(resolver) === merge_target(batch) &&
					merge_target(batch).async_deriveds.get(effect) === d
				) {
					resolver = null;
					flush_waiting();
					return;
				} else if (error === OBSOLETE) {
					return;
				}
			}

			var same = signal.equals(value) && !error && (signal.f & ERROR_VALUE) === 0;
			merge_target(batch).capture(signal, error ?? value, same, !!error);

			if (runner !== null) {
				// Let the script consume the first value in this batch's view before releasing buffered results.
				runner.switch(batch);

				runner.continued.push(() => flush_waiting(true));

				runner = null;
			}

			onready?.(error);
			onready = undefined;

			if ((/* inlined export ["default"] */false) && location !== undefined && !signal.equals(value)) {
				recent_async_deriveds.add(signal);

				setTimeout(() => {
					if (recent_async_deriveds.has(signal) && (effect.f & (/* inlined export .DESTROYED */16384)) === 0) {
						deriveds_w.await_waterfall(/** @type {string} */ (signal.label), location);
						recent_async_deriveds.delete(signal);
					}
				});
			}
		};

		d.promise.then(handler, (e) => handler(null, e || 'unknown'));
	});

	effects_teardown(() => {
		for (const d of deferreds) {
			d.reject(OBSOLETE);
		}
	});

	return signal;
}

/**
 * @template V
 * @param {() => V | Promise<V>} fn
 * @param {string} [label]
 * @param {string} [location] If provided, print a warning if the value is not read immediately after update
 * @returns {Promise<Source<V>>}
 */
/*#__NO_SIDE_EFFECTS__*/
function async_derived(fn, label, location) {
	if (!deriveds_current_runner) {
		e.async_derived_orphan();
	}

	const runner = deriveds_current_runner;
	const batch = /** @type {Batch} */ (deriveds_current_batch);

	return new Promise((fulfil, reject) => {
		var source = async_expression(
			() => {
				var effect = /** @type {Effect} */ (deriveds_active_effect);
				var target = deriveds_merge_target(/** @type {Batch} */ (deriveds_current_batch));

				if (runner.running && target !== batch && is_uninitialized(source)) {
					// Check all earlier expressions: assignments can initialize them out of order.
					for (var i = index - 1; i >= 0; i--) {
						var s = runner.signals[i];

						if (is_uninitialized(s)) {
							// re-run until we have a value
							get(s);

							var pending = /** @type {Batch} */ (deriveds_current_batch).async_deriveds;
							pending.get(effect)?.reject(OBSOLETE);
							pending.delete(effect);
							return deriveds_UNINITIALIZED;
						}
					}
				}

				return fn();
			},
			label,
			location,
			(error) => {
				if (error === undefined) fulfil(/** @type {Source<V>} */ (source));
				else reject(error);
			}
		);

		var index = runner.signals.push(source) - 1;
	});
}

/**
 * Whether the signal of an async expression has no value yet in the active view of the world
 * @param {Source} signal
 */
function is_uninitialized(signal) {
	return (batch_values?.get(signal) ?? signal).v === UNINITIALIZED;
}

/**
 * @template V
 * @param {() => V} fn
 * @returns {Derived<V>}
 */
/*#__NO_SIDE_EFFECTS__*/
function user_derived(fn) {
	const d = derived(fn);

	if (!deriveds_async_mode_flag) push_reaction_value(d);

	return d;
}

/**
 * @template V
 * @param {() => V} fn
 * @returns {Derived<V>}
 */
/*#__NO_SIDE_EFFECTS__*/
function derived_safe_equal(fn) {
	const signal = derived(fn);
	signal.equals = safe_equals;
	return signal;
}

/**
 * @param {Derived} derived
 * @returns {void}
 */
function destroy_derived_effects(derived) {
	var effects = derived.effects;

	if (effects !== null) {
		derived.effects = null;

		for (var i = 0; i < effects.length; i += 1) {
			destroy_effect(/** @type {Effect} */ (effects[i]));
		}
	}
}

/**
 * The currently updating deriveds, used to detect infinite recursion
 * in dev mode and provide a nicer error than 'too much recursion'
 * @type {Derived[]}
 */
let stack = [];

/**
 * @template T
 * @param {Derived} derived
 * @returns {T}
 */
function execute_derived(derived) {
	var prev_active_effect = runtime_active_effect;
	var parent = derived.parent;

	if (
		!is_destroying_effect &&
		parent !== null &&
		derived.v !== UNINITIALIZED && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
		(parent.f & ((/* inlined export .DESTROYED */16384) | (/* inlined export .INERT */8192))) !== 0
	) {
		derived_inert();

		// (as if it ran — it can't change anymore)
		update_derived_status(derived);

		return derived.v;
	}

	// Check before pushing, so that a recursive call doesn't remove the outer evaluation from the stack.
	if ((/* inlined export ["default"] */false) && includes.call(stack, derived)) {
		e.derived_references_self();
	}

	set_active_effect(parent);

	var prev_eager_effects = sources_eager_effects;

	if ((/* inlined export ["default"] */false)) {
		set_eager_effects(new Set());
		stack.push(derived);
	}

	try {
		destroy_derived_effects(derived);
		return update_reaction(derived);
	} finally {
		set_active_effect(prev_active_effect);

		if ((/* inlined export ["default"] */false)) {
			set_eager_effects(prev_eager_effects);
			stack.pop();
		}
	}
}

/**
 * Update the global state of a derived, adopting the active batch's run if its view has
 * become the real world (e.g. because a fork was committed), or re-evaluating it otherwise.
 * `signal` can be a source, too, which is cheaper than checking first (this is called for every dependency that
 * is checked): only reactions ever get a dirty status, so `is_dirty` returns `false` for a source right away
 * @param {Value} signal
 * @returns {void}
 */
function update_derived(signal) {
	var derived = /** @type {Derived} */ (signal);

	if (!is_dirty(derived)) return;

	var records = batch_view_batch?.records;
	var record = records?.get(derived);

	if (record !== undefined && is_current(record.deps, record.dv)) {
		/** @type {Map<Reaction, BatchRecord>} */ (records).delete(derived);
		promote_record(derived, record);
	} else {
		// (the result is stored by `update_dependencies`)
		execute_derived(derived);
	}
}

/**
 * The value of `derived` as the view of the world of the active batch sees it, with its version: an
 * assigned value that holds, or a run of it whose versions are what the view holds — a record in the
 * batch, or the derived itself (i.e. its global state) — or else a new run. Results are cached for the
 * lifetime of the view (see `view_cache`), unless the derived is disconnected, in which case nothing
 * would remove them from the cache when they become stale.
 * @param {Derived} derived
 * @returns {Derived | DerivedRecord | BatchValue}
 */
function get_view(derived) {
	var cache = /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */ (view_cache);
	var entry = cache.get(derived);

	if (entry !== undefined) return entry;

	var batch = /** @type {Batch} */ (batch_view_batch);

	// What the view holds for the derived is a write to it — an assignment (in this batch, or made while it commits),
	// or the value from before another batch's assignment that this view undoes — or else its global state. An assigned value
	// holds until one of the derived's dependencies — what its run in this view (its record in the batch, if
	// any, else its global run) read — is written after it (see `changed_since`). The value from before an
	// undone assignment is only used if it was assigned, too: a computed value was computed in some other
	// view of the world, and may depend on writes that this view undoes
	var written = /** @type {Map<Value, BatchValue>} */ (batch_values).get(derived);
	var held = written ?? derived;
	var assigned = written === undefined ? (derived.f & ASSIGNED) !== 0 : written.assigned;
	var record = /** @type {DerivedRecord | undefined} */ (batch.get_record(derived));

	if (assigned && !changed_since((record ?? derived).deps, held.wv)) {
		entry = held;
	} else if (record !== undefined && is_current(record.deps, record.dv)) {
		entry = record;
	} else if (
		written === undefined &&
		!assigned &&
		derived.dv !== null &&
		is_current(derived.deps, derived.dv)
	) {
		entry = derived;
	} else {
		execute_derived(derived);

		// the run is stored in the batch, unless it is the real-world value (see `update_record`)
		entry = /** @type {DerivedRecord | undefined} */ (batch.records?.get(derived)) ?? derived;
	}

	if ((derived.f & (/* inlined export .CONNECTED */512)) !== 0) {
		cache.set(derived, entry);
	}

	return entry;
}

/**
 * @param {Derived} derived
 */
function freeze_derived_effects(derived) {
	if (derived.effects === null) return;

	for (const e of derived.effects) {
		// if the effect has a teardown function or abort signal, call it
		if (e.teardown || (e.f & HAS_ABORT_CONTROLLER) !== 0) {
			e.teardown?.();
			abort_all(e);

			// make it a noop so it doesn't get called again if the derived
			// is unfrozen. we don't set it to `null`, because the existence
			// of a teardown function is what determines whether the
			// effect runs again during unfreezing (but not for teardown-only effects)
			if (e.fn !== null) e.teardown = noop;

			remove_reactions(e);
			destroy_effect_children(e);
		}
	}
}

/**
 * @param {Derived} derived
 */
function unfreeze_derived_effects(derived) {
	if (derived.effects === null) return;

	for (const e of derived.effects) {
		// if the effect was previously frozen — indicated by the presence
		// of a teardown function — unfreeze it
		if (e.teardown && e.fn !== null) {
			update_effect(e);
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/batch.js
/* unused harmony import specifier */ var batch_DESTROYING;
/* unused harmony import specifier */ var batch_async_mode_flag;
/* unused harmony import specifier */ var batch_define_property;
/* unused harmony import specifier */ var active_reaction;
/* unused harmony import specifier */ var batch_get;
/* unused harmony import specifier */ var batch_active_effect;
/* unused harmony import specifier */ var batch_e;
/* unused harmony import specifier */ var batch_queue_micro_task;
/* unused harmony import specifier */ var update;
/* unused harmony import specifier */ var source;
/* unused harmony import specifier */ var eager_effects;
/* unused harmony import specifier */ var flush_eager_effects;
/* unused harmony import specifier */ var teardown;
/* unused harmony import specifier */ var eager_effect;
/* unused harmony import specifier */ var batch_invariant;
/** @import { Fork } from 'svelte' */
/** @import { BatchRecord, BatchValue, Derived, DerivedRecord, Effect, Reaction, Source, Value } from '#client' */
/** @import { Boundary } from '../dom/blocks/boundary.js' */

















/** @type {Batch | null} */
let first_batch = null;

/** @type {Batch | null} */
let last_batch = null;

/** @type {Batch | null} */
let batch_current_batch = null;

/**
 * The batch currently being processed (see `#process`)
 * @type {Batch | null}
 */
let processing_batch = null;

/**
 * @typedef {Object} TeardownContext
 * @property {Map<Value, BatchValue>} reverted_values What teardowns see instead of the values sources hold: the values
 * from before the writes that caused the teardowns (the `previous` of the batch being processed, see `flush`). For
 * block effects that re-run right away because of a user effect's writes, also the writes of the effects that ran
 * before it in the same commit, which apply (see `flush_queued_effects`)
 * @property {Map<Derived, BatchValue>} derived_cache The values of deriveds in this view (see `runtime.js#teardown_view`),
 * until it changes
 * @property {TeardownContext | null} parent The context to restore after a nested flush or eager block
 */

/**
 * Effect teardowns revert the writes that caused them (see `runtime.js#teardown_view`).
 * (A teardown outside of a flush reverts nothing, but gets a context to cache its deriveds in, for as long as it
 * runs — see `execute_effect_teardown`)
 * @type {TeardownContext | null}
 */
let teardown_context = null;

/** @param {TeardownContext | null} context */
function set_teardown_context(context) {
	teardown_context = context;
}

/** @param {Map<Value, BatchValue>} [values] */
function push_teardown_context(values) {
	var context = (teardown_context = {
		reverted_values: new Map(teardown_context?.reverted_values),
		derived_cache: new Map(),
		parent: teardown_context
	});

	for (const [source, value] of values ?? []) context.reverted_values.set(source, value);

	return context;
}

/**
 * A write in a teardown remains visible after returning to an enclosing teardown view,
 * and the deriveds that teardowns evaluated may depend on it
 * @param {Value} source
 */
function teardown_write(source) {
	for (var context = teardown_context; context !== null; context = context.parent) {
		context.reverted_values.delete(source);
		context.derived_cache.clear();
	}
}

/**
 * When time travelling (i.e. working in one batch, while other batches
 * still have ongoing work), we ignore the real values of affected
 * signals in favour of their values within the batch — along with their
 * versions: the batch's writes, and the values from before the writes of
 * other batches, which its view of the world undoes (see `activate`).
 * `null` means that the real world (i.e. the latest values) applies.
 * Doesn't contain computed deriveds, these are in {@link view_cache}.
 * @type {Map<Value, BatchValue> | null}
 */
let batch_values = null;

/**
 * The values of deriveds in the active view of the world, for as long as it is active (see `get_view`):
 * a record of a run (in which case `e` tells whether its value is an error), the derived itself if its
 * global state applies, or the write to it that holds (an assignment). Exists whenever `batch_values` does
 * @type {Map<Derived, Derived | DerivedRecord | BatchValue> | null}
 */
let view_cache = null;

/**
 * The batch whose view of the world is active (see `activate`). Block and async
 * effects that run while it is processed, and deriveds evaluated with values
 * that are not the latest, are recorded in this batch
 * @type {Batch | null}
 */
let batch_view_batch = null;

/** @type {Effect | null} */
let last_scheduled_effect = null;

/**
 * Batches whose view of the world changed because another batch committed, and that
 * therefore need to be processed again once the current flush is done (see `#commit`)
 * @type {Set<Batch>}
 */
var rebases = new Set();

let is_flushing_sync = false;

/**
 * During traversal, this is an array. Newly created effects are (if not immediately
 * executed) pushed to this array, rather than going through the scheduling
 * rigamarole that would cause another turn of the flush loop.
 * @type {Effect[] | null}
 */
let collected_effects = null;

/**
 * An array of effects that are marked during traversal as a result of a `set`
 * (not `internal_set`) call. These will be added to the next batch and
 * trigger another `batch.process()`
 * @type {Effect[] | null}
 * @deprecated when we get rid of legacy mode and stores, we can get rid of this
 */
let legacy_updates = null;

var flush_count = 0;

/** Sources whose DEV update counts and stack traces need resetting after the flush. @type {Set<Value>} */
const source_stacks = new Set();

/**
 * A set of signals we have already seen while traversing in `batch.mark`.
 * Not always set to balance the common case of sources only having a couple
 * of (transitive) dependencies (where always creating a Set would be bad for perf)
 * with the edge case of extremely deep or wide dependency arrays with cycles.
 * @type {Set<any> | null}
 */
var seen = null;
/** Number of transitive dependencies, see {@link seen} for more info */
var count_deps = 0;

let uid = 1;

/** @type {number | null} */
let last_processed = null;

class Batch {
	id = uid++;

	/** True as soon as `#process` was called */
	started = false;

	linked = true;

	/** @type {Batch | null} */
	prev = null;

	/** @type {Batch | null} */
	next = null;

	/** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
	async_deriveds = new Map();

	/**
	 * The current values (and their versions) of any sources that are updated in this batch,
	 * including deriveds that were overridden via assignment — until it commits them (see `#commit`).
	 * Its keys are those of `this.previous`, plus the sources this batch gave their first value. `e` says whether
	 * the value is an error
	 * @type {Map<Value, BatchValue>}
	 */
	current = new Map();

	/**
	 * The values (and their versions) of any sources that are updated in this batch _before_ those updates took place.
	 * For a derived, `assigned` says whether its value before was assigned, too (otherwise it was computed).
	 * A source that this batch gave its first value (e.g. an async expression that resolved for the first time) has
	 * no entry: there's no value from before it, so other views can't undo the write, and teardowns don't revert it.
	 * @type {Map<Value, BatchValue>}
	 */
	previous = new Map();

	/**
	 * Results of reactions that belong to this batch rather than to the real world:
	 * deriveds evaluated in this batch's view of the world with values that are not the
	 * latest ones, and block/async effects that ran while this batch was processed.
	 * Effect records become global state when the batch commits (see `promote_record`)
	 * @type {Map<Reaction, BatchRecord> | null}
	 */
	records = null;

	/**
	 * Earlier batches whose changes are part of this batch's view of the world, because
	 * they intersect with it (this batch will be merged into them, see `#merge`)
	 * @type {Batch[]}
	 */
	folded = [];

	/**
	 * When the batch is committed (and the DOM is updated), we need to remove old branches
	 * and append new ones by calling the functions added inside (if/each/key/etc) blocks.
	 * Each callback maps to the writes that apply in the teardowns it causes, if it was added
	 * while block effects re-ran eagerly (see `eager_block_writes`)
	 * @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null>}
	 */
	#commit_callbacks = new Map();

	/**
	 * If a fork is discarded, we need to destroy any effects that are no longer needed
	 * (see `#commit_callbacks`)
	 * @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null>}
	 */
	#discard_callbacks = new Map();

	/**
	 * Async effects that are currently in flight
	 * @type {Map<Effect, number>}
	 */
	#pending = new Map();

	/**
	 * A deferred that resolves when the batch is committed, used with `settled()`
	 * TODO replace with Promise.withResolvers once supported widely enough
	 * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
	 */
	#deferred = null;

	/**
	 * Effects to (re-)validate when this batch is processed next, and their status (DIRTY or MAYBE_DIRTY):
	 * those that were scheduled while it wasn't being processed (see {@link schedule}), and those whose run
	 * was deferred because it has pending work (see `#defer_effects`)
	 * @type {Map<Effect, number>}
	 */
	#unprocessed = new Map();

	/**
	 * Effects that were scheduled in this batch but not yet 'resolved' into the
	 * root effects that need to be flushed. Resolving — the upwards traversal that
	 * marks the path to each effect on the shared effect tree (see #resolve) — is
	 * deferred until the batch is processed, so that the markers are created and
	 * consumed within a single traversal. Scheduling into other batches (which can
	 * happen concurrently, e.g. while a batch is committed) can therefore never
	 * observe (and be confused by) this batch's markers.
	 * May contain duplicates — deduplication happens during resolving
	 * @type {Effect[]}
	 */
	#scheduled = [];

	/**
	 * Branches that still exist, but will be destroyed when this batch
	 * is committed — we skip over these during `#process`
	 * @type {Set<Effect>}
	 */
	#skipped_branches = new Set();

	/**
	 * Branches that this batch selected (see `unskip_effect`). A branch that is offscreen until
	 * it is committed (see `EFFECT_OFFSCREEN`) only exists in the views of the batches that selected it
	 * @type {Set<Effect>}
	 */
	#unskipped_branches = new Set();

	is_fork = false;

	/**
	 * The batch that this one was merged into, if any (see `#merge`). Its async work that is still in flight
	 * continues as part of that one
	 * @type {Batch | null}
	 */
	merged = null;

	/**
	 * Batches whose runs this batch aborted. Merge into them before waiting for pending work.
	 * Requests belong to this batch because a synchronous derived can abort outside traversal,
	 * before an unrelated batch is processed (e.g. a fork being committed).
	 * @type {Set<Batch>}
	 */
	merge_requests = new Set();

	#decrement_queued = false;

	constructor() {
		if (last_batch === null) {
			first_batch = last_batch = this;
		} else {
			last_batch.next = this;
			this.prev = last_batch;
		}

		last_batch = this;
	}

	#is_deferred() {
		if (this.is_fork) return true;

		for (const effect of this.#pending.keys()) {
			if (this.is_blocked_by(effect)) {
				return true;
			}
		}

		return false;
	}

	/**
	 * Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
	 * @param {Effect} effect
	 */
	#skips(effect) {
		return (
			this.#skipped_branches.has(effect) ||
			((effect.f & EFFECT_OFFSCREEN) !== 0 && !this.#unskipped_branches.has(effect))
		);
	}

	/**
	 * Whether `effect` is inside a branch that this batch skips, i.e. doesn't exist in its view of the world
	 * @param {Effect} effect
	 */
	is_skipped(effect) {
		for (var e = /** @type {Effect | null} */ (effect); e !== null; e = e.parent) {
			if (this.#skips(e)) return true;
		}

		return false;
	}

	/**
	 * Whether async work in `effect` holds up this batch — or, with `root`, the boundary whose content `root` is.
	 * It doesn't if the effect is inside a branch that this batch skips (the branch is going to be destroyed),
	 * or inside a boundary that is pending (which shows its pending snippet in the meantime).
	 * Unlike a skipped branch, the content of a pending boundary does exist in the view of the batch: its
	 * effects are still re-validated (see `#revalidate`), they just don't keep the batch from committing
	 * @param {Effect} effect
	 * @param {Effect | null} [root]
	 */
	is_blocked_by(effect, root = null) {
		for (var e = /** @type {Effect | null} */ (effect); e !== null && e !== root; e = e.parent) {
			if (this.#skips(e)) return false;

			if (
				(e.f & ((/* inlined export .BOUNDARY_EFFECT */128) | (/* inlined export .DESTROYED */16384))) === (/* inlined export .BOUNDARY_EFFECT */128) &&
				/** @type {Boundary} */ (e.b).is_pending
			) {
				return false;
			}
		}

		return true;
	}

	/**
	 * @param {Effect} effect
	 */
	skip_effect(effect) {
		this.#skipped_branches.add(effect);
		this.#unskipped_branches.delete(effect);
	}

	/**
	 * @param {Effect} effect
	 */
	unskip_effect(effect) {
		if (
			this.#skipped_branches.delete(effect) ||
			(!this.#unskipped_branches.has(effect) &&
				((effect.f & EFFECT_OFFSCREEN) !== 0 ||
					this.folded.some((batch) => batch.#skipped_branches.has(effect))))
		) {
			// This batch adopts a branch that it skipped (whose effects may have been reset, see `reset_branch`),
			// that so far only existed offscreen (possibly for another batch, whose view of the world its
			// effects ran in), or that a batch whose writes are part of its view skips (and so didn't run the
			// effects that its writes affect, or reset them) — re-validate its effects in this batch's view
			this.revalidate_branch(effect);
		}

		this.#unskipped_branches.add(effect);
	}

	/**
	 * Like `unskip_effect`, for a branch that was just created offscreen while this batch is processed.
	 * Its effects ran in this batch's view of the world when they were created, so there's nothing to re-validate
	 * TODO can we skip revalidation in `unskip_effect` in more cases, by detecting whether things changed
	 * inside a branch while it was skipped?
	 * @param {Effect} effect
	 */
	unskip_new_effect(effect) {
		this.#unskipped_branches.add(effect);
	}

	/**
	 * @param {Effect} effect
	 */
	revalidate_branch(effect) {
		for (var e = effect.first; e !== null; e = e.next) {
			var flags = e.f;

			// (branches nested inside that exist offscreen for other batches only are not adopted)
			if ((flags & ((/* inlined export .DESTROYED */16384) | (/* inlined export .INERT */8192))) === 0 && !this.#skips(e)) {
				if ((flags & ((/* inlined export .BRANCH_EFFECT */32) | (/* inlined export .ROOT_EFFECT */64) | (/* inlined export .EAGER_EFFECT */131072))) === 0 && e.fn !== null) {
					this.schedule(e, (/* inlined export .MAYBE_DIRTY */4096));
				}

				this.revalidate_branch(e);
			}
		}
	}

	/**
	 * Convert the effects that were scheduled in this batch into the root effects
	 * that need to be traversed, marking the path to each effect (by clearing the
	 * `CLEAN` flag on ancestor branches) so that the traversal can find them.
	 * This happens right before traversal rather than at scheduling time, so that
	 * the markers left on the (shared) effect tree are created and consumed within
	 * a single traversal — scheduling into other batches can never observe them
	 * @returns {Effect[]}
	 */
	#resolve() {
		/** @type {Effect[]} */
		var roots = [];

		for (const effect of this.#scheduled) {
			// skip effects that are destroyed, or that already ran (e.g. because
			// they were reached by the traversal that preceded a drain iteration,
			// or because they were scheduled twice)
			if ((effect.f & (/* inlined export .DESTROYED */16384)) !== 0 || (effect.f & ((/* inlined export .DIRTY */2048) | (/* inlined export .MAYBE_DIRTY */4096))) === 0) continue;

			var e = effect;
			var covered = false;

			while (e.parent !== null) {
				e = e.parent;
				var flags = e.f;

				if ((flags & ((/* inlined export .ROOT_EFFECT */64) | (/* inlined export .BRANCH_EFFECT */32))) !== 0) {
					if ((flags & (/* inlined export .CLEAN */1024)) === 0) {
						// the path to the root was already marked, meaning the
						// root was already collected — nothing left to do
						covered = true;
						break;
					}

					e.f ^= (/* inlined export .CLEAN */1024);
				}
			}

			if (!covered) {
				roots.push(e);
			}
		}

		this.#scheduled = [];

		return roots;
	}

	#process() {
		// Processing a batch frequently hands over to another batch (the next one, an earlier one it
		// merged into, etc). Do that iteratively rather than recursively, so that the call stack doesn't
		// grow with each hand-over — deep stacks make DEV stack capture (see `get_stack`) quadratic
		/** @type {Batch | null} */
		var batch = this;

		while (batch !== null) {
			batch = batch.#process_step();
		}
	}

	/**
	 * Processes this batch and returns the batch that needs to be processed next, if any
	 * @returns {Batch | null}
	 */
	#process_step() {
		batch_current_batch = processing_batch = this;

		// A different batch view may apply, even when processing continues within the same flush.
		teardown_context?.derived_cache.clear();

		if (async_mode_flag && this.started && last_processed !== this.id) {
			// Since this batch last ran, reactions may have come to depend on its writes without it
			// knowing (e.g. effects created by other batches), or have run in the view of other batches.
			// Re-validate them in this batch's view — this only re-runs those that are out of date
			this.#revalidate(this.current.keys());
		}

		this.started = true;
		last_processed = this.id;

		// Deferred effects are rescheduled even if the batch still has pending work, because traversing the
		// tree could make an if block that contains the last blocking pending effect falsy, causing the batch
		// to no longer be deferred. If it still is, they are deferred again
		if (this.#unprocessed.size > 0) {
			for (const [e, status] of this.#unprocessed) this.#add(e, status);
			this.#unprocessed.clear();
		}

		if ((/* inlined export ["default"] */false)) {
			// track all the values that were updated during this flush,
			// so that they can be reset afterwards
			for (const value of this.current.keys()) {
				source_stacks.add(value);
			}
		}

		this.activate();

		/** @type {Effect[]} */
		var effects = (collected_effects = []);

		/** @type {Effect[]} */
		var render_effects = [];

		/** @type {Boundary[]} */
		var revealed_boundaries = [];

		/**
		 * @type {Effect[]}
		 * @deprecated when we get rid of legacy mode and stores, we can get rid of this
		 */
		var updates = (legacy_updates = []);

		// Effects can be scheduled during traversal (e.g. because a parent each/await/etc
		// block updated an internal source, or because an effect invalidated itself)
		// hence we loop until there are no more scheduled effects.
		while (this.#scheduled.length > 0) {
			if (flush_count++ > 1000) {
				this.#unlink();
				infinite_loop_guard(); // TODO try to reset the tree here?
			}

			for (const root of this.#resolve()) {
				try {
					this.#traverse(root, effects, render_effects, revealed_boundaries);
				} catch (e) {
					reset_branch(root, true);
					// If there's no async work left, this branch is now dead and needs
					// to be discarded to not become a zombie that is never cleaned up.
					// See https://github.com/sveltejs/svelte/issues/18221#issuecomment-4497918414
					// for a (non-minimal) reproduction that demonstrates a case where this is necessary
					// to not get follow-up false-positives via "batch has scheduled roots" invariant errors.
					if (!this.#is_deferred()) this.discard();
					throw e;
				}
			}

			if (this.#scheduled.length > 0) {
				// A later traversal may discover effects before ones we already collected.
				// Recollect them together so they are flushed in tree order, rather than
				// appending earlier effects after their later siblings.
				for (const effect of render_effects) this.#scheduled.push(effect);
				for (const effect of effects) this.#scheduled.push(effect);
				render_effects.length = 0;
				effects.length = 0;
			}
		}

		// any writes should take effect in a subsequent batch
		batch_current_batch = null;

		if (updates.length > 0) {
			var batch = Batch.ensure();
			for (const e of updates) {
				// these were marked during traversal already (see `mark_reactions`), unless they ran since
				if ((e.f & (/* inlined export .CLEAN */1024)) === 0) batch.schedule(e, (/* inlined export .MAYBE_DIRTY */4096));
			}
		}

		collected_effects = null;
		legacy_updates = null;

		if (this.merge_requests.size > 0) {
			const sorted = Array.from(this.merge_requests, merge_target)
				.filter((batch) => batch !== this && batch.linked && !batch.is_fork)
				.sort((a, b) => a.id - b.id);
			this.merge_requests.clear();

			if (sorted.length > 0) {
				this.#defer_effects(render_effects);
				this.#defer_effects(effects);

				/** @type {Batch} */
				var target = this;
				var i = sorted.length;

				while (i--) {
					var earlier = sorted[i];
					if (earlier === target) continue;
					earlier.#merge(target);
					target = earlier;
				}

				// Revalidate once all the writes and pending work belong to the same batch.
				return target;
			}
		}

		// if the batch has outstanding pending work, stash effects and bail
		if (this.#is_deferred()) {
			this.#defer_effects(render_effects);
			this.#defer_effects(effects);

			for (const e of this.#skipped_branches) {
				reset_branch(e);
			}

			if (updates.length > 0) {
				return /** @type {Batch} */ (/** @type {unknown} */ (batch_current_batch));
			}

			return null;
		}

		const earlier_batch = this.#find_earlier_batch();

		if (earlier_batch) {
			// If this batch collected deferred effects during traversal, they still need
			// to run after being merged into the earlier batch.
			this.#defer_effects(render_effects);
			this.#defer_effects(effects);
			earlier_batch.#merge(this);

			return earlier_batch;
		}

		for (const boundary of revealed_boundaries) {
			// A later traversal may have restored an unresolved branch since this boundary was queued.
			if (boundary.is_pending && boundary.is_ready(this)) {
				boundary.reveal(effects);
			}
		}

		// The results of this batch are about to become the real-world state
		this.#release_records(true);

		// append/remove branches
		this.#run_callbacks(this.#commit_callbacks);

		var was_flushing_effects = is_flushing_effects;
		var previous_captured_writes = captured_writes;

		try {
			is_flushing_effects = true;
			var earlier_writes = flush_queued_effects(render_effects);

			// the content has been updated, and user effects are about to see it
			if (custom_renderers_flag && before_effects !== null) {
				before_effects();
			}

			flush_queued_effects(effects, earlier_writes);
		} finally {
			is_flushing_effects = was_flushing_effects;
			captured_writes = previous_captured_writes;
		}

		this.#deferred?.resolve();

		var next_batch = /** @type {Batch | null} */ (/** @type {unknown} */ (batch_current_batch));

		if (this.#pending.size === 0 && (this.#scheduled.length === 0 || next_batch !== null)) {
			this.#unlink();
		}

		// Order matters here - we need to commit and THEN continue flushing new batches, not the other way around,
		// else we could start flushing a new batch and then, if it has pending work, rebase it right afterwards, which is wrong.
		// In sync mode flushSync can cause #commit to wrongfully think that there needs to be a rebase, so we only do it in async mode
		// TODO fix the underlying cause, otherwise this will likely regress when non-async mode is removed
		if (async_mode_flag) {
			this.commit_writes();
		}

		if (next_batch !== null) {
			// The next batch holds the writes made while this one committed, which cause the teardowns that run
			// when it's processed. So teardowns now revert those, and no longer this batch's: of the reverted
			// values, keep those that are the next batch's values from before its writes. (Writes made in teardowns
			// aren't among them, see `teardown_write`, so they stay visible)
			if (teardown_context !== null) {
				for (const [source, snapshot] of teardown_context.reverted_values) {
					if (next_batch.previous.get(source)?.wv !== snapshot.wv) {
						teardown_context.reverted_values.delete(source);
					}
				}
			}
		}

		return next_batch;
	}

	/**
	 * Schedule the reactions that (transitively) depend on `sources` for re-validation in this batch.
	 * They are marked MAYBE_DIRTY, which means that they are only re-run if the exact versions
	 * of their dependencies differ from the ones they last saw (in this batch's view of the world)
	 * @param {Iterable<Source>} sources
	 */
	#revalidate(sources) {
		// deriveds added during iteration are visited too, so this doubles as a worklist
		/** @type {Set<Value>} */
		var values = new Set(sources);

		/** @type {Set<Effect>} */
		var effects = new Set();

		for (const value of values) {
			var reactions = value.reactions;
			if (reactions === null) continue;

			for (const reaction of reactions) {
				var flags = reaction.f;

				if ((flags & (/* inlined export .DERIVED */2)) !== 0) {
					if ((flags & (/* inlined export .CLEAN */1024)) !== 0) set_signal_status(reaction, (/* inlined export .MAYBE_DIRTY */4096));
					values.add(/** @type {Derived} */ (reaction));
					continue;
				}

				var effect = /** @type {Effect} */ (reaction);
				if (effects.has(effect)) continue;
				effects.add(effect);

				if (
					(flags & ((/* inlined export .EAGER_EFFECT */131072) | (/* inlined export .INERT */8192) | (/* inlined export .DESTROYED */16384))) === 0 &&
					// branches that this batch skips don't exist in its view of the world
					!this.is_skipped(effect)
				) {
					this.schedule(effect, (/* inlined export .MAYBE_DIRTY */4096));
				}
			}
		}
	}

	/**
	 * Traverse the effect tree, executing effects or stashing
	 * them for later execution as appropriate
	 * @param {Effect} root
	 * @param {Effect[]} effects
	 * @param {Effect[]} render_effects
	 * @param {Boundary[]} revealed_boundaries
	 */
	#traverse(root, effects, render_effects, revealed_boundaries) {
		root.f ^= (/* inlined export .CLEAN */1024);

		var effect = root.first;

		while (effect !== null) {
			var flags = effect.f;
			var is_branch = (flags & ((/* inlined export .BRANCH_EFFECT */32) | (/* inlined export .ROOT_EFFECT */64))) !== 0;
			var is_skippable_branch = is_branch && (flags & (/* inlined export .CLEAN */1024)) !== 0;

			// (eager effects run in the real world, see `flush_eager_effects`, not in the view of the batch)
			var skip =
				is_skippable_branch || (flags & ((/* inlined export .INERT */8192) | (/* inlined export .EAGER_EFFECT */131072))) !== 0 || this.#skips(effect);

			if (!skip && effect.fn !== null) {
				if (is_branch) {
					effect.f ^= (/* inlined export .CLEAN */1024);
				} else if ((flags & (/* inlined export .EFFECT */4)) !== 0) {
					effects.push(effect);
				} else if (async_mode_flag && (flags & ((/* inlined export .RENDER_EFFECT */8) | MANAGED_EFFECT)) !== 0) {
					render_effects.push(effect);
				} else if (is_dirty(effect)) {
					update_effect(effect);
				}

				var child = effect.first;

				if (child !== null) {
					effect = child;
					continue;
				}
			}

			while (effect !== null) {
				// if a pending boundary is now resolved, reveal it
				if ((effect.f & ((/* inlined export .BOUNDARY_EFFECT */128) | (/* inlined export .DESTROYED */16384))) === (/* inlined export .BOUNDARY_EFFECT */128)) {
					var boundary = /** @type {Boundary} */ (effect.b);

					if (boundary.is_pending && boundary.is_ready(this)) {
						revealed_boundaries.push(boundary);
					}
				}

				var next = effect.next;

				if (next !== null) {
					effect = next;
					break;
				}

				effect = effect.parent;
			}
		}
	}

	#find_earlier_batch() {
		for (var batch = this.prev; batch !== null; batch = batch.prev) {
			if (!batch.is_fork && this.#intersects(batch)) return batch;
		}

		return null;
	}

	/** @param {Batch} batch */
	#intersects(batch) {
		for (const source of this.current.keys()) {
			if (batch.current.has(source)) return true;
		}

		return false;
	}

	/**
	 * Take over the writes of a later batch that depends on this one, because it finished first
	 * or aborted one of this batch's runs.
	 * Values it produced (async results, deriveds) remain valid; block effects select their
	 * branches again for this batch, if needed (their selections are keyed by batch)
	 * @param {Batch} batch
	 */
	#merge(batch) {
		for (const target of batch.merge_requests) this.merge_requests.add(target);
		batch.merge_requests.clear();

		for (const [source, entry] of batch.current) {
			if (!this.previous.has(source)) {
				const previous = batch.previous.get(source);
				if (previous) this.previous.set(source, previous);
			}

			this.current.set(source, entry);
		}

		for (const [effect, deferred] of batch.async_deriveds) {
			const d = this.async_deriveds.get(effect);
			if (d && d !== deferred) deferred.promise.then(d.resolve, d.reject);
			// The incoming run can still be pending. A subsequent replacement must reach
			// this deferred too, not just the older waiters to which it forwards its result.
			this.async_deriveds.set(effect, deferred);
		}

		for (const [reaction, record] of batch.records ?? []) {
			if ((reaction.f & (/* inlined export .BLOCK_EFFECT */16)) === 0) {
				var replaced = this.records?.get(reaction);
				(this.records ??= new Map()).set(reaction, record);

				// the run moves to this batch
				batch.records?.delete(reaction);

				// (once it's replaced, as both batches may hold the same record, see `keep_global_run`)
				abort_record(reaction, replaced);
			}
		}

		// Clear them or else those that are still pending might get rejected on discard (after merged-into batch is done).
		// This can happen when batch Y merged into X and Y has a pending boundary and therefore still-pending async deriveds inside.
		batch.async_deriveds.clear();

		// That pending work is this batch's from now on: it decrements this batch's counts (see `increment_pending`),
		// so this batch stays linked until the work is done, and receives the effects that a boundary defers until then
		if (batch.#pending.size > 0) {
			for (const [effect, count] of batch.#pending) {
				this.#pending.set(effect, (this.#pending.get(effect) ?? 0) + count);
			}

			batch.#pending.clear();
		}

		if (batch.#unprocessed.size > 0) {
			for (const [effect, status] of batch.#unprocessed) {
				this.#add_dirty_effect(effect, status);
			}

			batch.#unprocessed.clear();
		}

		// What the merged batch did on its own (e.g. branches it selected) is obsolete once this batch is
		// done — whether it commits or is discarded (e.g. because of an error)
		const discard = () => batch.discard();
		this.oncommit(discard);
		this.ondiscard(discard);
		batch.merged = this;
		batch.#unlink();
	}

	/**
	 * Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
	 * @param {Effect} effect
	 * @param {number} status DIRTY or MAYBE_DIRTY
	 */
	#add_dirty_effect(effect, status) {
		if (status === (/* inlined export .DIRTY */2048) || this.#unprocessed.get(effect) !== (/* inlined export .DIRTY */2048)) {
			this.#unprocessed.set(effect, status);
		}
	}

	/**
	 * @param {Effect[]} effects
	 */
	#defer_effects(effects) {
		for (var i = 0; i < effects.length; i += 1) {
			var effect = effects[i];
			var status = effect.f & ((/* inlined export .DIRTY */2048) | (/* inlined export .MAYBE_DIRTY */4096));

			if (status !== 0) {
				this.#add_dirty_effect(effect, effect.dv === null ? (/* inlined export .MAYBE_DIRTY */4096) : status);

				// mark as clean so they get scheduled if they depend on pending async state
				set_signal_status(effect, (/* inlined export .CLEAN */1024));
			}
		}
	}

	/**
	 * Associate a change to a given source with the current
	 * batch, noting its previous and current values (and versions).
	 * The source itself is only updated if this is its latest value, i.e. unless this
	 * is a fork (whose writes only exist in its own view of the world) or a later batch
	 * already wrote to it (e.g. because an async expression resolved in an earlier batch).
	 * @param {Value} source
	 * @param {any} value
	 * @param {boolean} same whether the value equals the real one (it can, if this batch sees another one, see
	 * `internal_set`) — in which case the source isn't updated, and the value gets the same version
	 * @param {boolean} [error] whether the value is an error (thrown when read, see `runtime.js#get`)
	 * @param {Effect[] | null} [updated_during_traversal]
	 */
	capture(source, value, same, error = false, updated_during_traversal = null) {
		var previous = this.previous.get(source);
		var later = later_writer(this, source);

		if (previous === undefined) {
			// the value before this batch's change is the one before the later batch's change, if any
			previous = later?.previous.get(source);

			// (A first value has no value from before it, see `previous`. If the later batch's write is the first value,
			// the value before this batch's write is taken to be that one: in the views of other batches and in
			// teardowns, undoing this write then gives the real value, just like not undoing it would)
			if (previous === undefined && source.v !== UNINITIALIZED) {
				previous = {
					v: source.v,
					wv: source.wv,
					e: (source.f & ERROR_VALUE) !== 0,
					assigned: (source.f & ASSIGNED) !== 0
				};
			}

			if (previous !== undefined) this.previous.set(source, previous);
		}

		if (is_destroying_effect) {
			teardown_write(source);
		} else if (previous !== undefined) {
			teardown_context?.reverted_values.set(source, previous);
			teardown_context?.derived_cache.clear();
		}

		/** @type {BatchValue} */
		var entry = {
			v: value,
			wv: same ? source.wv : increment_write_version(),
			e: error,
			// a write to a derived is an assignment
			assigned: (source.f & (/* inlined export .DERIVED */2)) !== 0,
			async: (source.f & ASYNC) !== 0
		};

		this.current.set(source, entry);

		if (is_flushing_effects) {
			(captured_writes ??= new Set()).add(source);
		}

		// The active view of the world sees writes made while it's active, even if they don't belong to the batch whose
		// view it is — e.g. those of effects that run while a batch commits, which go to a new batch. (Async results
		// are only captured while no view is active, see `async_derived`)
		batch_values?.set(source, entry);

		// an assignment replaces the value of a derived that the active view of the world holds
		view_cache?.delete(/** @type {Derived} */ (source));

		// in order, this batch's change comes before that of the later batch, which replaces it (this happens when a
		// result arrives in a batch that committed while it was pending, see `#move_to_front`)
		if (!this.is_fork && later !== null) later.previous.set(source, entry);

		if (!this.is_fork && !same && later === null) {
			apply(source, entry);
		}

		// A value that equals the real one, with the same version, changes nothing that reactions
		// could read outside this batch's view — which is revalidated when the batch is processed
		if (!same) {
			seen = null;
			count_deps = 0;
			this.mark(source, (/* inlined export .DIRTY */2048), updated_during_traversal);
			seen = null;

			if (sources_eager_effects.size > 0 && !eager_effects_deferred) {
				sources_flush_eager_effects();
			}
		}
	}

	deactivate() {
		batch_current_batch = processing_batch = batch_values = view_cache = batch_view_batch = null;
	}

	flush() {
		// flushes can be nested, e.g. if an effect calls `flushSync`
		var context = push_teardown_context(this.previous);

		try {
			this.#process();

			// (the size check avoids allocating an iterator in the common case)
			if (rebases.size > 0) {
				for (const batch of rebases) {
					rebases.delete(batch);

					// the batch is processed again anyway if a flush is queued
					if (batch.linked && !batch.#decrement_queued) {
						batch.#process();
					}
				}
			}
		} finally {
			flush_count = 0;
			last_scheduled_effect = null;
			collected_effects = null;
			legacy_updates = null;

			teardown_context = context.parent;
			this.deactivate();

			if ((/* inlined export ["default"] */false)) {
				for (const source of source_stacks) {
					source.updated = null;
				}

				source_stacks.clear();
			}
		}
	}

	discard() {
		this.#run_callbacks(this.#discard_callbacks);

		for (const deferred of this.async_deriveds.values()) {
			deferred.reject(OBSOLETE);
		}

		this.#unlink();
		this.#deferred?.resolve();
	}

	#commit() {
		// If there are other pending batches, they now need to be 'rebased' —
		// in other words, their view of the world now includes the newly committed
		// state (unless the batch in question has a more recent value for a given source),
		// so everything that depends on it needs to be re-validated in their view
		for (let batch = first_batch; batch !== null; batch = batch.next) {
			if (batch === this) continue;

			var is_earlier = batch.id < this.id;

			/** @type {Source[]} */
			var sources = [];

			for (const [source, entry] of this.current) {
				var own = batch.current.get(source);

				if (own !== undefined) {
					if (is_earlier && entry.v !== own.v && !own.async) {
						// bring the value up to date
						batch.current.set(source, entry);
					} else {
						// same value, later batch has more recent value, or the batch's own result
						// of an async expression — no need to re-run these effects
						continue;
					}
				}

				sources.push(source);
			}

			// If not started yet or no sources to update (which is e.g. possible for the very first batch) then bail
			if (!batch.started || batch.current.size === 0) continue;

			var obsolete = true;

			for (const source of batch.current.keys()) {
				if (!this.current.has(source)) {
					obsolete = false;
					break;
				}
			}

			if (obsolete && is_earlier) {
				// this batch is now obsolete and can be discarded
				batch.discard();
			} else if (sources.length > 0) {
				// The microtask queue can contain the batch already scheduled to run right
				// after this one is finished, so throwing the invariant would be wrong here.
				if ((/* inlined export ["default"] */false) && !batch.#decrement_queued) {
					batch_invariant(batch.#scheduled.length === 0, 'Batch has scheduled effects');
				}

				// Everything that depends on the committed values needs to be re-validated in the
				// batch's view. The batch is processed again once the current flush is done (which
				// also re-validates what depends on its own writes, as the committed batch may have
				// created reactions that read them), so that block effects select their branches
				// and async work restarts in the new view right away
				batch.#revalidate(sources);
				rebases.add(batch);
			}
		}

		// The writes are part of the real world now. A batch that is still linked (because of pending work)
		// only has writes again once that work resolves, which it then commits
		this.current.clear();
		this.previous.clear();
	}

	/**
	 * Make this batch's writes the real world, part of every other batch's view (see `#commit`).
	 * If it has pending work it stays linked, coming first from now on (see `#move_to_front`)
	 */
	commit_writes() {
		this.#commit();
		if (this.linked && this.prev !== null) this.#move_to_front();
	}

	/**
	 * @param {Effect} effect
	 */
	increment(effect) {
		var count = this.#pending.get(effect) ?? 0;
		this.#pending.set(effect, count + 1);
	}

	/**
	 * @param {Effect} effect
	 */
	decrement(effect) {
		var count = this.#pending.get(effect) ?? 0;

		if (count === 1) {
			this.#pending.delete(effect);
		} else {
			this.#pending.set(effect, count - 1);
		}

		if (this.#decrement_queued) return;
		this.#decrement_queued = true;

		queue_micro_task(() => {
			this.#decrement_queued = false;

			if (this.linked) {
				this.flush();
			}
		});
	}

	/** @param {(batch: Batch) => void} fn */
	oncommit(fn) {
		this.#commit_callbacks.set(fn, eager_block_writes?.size ? eager_block_writes : null);
	}

	/** @param {(batch: Batch) => void} fn */
	ondiscard(fn) {
		this.#discard_callbacks.set(fn, eager_block_writes?.size ? eager_block_writes : null);
	}

	/**
	 * Runs the commit/discard callbacks.
	 * A callback that was added while block effects re-ran eagerly detaches the branches that such a run
	 * deselected (see `flush_queued_effects`). The teardowns it causes see the writes that applied in the
	 * run's view, like they would have during the run: of the values that the current teardown context
	 * reverts, the writes of the effects that ran before the one whose writes caused the run are restored.
	 * Callbacks run untracked, because a batch can commit while an effect runs (e.g. one that calls `flushSync`)
	 * @param {Map<(batch: Batch) => void, Map<Value, BatchValue> | null>} callbacks
	 */
	#run_callbacks(callbacks) {
		runtime_untrack(() => {
			for (const [fn, writes] of callbacks) {
				if (writes === null) {
					fn(this);
					continue;
				}

				var context = push_teardown_context();

				for (const [source, write] of writes) {
					if (context.reverted_values.has(source)) context.reverted_values.set(source, write);
				}

				try {
					fn(this);
				} finally {
					teardown_context = context.parent;
				}
			}
		});

		callbacks.clear();
	}

	settled() {
		return (this.#deferred ??= deferred()).promise;
	}

	static ensure() {
		if (batch_current_batch === null) {
			const batch = (batch_current_batch = new Batch());

			if (processing_batch === null && !is_flushing_sync) {
				queue_micro_task(() => {
					if (!batch.started) {
						batch.flush();
					}
				});
			}
		}

		return batch_current_batch;
	}

	/**
	 * Make this the current batch, and its view of the world the active one
	 */
	activate() {
		batch_current_batch = this;
		batch_view_batch = this;

		// Async continuations can create or run reactions in another batch's view without
		// processing it. The next flush must re-validate those reactions in its own view.
		if (last_processed !== this.id) last_processed = null;

		if (!async_mode_flag) {
			batch_values = view_cache = null;
			return;
		}

		this.folded = [];

		if (!this.is_fork && this.prev === null && this.next === null) {
			// this batch's view is the real world
			batch_values = view_cache = null;
			return;
		}

		// if there are multiple batches, we are 'time travelling' —
		// we need to override values with the ones in this batch...
		batch_values = new Map(this.current);
		view_cache = new Map();

		// ...and undo changes belonging to other batches unless they intersect
		for (let batch = first_batch; batch !== null; batch = batch.next) {
			if (batch === this || batch.is_fork) continue;

			// Since the latter batch merges into the earlier (if it resolves before the earlier one),
			// we treat the earlier values as "already applied". This way we don't need to rerun async
			// effects of the earlier batch in case they are merged.
			// As a result you can think of batch_values as having the latest values of all intersecting
			// batches up until this batch.
			if (batch.id < this.id && batch.#intersects(this)) {
				this.folded.push(batch);
			} else {
				for (const [source, previous] of batch.previous) {
					// (where the views agree on the value, the real one — and its version — applies. Not for an
					// assigned derived: its value before may have been computed in another view, see `get_view`)
					if (
						!batch_values.has(source) &&
						((source.f & (/* inlined export .DERIVED */2)) !== 0 || !source.equals(previous.v))
					) {
						batch_values.set(source, previous);
					}
				}
			}
		}
	}

	/**
	 * The record of `reaction` in this batch's view of the world, i.e. that of this batch
	 * or of the (earlier) batches whose changes it includes, if any
	 * @param {Reaction} reaction
	 * @returns {BatchRecord | undefined}
	 */
	get_record(reaction) {
		var record = this.records?.get(reaction);
		var i = this.folded.length;

		while (record === undefined && i--) {
			record = this.folded[i].records?.get(reaction);
		}

		return record;
	}

	/**
	 * @param {Value} signal
	 * @param {number} status should be DIRTY or MAYBE_DIRTY
	 * @param {Effect[] | null} [updated_during_traversal]
	 * @returns {void}
	 */
	mark(signal, status, updated_during_traversal = null) {
		var reactions = signal.reactions;
		if (reactions === null) return;

		var runes = is_runes();
		var length = reactions.length;

		count_deps += length;
		// Activate the `seen` Set if we think from the unusually high number of deps that
		// there might be cycles in the graph, to avoid repeated lookups for reactions
		// Example: https://github.com/sveltejs/svelte/issues/16658 has a graph with one source
		// reaching ~10000 distinct deriveds/effects each, resulting in 65 million walks through repeated visits.
		if (count_deps > 100000 && seen === null) seen = new Set();

		if (seen !== null) {
			if (seen.has(signal)) return;
			seen.add(signal);
		}

		for (var i = 0; i < length; i++) {
			var reaction = reactions[i];
			var flags = reaction.f;

			// In legacy mode, skip the current effect to prevent infinite loops
			if (!runes && reaction === runtime_active_effect) continue;

			var not_dirty = (flags & (/* inlined export .DIRTY */2048)) === 0;

			if ((flags & (/* inlined export .EAGER_EFFECT */131072)) !== 0) {
				if (!this.is_fork) {
					// don't set a DIRTY reaction to MAYBE_DIRTY
					if (not_dirty) {
						set_signal_status(reaction, status);
					}

					// Eager effects need to run immediately:
					// - for $inspect so that the stack trace makes sense
					// - for $state.eager because they might be without an effect parent
					sources_eager_effects.add(/** @type {Effect} */ (reaction));
				}
			} else if ((flags & (/* inlined export .DERIVED */2)) !== 0) {
				// don't set a DIRTY reaction to MAYBE_DIRTY
				if (not_dirty) {
					set_signal_status(reaction, status);
				}

				var derived = /** @type {Derived} */ (reaction);

				view_cache?.delete(derived);
				this.mark(derived, (/* inlined export .MAYBE_DIRTY */4096), updated_during_traversal);
			} else if (not_dirty) {
				var effect = /** @type {Effect} */ (reaction);

				if ((flags & (/* inlined export .BLOCK_EFFECT */16)) !== 0 && eager_block_effects !== null) {
					// these run right away to find out which branches the rest of the flush must skip
					// (see `flush_queued_effects`); the DOM changes when this batch commits
					set_signal_status(effect, status);
					eager_block_effects.add(effect);
				}

				if (updated_during_traversal !== null) {
					set_signal_status(effect, status);
					updated_during_traversal.push(effect);
				} else {
					// the status is applied when the batch is processed
					this.schedule(effect, status);
				}
			}
		}
	}

	/**
	 * Schedule `effect` to be (re-)validated when this batch is processed. Its status only applies right
	 * away if this is the batch that the current flush processes (next), or if a reaction is running (which
	 * may have read what changed). Otherwise, whether an effect is dirty depends on this batch's view of the
	 * world, so other batches (which may be processed first) mustn't see it: it is kept with this batch until
	 * it is processed, and then checked against the exact versions of its dependencies (i.e. MAYBE_DIRTY)
	 * @param {Effect} effect
	 * @param {number} status DIRTY or MAYBE_DIRTY
	 */
	schedule(effect, status) {
		last_scheduled_effect = effect;

		// While another batch is committed, effects that this batch's writes affect (other than the one
		// that is running, i.e. writing) wait for it to be processed, rather than running as part of that commit.
		// They may still run as part of it (for that batch's reasons) and see the write, so versions decide — unless
		// the effect is running, in which case it would record the version it didn't see (see `update_dependencies`)
		if (batch_view_batch !== null && batch_view_batch !== this && effect !== runtime_active_reaction) {
			this.#add_dirty_effect(
				effect,
				(effect.f & REACTION_IS_UPDATING) !== 0 ? status : (/* inlined export .MAYBE_DIRTY */4096)
			);
			return;
		}

		if (processing_batch !== this && runtime_active_reaction === null) {
			if (this.prev !== null || this.next !== null || this.is_fork) {
				this.#add_dirty_effect(effect, (/* inlined export .MAYBE_DIRTY */4096));
				return;
			}

			status = (/* inlined export .MAYBE_DIRTY */4096);
		}

		this.#add(effect, status);
	}

	/**
	 * @param {Effect} effect
	 * @param {number} status
	 */
	#add(effect, status) {
		// don't set a DIRTY effect to MAYBE_DIRTY
		if ((effect.f & (/* inlined export .DIRTY */2048)) === 0) {
			set_signal_status(effect, status);
		}

		this.#scheduled.push(effect);
	}

	/** @param {boolean} commit whether the effects' runs become global state */
	#release_records(commit = false) {
		var records = this.records;
		if (records === null) return;

		// Release ownership before pruning. Merged runs are retained by the receiving batch
		this.records = null;
		for (const [reaction, record] of records) {
			// A derived's record is a run in this batch's view: it is only the real-world value if its
			// dependencies still hold what it read, which is checked where a record is promoted on read
			// (see `update_derived`) and cannot be checked here. So it is dropped rather than promoted,
			// and its edges are left for its next global run to prune (see `prune_edges`). A destroyed
			// reaction has nothing left to update either
			if ((reaction.f & ((/* inlined export .DERIVED */2) | (/* inlined export .DESTROYED */16384))) === 0) {
				// Keep a newer committed async run instead of promoting an outdated record.
				// Otherwise, the effect would rerun and restart its async work in every batch.
				var replaced = (reaction.f & ASYNC) !== 0 && is_outdated(record) && !is_outdated(reaction);

				if (commit && !replaced) {
					promote_record(reaction, record);

					// The committed run is now what applies in the view of every batch without a run of the async
					// effect of its own (typically because the batch committed while its run was pending, inside a
					// pending boundary). Their in-flight runs are superseded: their results would overwrite this one
					// TODO feels pretty hacky and indication of an X-Y problem: This only works because !b.records?.has(reaction)
					// means "this would re-use the real world result, i.e. the one we just committed, so we can reject this old run".
					// This can reject runs too early in pending batches. The superseding batch eventually settles them,
					// but async/if blocks inside pending boundaries should be excluded.
					if ((reaction.f & ASYNC) !== 0) {
						for (let b = first_batch; b !== null; b = b.next) {
							if (b !== this && !b.records?.has(reaction)) {
								b.async_deriveds.get(/** @type {Effect} */ (reaction))?.reject(OBSOLETE);
							}
						}
					}
				}

				prune_edges(reaction);
			}

			// abort this run - if it was promoted to global, or another batch holds it, too, this is a noop
			abort_record(reaction, record);
		}
	}

	/**
	 * A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
	 * arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
	 * on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
	 */
	#move_to_front() {
		var prev = /** @type {Batch} */ (this.prev);
		var first = /** @type {Batch} */ (first_batch);

		prev.next = this.next;
		if (this.next === null) last_batch = prev;
		else this.next.prev = prev;

		this.prev = null;
		this.next = first;
		first.prev = first_batch = this;
		this.id = first.id - 1;
	}

	#unlink() {
		// #merge calls #unlink, discard later on does it again - prevent
		// running it multiple times to not corrupt the linked list
		if (!this.linked) return;

		var prev = this.prev;
		var next = this.next;

		if (prev === null) {
			first_batch = next;
		} else {
			prev.next = next;
		}

		if (next === null) {
			last_batch = prev;
		} else {
			next.prev = prev;
		}

		this.linked = false;
		this.#release_records();
	}
}

// TODO Svelte@6 think about removing the callback argument.
/**
 * Called each time a batch has updated the content, before its user effects run, if set. Custom renderers
 * use this to keep the content of crossings that share a container in the order of their host nodes
 * (see `custom-renderer/containers.js`), so that effects never see them in a stale order
 * @type {(() => void) | null}
 */
let before_effects = null;

/**
 * @param {(() => void) | null} fn
 */
function set_before_effects(fn) {
	before_effects = fn;
}

/**
 * Synchronously flush any pending updates.
 * Returns void if no callback is provided, otherwise returns the result of calling the callback.
 * @template [T=void]
 * @param {(() => T) | undefined} [fn]
 * @returns {T}
 */
function flushSync(fn) {
	var was_flushing_sync = is_flushing_sync;
	// e.g. flushSync during effect flushing phase - we gotta restore the view_batch afterwards in that case
	var previous_view_batch = batch_view_batch !== batch_current_batch ? batch_view_batch : null;
	is_flushing_sync = true;

	try {
		var result;

		if (fn) {
			flushSync(); // flush anything pending through the while loop below

			result = fn();
		}

		while (true) {
			flush_tasks();

			if (batch_current_batch === null) {
				return /** @type {T} */ (result);
			}

			batch_current_batch.flush();
		}
	} finally {
		is_flushing_sync = was_flushing_sync;
		batch_view_batch = previous_view_batch;
	}
}

function infinite_loop_guard() {
	if ((/* inlined export ["default"] */false)) {
		var updates = new Map();

		for (const source of /** @type {Batch} */ (batch_current_batch).current.keys()) {
			for (const [stack, update] of source.updated ?? []) {
				var entry = updates.get(stack);

				if (!entry) {
					entry = { error: update.error, count: 0 };
					updates.set(stack, entry);
				}

				entry.count += update.count;
			}
		}

		for (const update of updates.values()) {
			if (update.error) {
				// eslint-disable-next-line no-console
				console.error(update.error);
			}
		}
	}

	try {
		effect_update_depth_exceeded();
	} catch (error) {
		if ((/* inlined export ["default"] */false)) {
			// stack contains no useful information, replace it
			batch_define_property(error, 'stack', { value: '' });
		}

		// Best effort: invoke the boundary nearest the most recent
		// effect and hope that it's relevant to the infinite loop
		error_handling_invoke_error_boundary(error, last_scheduled_effect);
	}
}

var is_flushing_effects = false;

/**
 * Sources captured since the last effect in `flush_queued_effects` finished, including
 * writes by its eager block reruns. Nested flushes use their own collector.
 * @type {Set<Value> | null}
 */
var captured_writes = null;

/** @type {Set<Effect> | null} */
let eager_block_effects = null;

/**
 * While block effects re-run eagerly (see `flush_queued_effects`), the writes of the effects that ran before the one
 * whose writes caused the re-runs, which apply in their view (possibly none). `null` otherwise. The branches that
 * these runs select/unskip are only appended (and those they skip detached) when the batch with the writes commits
 * (see `should_defer_append`), and the teardowns that this causes see these writes, too (see `#run_callbacks`)
 * @type {Map<Value, BatchValue> | null}
 */
let eager_block_writes = null;

/**
 * An effect (as opposed to a render effect, which keeps the offscreen content up to date) inside a boundary
 * that is still pending doesn't run when the batch commits. The boundary keeps it until it is revealed,
 * and hands it to the batch that reveals it (see `Boundary#reveal`)
 * TODO I feel like there's probably a less roundabout way to achieve this
 * @param {Effect} effect
 * @returns {boolean} whether the effect was deferred
 */
function defer_if_pending(effect) {
	// A boundary is only pending while its content is new, so an effect that
	// has run before can't be inside one, and we can skip the lookup
	if ((effect.f & ((/* inlined export .EFFECT */4) | (/* inlined export .REACTION_RAN */32768))) !== (/* inlined export .EFFECT */4)) return false;

	for (var boundary = effect.b; boundary !== null; boundary = boundary.parent) {
		if (boundary.is_pending) {
			boundary.defer_effect(effect);
			return true;
		}
	}

	return false;
}

/**
 * `earlier_writes` includes writes from the pre-effect phase. Eager block teardowns
 * revert the running effect's writes, but not these earlier writes.
 * @param {Array<Effect>} effects
 * @param {Map<Value, BatchValue> | null} [earlier_writes]
 * @returns {Map<Value, BatchValue> | null}
 */
function flush_queued_effects(effects, earlier_writes = null) {
	var length = effects.length;
	if (length === 0) return earlier_writes;

	var i = 0;

	while (i < length) {
		var effect = effects[i++];

		if (
			(effect.f & ((/* inlined export .DESTROYED */16384) | (/* inlined export .INERT */8192))) === 0 &&
			// don't run if already marked for destruction in the next batch
			// (this can happen if an effect writes a value which e.g. makes an if block falsy)
			!batch_current_batch?.is_skipped(effect) &&
			!defer_if_pending(effect) &&
			is_dirty(effect)
		) {
			eager_block_effects = new Set();

			var version = write_version;
			update_effect(effect);

			// Effects with no dependencies or teardown do not get added to the effect tree.
			// Deferred effects (e.g. `$effect(...)`) _are_ added to the tree because we
			// don't know if we need to keep them until they are executed. Doing the check
			// here (rather than in `update_effect`) allows us to skip the work for
			// immediate effects.
			if (
				effect.edges === null &&
				effect.first === null &&
				effect.nodes === null &&
				effect.teardown === null &&
				effect.ac === null
			) {
				// remove this effect from the graph
				unlink_effect(effect);
			}

			// If update_effect() has a flushSync() in it, we may have flushed another flush_queued_effects(),
			// which already handled this logic and did set eager_block_effects to null.
			if (eager_block_effects?.size > 0) {
				// these run because of the writes of the effect, so their teardowns revert those
				var previous_teardown_context = teardown_context;

				// if state was written by an effect before the one that caused the eager
				// block rerun, its writes apply in this view. Deriveds must be evaluated
				// afresh rather than reusing results cached before those writes.
				if (earlier_writes !== null) push_teardown_context(earlier_writes);

				// (a copy, as `earlier_writes` grows while the flush continues)
				var previous_eager_block_writes = eager_block_writes;
				eager_block_writes = new Map(earlier_writes);

				try {
					for (const e of eager_block_effects) {
						// Skip eager effects that have already been unmounted, or that are inside a
						// branch that an earlier eager run (e.g. of an ancestor block) skips
						if ((e.f & ((/* inlined export .DESTROYED */16384) | (/* inlined export .INERT */8192))) !== 0 || batch_current_batch?.is_skipped(e)) continue;

						// Run effects in order from ancestor to descendant, else we could run into nullpointers
						/** @type {Effect[]} */
						const ordered_effects = [e];
						let ancestor = e.parent;
						while (ancestor !== null) {
							if (eager_block_effects.has(ancestor)) {
								eager_block_effects.delete(ancestor);
								ordered_effects.push(ancestor);
							}
							ancestor = ancestor.parent;
						}

						for (let j = ordered_effects.length - 1; j >= 0; j--) {
							const e = ordered_effects[j];
							// a block run may have skipped/destroyed the branch that a later one is in
							if ((e.f & ((/* inlined export .DESTROYED */16384) | (/* inlined export .INERT */8192))) !== 0 || batch_current_batch?.is_skipped(e)) continue;
							update_effect(e);
						}
					}
				} finally {
					eager_block_writes = previous_eager_block_writes;
					eager_block_effects?.clear();
					teardown_context = previous_teardown_context;
				}
			}

			// Only visit sources captured by this effect or its eager block reruns.
			// A nested flush may have drained their batch, so use the current entry.
			if (write_version !== version && batch_current_batch !== null && captured_writes !== null) {
				for (const value of captured_writes) {
					var write = batch_current_batch.current.get(value);
					if (write !== undefined && write.wv > version) {
						(earlier_writes ??= new Map()).set(value, write);
					}
				}
			}
		}

		captured_writes?.clear();
	}

	eager_block_effects = null;
	return earlier_writes;
}

/**
 * The next batch after `batch` that wrote `source`, if any. Its write comes after one of `batch` in order, so
 * that one isn't the real-world value. Forks are skipped: their writes only exist in their own view of the world
 * @param {Batch} batch
 * @param {Value} source
 */
function later_writer(batch, source) {
	var later = batch.next;

	while (later !== null && (later.is_fork || !later.current.has(source))) {
		later = later.next;
	}

	return later;
}

/**
 * Make a write the real-world value of `source`. A write to a derived is an assignment, whose
 * value holds until one of the derived's dependencies is written after it (see `changed_since`)
 * @param {Value} source
 * @param {BatchValue} entry
 */
function apply(source, entry) {
	source.v = entry.v;
	source.wv = entry.wv;
	source.f = entry.e ? source.f | ERROR_VALUE : source.f & ~ERROR_VALUE;

	if ((source.f & (/* inlined export .DERIVED */2)) !== 0) {
		source.f |= ASSIGNED;
		update_derived_status(/** @type {Derived} */ (source));
	}
}

/** @type {Source<number>[]} */
let eager_versions = (/* unused pure expression or super */ null && ([]));

function eager_flush() {
	flushSync(() => {
		const eager = eager_versions;
		eager_versions = [];
		for (const version of eager) {
			update(version);
		}
	});
}

/** @type {Map<Reaction, Source<number>>} */
var version_map = new Map();

/**
 * Implementation of `$state.eager(fn())`
 * @template T
 * @param {() => T} fn
 * @returns {T}
 */
function eager(fn) {
	var initial = true;
	var value = /** @type {T} */ (undefined);

	if (active_reaction === null) {
		return fn();
	}

	let parent = active_reaction;

	let version = version_map.get(parent) ?? source(0);
	version_map.set(parent, version);

	if ((/* inlined export ["default"] */false)) {
		version.label ??= '$state.eager version';
	}

	teardown(() => {
		if (parent.f & batch_DESTROYING) version_map.delete(parent);
	});

	batch_get(version);

	// evaluate in the real world — including recording the versions of the dependencies,
	// so that the eager effect is dirty-checked correctly later (see `flush_eager_effects`)
	in_real_world(() => {
		eager_effect(() => {
			if (initial) {
				// the first time this runs, we create an eager effect
				// that will run eagerly whenever the expression changes
				value = fn();
				return;
			}

			// the second time this effect runs, it's to schedule a
			// `version` update. since this will recreate the effect,
			// we don't need to evaluate the expression here
			if (eager_versions.length === 0) {
				batch_queue_micro_task(eager_flush);
			}

			eager_versions.push(version);
		});
	});

	initial = false;

	return value;
}

/**
 * Run `fn` with the real world (i.e. the latest values) as the active view, regardless of which batch is active
 * @param {() => void} fn
 */
function in_real_world(fn) {
	var previous_batch_values = batch_values;
	var previous_view_cache = view_cache;
	var previous_view_batch = batch_view_batch;

	// the real world doesn't belong to a batch, so what runs in it doesn't touch the active batch's records
	batch_values = view_cache = batch_view_batch = null;

	try {
		fn();
	} finally {
		batch_values = previous_batch_values;
		view_cache = previous_view_cache;
		batch_view_batch = previous_view_batch;
	}
}

/**
 * Mark all the effects inside a skipped branch CLEAN, so that they can be correctly
 * rescheduled later (if the branch survives, its effects are re-validated, see `unskip_effect`)
 * @param {Effect} effect
 * @param {boolean} force reset even clean branches following an error
 */
function reset_branch(effect, force = false) {
	// clean branch = nothing dirty inside, no need to traverse further
	if (!force && (effect.f & (/* inlined export .BRANCH_EFFECT */32)) !== 0 && (effect.f & (/* inlined export .CLEAN */1024)) !== 0) {
		return;
	}

	set_signal_status(effect, (/* inlined export .CLEAN */1024));

	var e = effect.first;
	while (e !== null) {
		reset_branch(e, force);
		e = e.next;
	}
}

/**
 * Creates a 'fork', in which state changes are evaluated but not applied to the DOM.
 * This is useful for speculatively loading data (for example) when you suspect that
 * the user is about to take some action.
 *
 * Frameworks like SvelteKit can use this to preload data when the user touches or
 * hovers over a link, making any subsequent navigation feel instantaneous.
 *
 * The `fn` parameter is a synchronous function that modifies some state. The
 * state changes will be reverted after the fork is initialised, then reapplied
 * if and when the fork is eventually committed.
 *
 * When it becomes clear that a fork will _not_ be committed (e.g. because the
 * user navigated elsewhere), it must be discarded to avoid leaking memory.
 *
 * @param {() => void} fn
 * @returns {Fork}
 * @since 5.42
 */
function fork(fn) {
	if (!batch_async_mode_flag) {
		batch_e.experimental_async_required('fork');
	}

	if (batch_active_effect !== null || batch_current_batch?.is_fork) {
		batch_e.fork_timing();
	}

	var batch = flushSync(() => {
		var batch = Batch.ensure();
		batch.is_fork = true;

		try {
			in_real_world(() => {
				batch_values = new Map();
				view_cache = new Map();
				batch_view_batch = batch;

				fn();
			});
		} catch (error) {
			batch.discard();
			batch.deactivate();
			throw error;
		}

		return batch;
	});

	var settled = batch.settled();
	var committed = false;
	var discarded = false;

	return {
		commit: async () => {
			if (committed) {
				await settled;
				return;
			}

			if (discarded) {
				batch_e.fork_discarded();
			}

			if (!batch.linked) {
				// batch was made obsolete by later changes
				committed = true;
				return;
			}

			committed = true;
			batch.is_fork = false;

			// Apply the changes to the real world. They keep the versions they had in the fork,
			// so that everything the fork computed remains valid (processing the batch
			// re-validates everything that depends on them, see `#process`)
			for (const [source, entry] of batch.current) {
				const later = later_writer(batch, source);

				if (later !== null) {
					// in order, the fork's write comes before the later batch's, which replaces it
					later.previous.set(source, entry);
				} else {
					batch.mark(source, (/* inlined export .MAYBE_DIRTY */4096));
					apply(source, entry);
				}
			}

			if (eager_effects.size > 0) {
				flush_eager_effects();
			}

			batch.flush();
			await settled;
		},
		discard: () => {
			if (!committed && batch.linked) {
				batch.discard();
			}

			discarded = true;
		}
	};
}

/**
 * Forcibly remove all current batches, to prevent cross-talk between tests
 */
function clear() {
	first_batch = last_batch = null;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/tracing.js
/* unused harmony import specifier */ var tracing_UNINITIALIZED;
/* unused harmony import specifier */ var tracing_snapshot;
/* unused harmony import specifier */ var tracing_STATE_SYMBOL;
/* unused harmony import specifier */ var tracing_ASYNC;
/* unused harmony import specifier */ var effect_tracking;
/* unused harmony import specifier */ var tracing_batch_values;
/* unused harmony import specifier */ var tracing_view_batch;
/* unused harmony import specifier */ var tracing_get_view;
/* unused harmony import specifier */ var run_of;
/* unused harmony import specifier */ var version_of;
/* unused harmony import specifier */ var tracing_active_reaction;
/* unused harmony import specifier */ var tracing_untrack;
/** @import { BatchRecord, BatchValue, Derived, DerivedRecord, Reaction, Value } from '#client' */








/**
 * @typedef {{
 *   traces: Error[];
 * }} TraceEntry
 */

/** @type {{ reaction: Reaction | null, entries: Map<Value, TraceEntry> } | null} */
let tracing_expressions = null;

/**
 * The value of `signal`, with its version, as the active view of the world sees it (see `get`): for a
 * derived, the run of it that applies — a record in the batch, or the derived itself — or an assigned value
 * @param {Value} signal
 * @returns {Value | DerivedRecord | BatchValue}
 */
function view_of(signal) {
	if (tracing_batch_values === null) return signal;
	if ((signal.f & (/* inlined export .DERIVED */2)) !== 0) return tracing_get_view(/** @type {Derived} */ (signal));
	return tracing_batch_values.get(signal) ?? signal;
}

/**
 * The run of `reaction` that applies in the active view of the world (see `run_of`), which for a derived
 * in the view of a batch is its record in the batch if it has one (see `get_view`). While the reaction
 * runs, that's its previous run
 * @param {Reaction} reaction
 * @returns {Reaction | BatchRecord}
 */
function run_in_view(reaction) {
	if ((reaction.f & (/* inlined export .DERIVED */2)) !== 0 && tracing_batch_values !== null) {
		return tracing_view_batch?.get_record(reaction) ?? reaction;
	}

	return run_of(reaction);
}

/**
 * Whether `signal` changed in the active view of the world since the traced reaction last ran. If its previous
 * run read it, that's whether the version it saw is no longer current. Otherwise (it's a dependency of a derived
 * the reaction read, or the reaction didn't read it before), whether it was written since `since`: the one place
 * where versions are compared by order, which is only a heuristic — a view can undo writes, which gives values
 * older versions again
 * @param {Value} signal
 * @param {Reaction | BatchRecord} run the previous run of the traced reaction (see `run_in_view`)
 * @param {number} since the version of the reaction's previous run (`0` if there's none)
 */
function is_changed(signal, run, since) {
	var i = run.deps?.indexOf(signal) ?? -1;
	var seen = i === -1 ? undefined : run.dv?.[i];

	if (seen !== undefined) return version_of(signal) !== seen;

	return since === 0 || version_of(signal) > since;
}

/**
 * @param {Value} signal
 * @param {TraceEntry | undefined} entry
 * @param {Reaction | BatchRecord} run the previous run of the traced reaction (see `run_in_view`)
 * @param {number} since the version of the reaction's previous run (`0` if there's none)
 */
function log_entry(signal, entry, run, since) {
	const view = view_of(signal);
	const value = view.v;

	if (value === tracing_UNINITIALIZED) {
		return;
	}

	const type = get_type(signal);
	const dirty = is_changed(signal, run, since);
	const style = dirty
		? 'color: CornflowerBlue; font-weight: bold'
		: 'color: grey; font-weight: normal';

	// eslint-disable-next-line no-console
	console.groupCollapsed(
		signal.label ? `%c${type}%c ${signal.label}` : `%c${type}%c`,
		style,
		dirty ? 'font-weight: normal' : style,
		typeof value === 'object' && value !== null && tracing_STATE_SYMBOL in value
			? tracing_snapshot(value, true)
			: value
	);

	if ((signal.f & (/* inlined export .DERIVED */2)) !== 0) {
		const deps = new Set(
			('deps' in view ? view : run_in_view(/** @type {Derived} */ (signal))).deps
		);

		for (const dep of deps) {
			log_entry(dep, undefined, run, since);
		}
	}

	if (signal.created) {
		// eslint-disable-next-line no-console
		console.log(signal.created);
	}

	if (dirty && signal.updated) {
		for (const updated of signal.updated.values()) {
			if (updated.error) {
				// eslint-disable-next-line no-console
				console.log(updated.error);
			}
		}
	}

	if (entry) {
		for (var trace of entry.traces) {
			// eslint-disable-next-line no-console
			console.log(trace);
		}
	}

	// eslint-disable-next-line no-console
	console.groupEnd();
}

/**
 * @param {Value} signal
 * @returns {'$state' | '$derived' | 'store'}
 */
function get_type(signal) {
	if ((signal.f & ((/* inlined export .DERIVED */2) | tracing_ASYNC)) !== 0) return '$derived';
	return signal.label?.startsWith('$') ? 'store' : '$state';
}

/**
 * @template T
 * @param {() => string} label
 * @param {() => T} fn
 */
function trace(label, fn) {
	var previously_tracing_expressions = tracing_expressions;

	try {
		tracing_expressions = { entries: new Map(), reaction: tracing_active_reaction };

		var start = performance.now();
		var value = fn();
		var time = (performance.now() - start).toFixed(2);

		var prefix = tracing_untrack(label);

		if (!effect_tracking()) {
			// eslint-disable-next-line no-console
			console.log(`${prefix} %cran outside of an effect (${time}ms)`, 'color: grey');
		} else if (tracing_expressions.entries.size === 0) {
			// eslint-disable-next-line no-console
			console.log(`${prefix} %cno reactive dependencies (${time}ms)`, 'color: grey');
		} else {
			// eslint-disable-next-line no-console
			console.group(`${prefix} %c(${time}ms)`, 'color: grey');

			var entries = tracing_expressions.entries;
			var reaction = /** @type {Reaction} */ (tracing_active_reaction);
			var run = run_in_view(reaction);
			var since = run.wv ?? reaction.wv;

			tracing_untrack(() => {
				for (const [signal, traces] of entries) {
					log_entry(signal, traces, run, since);
				}
			});

			tracing_expressions = null;

			// eslint-disable-next-line no-console
			console.groupEnd();
		}

		return value;
	} finally {
		tracing_expressions = previously_tracing_expressions;
	}
}

/**
 * @template {Value} T
 * @param {T} source
 * @param {string} label
 * @returns {T}
 */
function tag(source, label) {
	source.label = label;
	tag_proxy(source.v, label);

	return source;
}

/**
 * @param {unknown} value
 * @param {string} label
 */
function tag_proxy(value, label) {
	// @ts-expect-error
	value?.[PROXY_PATH_SYMBOL]?.(label);
	return value;
}

/**
 * @param {unknown} value
 */
function label(value) {
	if (typeof value === 'symbol') return `Symbol(${value.description})`;
	if (typeof value === 'function') return '<function>';
	if (typeof value === 'object' && value) return '<object>';
	return String(value);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/sources.js
/* unused harmony import specifier */ var sources_active_effect;
/* unused harmony import specifier */ var sources_get;
/* unused harmony import specifier */ var sources_tracing_mode_flag;
/* unused harmony import specifier */ var sources_tag_proxy;
/* unused harmony import specifier */ var sources_get_error;
/* unused harmony import specifier */ var sources_source_stacks;
/** @import { Derived, Effect, Source, Value } from '#client' */














/** @type {Set<Effect>} */
let sources_eager_effects = new Set();

/**
 * @param {Set<any>} v
 */
function sources_set_eager_effects(v) {
	sources_eager_effects = v;
}

let eager_effects_deferred = false;

function set_eager_effects_deferred() {
	eager_effects_deferred = true;
}

/**
 * @template V
 * @param {V} v
 * @param {Error | null} [stack]
 * @returns {Source<V>}
 */
// TODO rename this to `state` throughout the codebase
function sources_source(v, stack) {
	/** @type {Source<V>} */
	var signal = {
		f: 0,
		v,
		reactions: null,
		equals: equals,
		rv: 0,
		wv: 0
	};

	if ((/* inlined export ["default"] */false) && tracing_mode_flag) {
		signal.created = stack ?? sources_get_error('created at');
		signal.updated = null;
		signal.set_during_effect = false;
		signal.trace = null;
	}

	return signal;
}

/**
 * @template V
 * @param {V} v
 * @param {Error | null} [stack]
 */
/*#__NO_SIDE_EFFECTS__*/
function state(v, stack) {
	const s = sources_source(v, stack);

	runtime_push_reaction_value(s);

	return s;
}

/**
 * @template V
 * @param {V} initial_value
 * @param {boolean} [immutable]
 * @returns {Source<V>}
 */
/*#__NO_SIDE_EFFECTS__*/
function mutable_source(initial_value, immutable = false, trackable = true) {
	const s = sources_source(initial_value);
	if (!immutable) {
		s.equals = safe_equals;
	}

	// bind the signal to the component context, in case we need to
	// track updates to trigger beforeUpdate/afterUpdate callbacks
	if (legacy_mode_flag && trackable && component_context !== null && component_context.l !== null) {
		(component_context.l.s ??= []).push(s);
	}

	return s;
}

/**
 * @template V
 * @param {Value<V>} source
 * @param {V} value
 */
function mutate(source, value) {
	set(
		source,
		runtime_untrack(() => runtime_get(source))
	);
	return value;
}

/**
 * Throws if `source` cannot be written to in the current reaction. Called by `set`, and by
 * objects like `SvelteMap` that must check before changing data of their own — those then
 * write the rest of their sources with `unchecked_set`, so that they either change
 * entirely or not at all
 * @param {Value} source
 */
function check_mutation(source) {
	if (
		runtime_active_reaction !== null &&
		// since we are untracking the function inside `$inspect.with` we need to add this check
		// to ensure we error if state is set inside an inspect effect
		(!untracking || (runtime_active_reaction.f & (/* inlined export .EAGER_EFFECT */131072)) !== 0) &&
		is_runes() &&
		(runtime_active_reaction.f & ((/* inlined export .DERIVED */2) | (/* inlined export .BLOCK_EFFECT */16) | ASYNC | (/* inlined export .EAGER_EFFECT */131072))) !== 0 &&
		(current_sources === null || !current_sources.has(source))
	) {
		state_unsafe_mutation();
	}
}

/**
 * @template V
 * @param {Value<V>} source
 * @param {V} value
 * @param {boolean} [should_proxy]
 * @returns {V}
 */
function set(source, value, should_proxy = false) {
	check_mutation(source);
	return unchecked_set(source, value, should_proxy);
}

/**
 * Like `set`, but without `check_mutation`. Only use this after checking a source that
 * belongs to the same object (such as its version)
 * TOOD 6.0 many calls to `unchecked_set` could be `internal_set`, once we
 * get rid of `legacy_updates`
 * @template V
 * @param {Value<V>} source
 * @param {V} value
 * @param {boolean} [should_proxy]
 * @returns {V}
 */
function unchecked_set(source, value, should_proxy = false) {
	let new_value = should_proxy ? proxy(value) : value;

	if ((/* inlined export ["default"] */false)) {
		sources_tag_proxy(new_value, /** @type {string} */ (source.label));
	}

	return internal_set(source, new_value, legacy_updates);
}

/**
 * @template V
 * @param {Value<V>} source
 * @param {V} value
 * @param {Effect[] | null} [updated_during_traversal]
 * @returns {V}
 */
function internal_set(source, value, updated_during_traversal = null) {
	var same = source.equals(value) && (source.f & ERROR_VALUE) === 0;
	var entry = batch_values?.get(source);

	// A value that equals the real one may still overwrite a different value in the active view.
	if (!same || (entry !== undefined && (entry.e || !source.equals.call(entry, value)))) {
		var batch = Batch.ensure();

		// If we are assigning to a dirty derived we eagerly execute it to track the dependencies. (Not if
		// it's assigned already: it tracks them, and its flags don't tell whether the assignment still holds,
		// which is what other views see when they undo this one — see `is_dirty`)
		if ((source.f & ((/* inlined export .DERIVED */2) | (/* inlined export .DIRTY */2048) | ASSIGNED)) === ((/* inlined export .DERIVED */2) | (/* inlined export .DIRTY */2048))) {
			execute_derived(/** @type {Derived} */ (source));
		}

		batch.capture(source, value, same, false, updated_during_traversal);

		if ((/* inlined export ["default"] */false)) {
			if (sources_tracing_mode_flag || sources_active_effect !== null) {
				source.updated ??= new Map();
				sources_source_stacks.add(source);

				// For performance reasons, when not using $inspect.trace, we only start collecting stack traces
				// after the same source has been updated more than 5 times in the same flush cycle.
				const count = (source.updated.get('')?.count ?? 0) + 1;
				source.updated.set('', { error: /** @type {any} */ (null), count });

				if (sources_tracing_mode_flag || count > 5) {
					const error = sources_get_error('updated at');

					if (error !== null) {
						let entry = source.updated.get(error.stack);

						if (!entry) {
							entry = { error, count: 0 };
							source.updated.set(error.stack, entry);
						}

						entry.count++;
					}
				}
			}

			if (sources_active_effect !== null) {
				source.set_during_effect = true;
			}
		}

		// It's possible that the current reaction might not have up-to-date dependencies
		// whilst it's actively running. So in the case of ensuring it registers the reaction
		// properly for itself, we need to ensure the current effect actually gets
		// scheduled. i.e: `$effect(() => x++)`
		if (
			is_runes() &&
			runtime_active_effect !== null &&
			(runtime_active_effect.f & (/* inlined export .CLEAN */1024)) !== 0 &&
			(runtime_active_effect.f & ((/* inlined export .BRANCH_EFFECT */32) | (/* inlined export .ROOT_EFFECT */64))) === 0
		) {
			if (untracked_writes === null) {
				set_untracked_writes([source]);
			} else {
				untracked_writes.push(source);
			}
		}
	} else if (is_destroying_effect) {
		// not a change, but the teardown no longer sees a reverted value
		teardown_write(source);
	}

	return value;
}

function sources_flush_eager_effects() {
	eager_effects_deferred = false;

	// eager effects run in the real world, not in the view of a batch
	in_real_world(run_eager_effects);
}

function run_eager_effects() {
	for (const effect of sources_eager_effects) {
		// Mark clean inspect-effects as maybe dirty and then check their dirtiness
		// instead of just updating the effects - this way we avoid overfiring.
		if ((effect.f & (/* inlined export .CLEAN */1024)) !== 0) {
			set_signal_status(effect, (/* inlined export .MAYBE_DIRTY */4096));
		}

		let dirty;

		try {
			dirty = is_dirty(effect);
		} catch {
			// Dirty-checking can evaluate derived dependencies and throw in cases where
			// parent effects are about to destroy this eager effect. Run the effect so
			// its own error handling can deal with transient failures.
			dirty = true;
		}

		if (dirty) {
			update_effect(effect);
		}
	}

	sources_eager_effects.clear();
}

/**
 * @template {number | bigint} T
 * @param {Source<T>} source
 * @param {1 | -1} [d]
 * @returns {T}
 */
function sources_update(source, d = 1) {
	var value = runtime_get(source);
	var result = d === 1 ? value++ : value--;

	set(source, value);

	// @ts-expect-error
	return result;
}

/**
 * @template {number | bigint} T
 * @param {Source<T>} source
 * @param {1 | -1} [d]
 * @returns {T}
 */
function update_pre(source, d = 1) {
	var value = sources_get(source);

	// @ts-expect-error
	// eslint-disable-next-line no-useless-assignment -- `++`/`--` used for return value, not side effect on `value`
	return set(source, d === 1 ? ++value : --value);
}

/**
 * Silently (without using `get`) increment a source
 * @param {Source<number>} source
 */
function increment(source) {
	set(source, source.v + 1);
}

/**
 * Like `increment`, but without `check_mutation` — see `unchecked_set`
 * @param {Source<number>} source
 */
function unchecked_increment(source) {
	unchecked_set(source, source.v + 1);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/proxy.js
/* unused harmony import specifier */ var proxy_tag;
/* unused harmony import specifier */ var proxy_get_error;
/** @import { Source } from '#client' */











// TODO move all regexes into shared module?
const regex_is_valid_identifier = /^[a-zA-Z_$][a-zA-Z_$0-9]*$/;

/**
 * @template T
 * @param {T} value
 * @returns {T}
 */
function proxy(value) {
	// if non-proxyable, a component instance, or already a proxy, return `value`
	if (
		typeof value !== 'object' ||
		value === null ||
		STATE_SYMBOL in value ||
		COMPONENT_SYMBOL in value
	) {
		return value;
	}

	const prototype = get_prototype_of(value);

	if (prototype !== object_prototype && prototype !== array_prototype) {
		return value;
	}

	/** @type {Map<any, Source<any>>} */
	var sources = new Map();
	var is_proxied_array = is_array(value);
	var version = state(0);

	var stack = (/* inlined export ["default"] */false) && tracing_mode_flag ? proxy_get_error('created at') : null;
	var parent_version = update_version;

	/**
	 * Executes the proxy in the context of the reaction it was originally created in, if any
	 * @template T
	 * @param {() => T} fn
	 */
	var with_parent = (fn) => {
		if (update_version === parent_version) {
			return fn();
		}

		// child source is being created after the initial proxy —
		// prevent it from being associated with the current reaction
		var reaction = runtime_active_reaction;
		var version = update_version;

		set_active_reaction(null);
		set_update_version(parent_version);

		var result = fn();

		set_active_reaction(reaction);
		set_update_version(version);

		return result;
	};

	if (is_proxied_array) {
		// We need to create the length source eagerly to ensure that
		// mutations to the array are properly synced with our proxy
		sources.set('length', state(/** @type {any[]} */ (value).length, stack));
		if ((/* inlined export ["default"] */false)) {
			value = /** @type {any} */ (inspectable_array(/** @type {any[]} */ (value)));
		}
	}

	/** Used in dev for $inspect.trace() */
	var path = '';
	let updating = false;
	/** @param {string} new_path */
	function update_path(new_path) {
		if (updating) return;
		updating = true;
		path = new_path;

		tag(version, `${path} version`);

		// rename all child sources and child proxies
		for (const [prop, source] of sources) {
			tag(source, get_label(path, prop));
		}
		updating = false;
	}

	return new Proxy(/** @type {any} */ (value), {
		defineProperty(_, prop, descriptor) {
			if (
				!('value' in descriptor) ||
				descriptor.configurable === false ||
				descriptor.enumerable === false ||
				descriptor.writable === false
			) {
				// we disallow non-basic descriptors, because unless they are applied to the
				// target object — which we avoid, so that state can be forked — we will run
				// afoul of the various invariants
				// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy/Proxy/getOwnPropertyDescriptor#invariants
				state_descriptors_fixed();
			}

			check_mutation(version);

			var s = sources.get(prop);
			if (s === undefined) {
				with_parent(() => {
					var s = state(descriptor.value, stack);
					sources.set(prop, s);
					if ((/* inlined export ["default"] */false) && typeof prop === 'string') {
						proxy_tag(s, get_label(path, prop));
					}
					return s;
				});
			} else {
				unchecked_set(s, descriptor.value, true);
			}

			return true;
		},

		deleteProperty(target, prop) {
			check_mutation(version);

			var s = sources.get(prop);

			if (s === undefined) {
				if (prop in target) {
					const s = with_parent(() => state(UNINITIALIZED, stack));
					sources.set(prop, s);
					unchecked_increment(version);

					if ((/* inlined export ["default"] */false)) {
						proxy_tag(s, get_label(path, prop));
					}
				}
			} else {
				unchecked_set(s, UNINITIALIZED);
				unchecked_increment(version);
			}

			return true;
		},

		get(target, prop, receiver) {
			if (prop === STATE_SYMBOL) {
				return value;
			}

			if ((/* inlined export ["default"] */false) && prop === PROXY_PATH_SYMBOL) {
				return update_path;
			}

			var s = sources.get(prop);
			var exists = prop in target;

			// create a source, but only if it's an own property and not a prototype property
			if (s === undefined && (!exists || get_descriptor(target, prop)?.writable)) {
				s = with_parent(() => {
					var p = proxy(exists ? target[prop] : UNINITIALIZED);
					var s = state(p, stack);

					if ((/* inlined export ["default"] */false)) {
						proxy_tag(s, get_label(path, prop));
					}

					return s;
				});

				sources.set(prop, s);
			}

			if (s !== undefined) {
				var v = runtime_get(s);
				return v === UNINITIALIZED ? undefined : v;
			}

			return Reflect.get(target, prop, receiver);
		},

		getOwnPropertyDescriptor(target, prop) {
			this.has?.(target, prop);

			var descriptor = Reflect.getOwnPropertyDescriptor(target, prop);
			var s = sources.get(prop);

			if (s !== undefined) {
				var value = runtime_get(s);

				if (value === UNINITIALIZED) {
					return undefined;
				}

				if (descriptor && 'value' in descriptor) {
					descriptor.value = value;
				} else {
					return {
						enumerable: true,
						configurable: true,
						value,
						writable: true
					};
				}
			}

			return descriptor;
		},

		has(target, prop) {
			if (prop === STATE_SYMBOL) {
				return true;
			}

			var s = sources.get(prop);
			var has = (s !== undefined && s.v !== UNINITIALIZED) || Reflect.has(target, prop);

			if (
				s !== undefined ||
				((runtime_active_effect !== null || runtime_active_reaction !== null) &&
					(!has || get_descriptor(target, prop)?.writable))
			) {
				if (s === undefined) {
					s = with_parent(() => {
						var p = has ? proxy(target[prop]) : UNINITIALIZED;
						var s = state(p, stack);

						if ((/* inlined export ["default"] */false)) {
							proxy_tag(s, get_label(path, prop));
						}

						return s;
					});

					sources.set(prop, s);
				}

				var value = runtime_get(s);
				if (value === UNINITIALIZED) {
					return false;
				}
			}

			return has;
		},

		set(target, prop, value, receiver) {
			check_mutation(version);

			var s = sources.get(prop);
			var has = prop in target;

			// variable.length = value -> clear all signals with index >= value
			if (is_proxied_array && prop === 'length') {
				for (var i = value; i < /** @type {Source<number>} */ (s).v; i += 1) {
					var other_s = sources.get(i + '');
					if (other_s !== undefined) {
						unchecked_set(other_s, UNINITIALIZED);
					} else if (i in target) {
						// If the item exists in the original, we need to create an uninitialized source,
						// else a later read of the property would result in a source being created with
						// the value of the original item at that index.
						other_s = with_parent(() => state(UNINITIALIZED, stack));
						sources.set(i + '', other_s);

						if ((/* inlined export ["default"] */false)) {
							proxy_tag(other_s, get_label(path, i));
						}
					}
				}
			}

			// If we haven't yet created a source for this property, we need to ensure
			// we do so otherwise if we read it later, then the write won't be tracked and
			// the heuristics of effects will be different vs if we had read the proxied
			// object property before writing to that property.
			if (s === undefined) {
				if (!has || get_descriptor(target, prop)?.writable) {
					s = with_parent(() => state(undefined, stack));

					if ((/* inlined export ["default"] */false)) {
						proxy_tag(s, get_label(path, prop));
					}
					unchecked_set(s, proxy(value));

					sources.set(prop, s);
				}
			} else {
				has = s.v !== UNINITIALIZED;

				var p = with_parent(() => proxy(value));
				unchecked_set(s, p);
			}

			var descriptor = Reflect.getOwnPropertyDescriptor(target, prop);

			// Set the new value before updating any signals so that any listeners get the new value
			if (descriptor?.set) {
				descriptor.set.call(receiver, value);
			}

			if (!has) {
				// If we have mutated an array directly, we might need to
				// signal that length has also changed. Do it before updating metadata
				// to ensure that iterating over the array as a result of a metadata update
				// will not cause the length to be out of sync.
				if (is_proxied_array && typeof prop === 'string') {
					var ls = /** @type {Source<number>} */ (sources.get('length'));
					var n = Number(prop);

					if (Number.isInteger(n) && n >= ls.v) {
						unchecked_set(ls, n + 1);
					}
				}

				unchecked_increment(version);
			}

			return true;
		},

		ownKeys(target) {
			runtime_get(version);

			var own_keys = Reflect.ownKeys(target).filter((key) => {
				var source = sources.get(key);
				return source === undefined || source.v !== UNINITIALIZED;
			});

			for (var [key, source] of sources) {
				if (source.v !== UNINITIALIZED && !(key in target)) {
					own_keys.push(key);
				}
			}

			return own_keys;
		},

		setPrototypeOf() {
			state_prototype_fixed();
		}
	});
}

/**
 * @param {string} path
 * @param {string | symbol} prop
 */
function get_label(path, prop) {
	if (typeof prop === 'symbol') return `${path}[Symbol(${prop.description ?? ''})]`;
	if (regex_is_valid_identifier.test(prop)) return `${path}.${prop}`;
	return /^\d+$/.test(prop) ? `${path}[${prop}]` : `${path}['${prop}']`;
}

/**
 * @param {any} value
 */
function get_proxied_value(value) {
	try {
		if (value !== null && typeof value === 'object' && STATE_SYMBOL in value) {
			return value[STATE_SYMBOL];
		}
	} catch {
		// the above if check can throw an error if the value in question
		// is the contentWindow of an iframe on another domain, in which
		// case we want to just return the value (because it's definitely
		// not a proxied value) so we don't break any JavaScript interacting
		// with that iframe (such as various payment companies client side
		// JavaScript libraries interacting with their iframes on the same
		// domain)
	}

	return value;
}

/**
 * @param {any} a
 * @param {any} b
 */
function is(a, b) {
	return Object.is(get_proxied_value(a), get_proxied_value(b));
}

const ARRAY_MUTATING_METHODS = new Set([
	'copyWithin',
	'fill',
	'pop',
	'push',
	'reverse',
	'shift',
	'sort',
	'splice',
	'unshift'
]);

/**
 * Wrap array mutating methods so $inspect is triggered only once and
 * to prevent logging an array in intermediate state (e.g. with an empty slot)
 * @param {any[]} array
 */
function inspectable_array(array) {
	return new Proxy(array, {
		get(target, prop, receiver) {
			var value = Reflect.get(target, prop, receiver);
			if (!ARRAY_MUTATING_METHODS.has(/** @type {string} */ (prop))) {
				return value;
			}

			/**
			 * @this {any[]}
			 * @param {any[]} args
			 */
			return function (...args) {
				set_eager_effects_deferred();
				var result = value.apply(this, args);
				sources_flush_eager_effects();
				return result;
			};
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/equality.js
/* unused harmony import specifier */ var equality_w;
/* unused harmony import specifier */ var equality_get_proxied_value;



function init_array_prototype_warnings() {
	const array_prototype = Array.prototype;
	// The REPL ends up here over and over, and this prevents it from adding more and more patches
	// of the same kind to the prototype, which would slow down everything over time.
	// @ts-expect-error
	const cleanup = Array.__svelte_cleanup;
	if (cleanup) {
		cleanup();
	}

	const { indexOf, lastIndexOf, includes } = array_prototype;

	array_prototype.indexOf = function (item, from_index) {
		const index = indexOf.call(this, item, from_index);

		if (index === -1) {
			for (let i = from_index ?? 0; i < this.length; i += 1) {
				if (get_proxied_value(this[i]) === item) {
					state_proxy_equality_mismatch('array.indexOf(...)');
					break;
				}
			}
		}

		return index;
	};

	array_prototype.lastIndexOf = function (item, from_index) {
		// we need to specify this.length - 1 because it's probably using something like
		// `arguments` inside so passing undefined is different from not passing anything
		const index = lastIndexOf.call(this, item, from_index ?? this.length - 1);

		if (index === -1) {
			for (let i = 0; i <= (from_index ?? this.length - 1); i += 1) {
				if (get_proxied_value(this[i]) === item) {
					state_proxy_equality_mismatch('array.lastIndexOf(...)');
					break;
				}
			}
		}

		return index;
	};

	array_prototype.includes = function (item, from_index) {
		const has = includes.call(this, item, from_index);

		if (!has) {
			for (let i = 0; i < this.length; i += 1) {
				if (get_proxied_value(this[i]) === item) {
					state_proxy_equality_mismatch('array.includes(...)');
					break;
				}
			}
		}

		return has;
	};

	// @ts-expect-error
	Array.__svelte_cleanup = () => {
		array_prototype.indexOf = indexOf;
		array_prototype.lastIndexOf = lastIndexOf;
		array_prototype.includes = includes;
	};
}

/**
 * @param {any} a
 * @param {any} b
 * @param {boolean} equal
 * @returns {boolean}
 */
function strict_equals(a, b, equal = true) {
	// try-catch needed because this tries to read properties of `a` and `b`,
	// which could be disallowed for example in a secure context
	try {
		if ((a === b) !== (equality_get_proxied_value(a) === equality_get_proxied_value(b))) {
			equality_w.state_proxy_equality_mismatch(equal ? '===' : '!==');
		}
	} catch {}

	return (a === b) === equal;
}

/**
 * @param {any} a
 * @param {any} b
 * @param {boolean} equal
 * @returns {boolean}
 */
function equality_equals(a, b, equal = true) {
	if ((a == b) !== (equality_get_proxied_value(a) == equality_get_proxied_value(b))) {
		equality_w.state_proxy_equality_mismatch(equal ? '==' : '!=');
	}

	return (a == b) === equal;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/operations.js
/* unused harmony import specifier */ var operations_init_array_prototype_warnings;
/* unused harmony import specifier */ var operations_define_property;
/* unused harmony import specifier */ var operations_current_renderer;
/* unused harmony import specifier */ var operations_e;
/** @import { Effect, TemplateNode } from '#client' */












// export these for reference in the compiled code, making global name deduplication unnecessary
/** @type {Window} */
var $window;

/** @type {Document} */
var $document;

/** @type {boolean} */
var is_firefox;

/** @type {() => Node | null} */
var first_child_getter;
/** @type {() => Node | null} */
var next_sibling_getter;

/**
 * Initialize these lazily to avoid issues when using the runtime in a server context
 * where these globals are not available while avoiding a separate server entry point
 */
function init_operations() {
	if ($window !== undefined) {
		return;
	}

	$window = window;
	$document = document;
	is_firefox = /Firefox/.test(navigator.userAgent);

	var element_prototype = Element.prototype;
	var node_prototype = Node.prototype;
	var text_prototype = Text.prototype;

	// @ts-ignore
	first_child_getter = get_descriptor(node_prototype, 'firstChild').get;
	// @ts-ignore
	next_sibling_getter = get_descriptor(node_prototype, 'nextSibling').get;

	if (is_extensible(element_prototype)) {
		// the following assignments improve perf of lookups on DOM nodes
		/** @type {any} */ (element_prototype)[CLASS_CACHE] = undefined;
		/** @type {any} */ (element_prototype)[ATTRIBUTES_CACHE] = null;
		/** @type {any} */ (element_prototype)[STYLE_CACHE] = undefined;
		// @ts-expect-error
		element_prototype.__e = undefined;
	}

	if (is_extensible(text_prototype)) {
		/** @type {any} */ (text_prototype)[TEXT_CACHE] = undefined;
	}

	if ((/* inlined export ["default"] */false)) {
		operations_define_property(element_prototype, '__svelte_meta', {
			value: null,
			enumerable: false,
			writable: true,
			configurable: true
		});

		operations_init_array_prototype_warnings();
	}
}

/**
 * Creates a text node with the given content. To mark a position, use `create_anchor` instead,
 * and to create an empty text node while hydrating, use `create_hydration_text`
 * @param {string} value
 * @returns {Text}
 */
function create_text(value) {
	if (operations_current_renderer) return /** @type {Text} */ (operations_current_renderer.createText(value));
	return document.createTextNode(value);
}

/**
 * Creates the text node of an `{expression}` that was empty during SSR, so there was no text
 * node to hydrate. Only use this while hydrating: elsewhere, an empty text node is an anchor,
 * which should be created with `create_anchor`
 * @returns {Text}
 */
function create_hydration_text() {
	if (current_renderer) return /** @type {Text} */ (current_renderer.createText(''));
	return document.createTextNode('');
}

/**
 * Creates a node that only marks a position. In the DOM this is an empty text node; with a
 * custom renderer it's an empty comment, so that renderers can treat every comment as
 * plumbing and every text node as content
 * @returns {Text}
 */
function create_anchor() {
	if (current_renderer) return /** @type {Text} */ (current_renderer.createComment(''));
	return document.createTextNode('');
}

/**
 * @template {Node} N
 * @param {N} node
 */
/*@__NO_SIDE_EFFECTS__*/
function get_first_child(node) {
	if (current_renderer)
		return /** @type {TemplateNode | null} */ (current_renderer.getFirstChild(node));
	return /** @type {TemplateNode | null} */ (first_child_getter.call(node));
}

/**
 * @template {Node} N
 * @param {N} node
 */
/*@__NO_SIDE_EFFECTS__*/
function get_next_sibling(node) {
	if (current_renderer)
		return /** @type {TemplateNode | null} */ (current_renderer.getNextSibling(node));
	return /** @type {TemplateNode | null} */ (next_sibling_getter.call(node));
}

/**
 * Don't mark this as side-effect-free, hydration needs to walk all nodes
 * @template {Node} N
 * @param {N} node
 * @param {boolean} is_text
 * @returns {TemplateNode | null}
 */
function child(node, is_text) {
	if (!hydrating) {
		return get_first_child(node);
	}

	var child = get_first_child(hydrate_node);

	// Child can be null if we have an element with a single child, like `<p>{text}</p>`, where `text` is empty
	if (child === null) {
		child = /** @type {TemplateNode} */ (append_child(hydrate_node, create_hydration_text()));
	} else if (is_text && node_type(child) !== (/* inlined export .TEXT_NODE */3)) {
		var text = create_hydration_text();
		insert_before(child, text);
		set_hydrate_node(text);
		return text;
	}

	if (is_text) {
		merge_text_nodes(/** @type {Text} */ (child));
	}

	set_hydrate_node(child);
	return child;
}

/**
 * Don't mark this as side-effect-free, hydration needs to walk all nodes
 * @param {TemplateNode} node
 * @param {boolean} [is_text]
 * @returns {TemplateNode | null}
 */
function first_child(node, is_text = false) {
	if (!hydrating) {
		var first = get_first_child(node);

		// TODO prevent user comments with the empty string when preserveComments is true
		if (is_comment(first) && get_node_value(first) === '') return get_next_sibling(first);

		return first;
	}

	if (is_text) {
		// if an {expression} is empty during SSR, there might be no
		// text node to hydrate — we must therefore create one
		if (node_type(hydrate_node) !== (/* inlined export .TEXT_NODE */3)) {
			var text = create_hydration_text();

			if (hydrate_node) insert_before(hydrate_node, text);
			set_hydrate_node(text);
			return text;
		}

		merge_text_nodes(/** @type {Text} */ (hydrate_node));
	}

	return hydrate_node;
}

/**
 * `child`, for the very common case of an element with exactly one child. Resetting the
 * hydration cursor is part of the same step, so the compiler doesn't have to emit a
 * separate `reset` call for every `<p>{text}</p>` in an app.
 * Don't mark this as side-effect-free, hydration needs to walk all nodes
 * @param {TemplateNode} node
 * @param {boolean} [is_text]
 * @returns {TemplateNode | null}
 */
function only_child(node, is_text = false) {
	if (!hydrating) {
		return get_first_child(node);
	}

	var first = child(node, is_text);
	hydration_reset(node);

	return first;
}

/**
 * Don't mark this as side-effect-free, hydration needs to walk all nodes
 * @param {TemplateNode} node
 * @param {number} count
 * @param {boolean} is_text
 * @returns {TemplateNode | null}
 */
function sibling(node, count = 1, is_text = false) {
	let next_sibling = hydrating ? hydrate_node : node;
	var last_sibling;

	while (count--) {
		last_sibling = next_sibling;
		next_sibling = /** @type {TemplateNode} */ (get_next_sibling(next_sibling));
	}

	if (!hydrating) {
		return next_sibling;
	}

	if (is_text) {
		// if a sibling {expression} is empty during SSR, there might be no
		// text node to hydrate — we must therefore create one
		if (node_type(next_sibling) !== (/* inlined export .TEXT_NODE */3)) {
			var text = create_hydration_text();
			// If the next sibling is `null` and we're handling text then it's because
			// the SSR content was empty for the text, so we need to generate a new text
			// node and insert it after the last sibling
			if (next_sibling === null) {
				if (last_sibling) insert_after(last_sibling, text);
			} else {
				insert_before(next_sibling, text);
			}
			set_hydrate_node(text);
			return text;
		}

		merge_text_nodes(/** @type {Text} */ (next_sibling));
	}

	set_hydrate_node(next_sibling);
	return next_sibling;
}

/**
 * @template {Node} N
 * @param {N} node
 * @returns {void}
 */
function clear_text_content(node) {
	if (current_renderer) {
		var child = current_renderer.getFirstChild(node);
		while (child !== null) {
			var next = current_renderer.getNextSibling(child);
			current_renderer.remove(child);
			child = next;
		}
		return;
	}
	node.textContent = '';
}

/**
 * Returns `true` if we're updating the current block, for example `condition` in
 * an `{#if condition}` block just changed. In this case, the branch should be
 * appended (or removed) at the same time as other updates within the
 * current `<svelte:boundary>`
 */
function should_defer_append() {
	if (!async_mode_flag && eager_block_writes === null) return false;

	var flags = /** @type {Effect} */ (runtime_active_effect).f;
	return (flags & (/* inlined export .REACTION_RAN */32768)) !== 0;
}

/**
 * Branching here is intentional and load-bearing for perf. `createElement(tag)`
 * hits a fast path in Blink that `createElementNS(NAMESPACE_HTML, tag)` doesn't,
 * and passing an explicit `undefined` as the trailing options arg measurably
 * slows both APIs. Funnelling every case through a single `createElementNS(ns,
 * tag, options)` call would be smaller but slower on the HTML path.
 *
 * @template {keyof HTMLElementTagNameMap | string} T
 * @param {T} tag
 * @param {string} [namespace]
 * @param {string} [is]
 * @returns {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element}
 */
function create_element(tag, namespace, is) {
	if (current_renderer) {
		return current_renderer.createElement(tag);
	}

	if (namespace == null || namespace === NAMESPACE_HTML) {
		return /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */ (
			is ? document.createElement(tag, { is }) : document.createElement(tag)
		);
	}

	return /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */ (
		is ? document.createElementNS(namespace, tag, { is }) : document.createElementNS(namespace, tag)
	);
}

function create_fragment() {
	if (current_renderer) return /** @type {DocumentFragment} */ (current_renderer.createFragment());
	return document.createDocumentFragment();
}

/**
 * @param {string} data
 * @returns
 */
function create_comment(data = '') {
	if (operations_current_renderer) return /** @type {Comment} */ (operations_current_renderer.createComment(data));
	return document.createComment(data);
}

/**
 * @param {Element} element
 * @param {string} key
 * @param {string} value
 * @returns
 */
function set_attribute(element, key, value = '') {
	if (current_renderer) {
		current_renderer.setAttribute(element, key, value);
		return;
	}
	if (key.startsWith('xlink:')) {
		element.setAttributeNS('http://www.w3.org/1999/xlink', key, value);
		return;
	}
	return element.setAttribute(key, value);
}

/**
 * Browsers split text nodes larger than 65536 bytes when parsing.
 * For hydration to succeed, we need to stitch them back together
 * @param {Text} text
 */
function merge_text_nodes(text) {
	// if we have a renderer we will not hydrate so we can skip this
	if (current_renderer) return;

	if (/** @type {string} */ (text.nodeValue).length < 65536) {
		return;
	}

	let next = text.nextSibling;

	while (next !== null && node_type(next) === (/* inlined export .TEXT_NODE */3)) {
		next.remove();

		/** @type {string} */ (text.nodeValue) += /** @type {string} */ (next.nodeValue);

		next = text.nextSibling;
	}
}

/**
 * @param {TemplateNode | null} node
 * @returns {node is Comment}
 */
function is_comment(node) {
	if (current_renderer) return !!node && node_type(node) === (/* inlined export .COMMENT_NODE */8);
	return node instanceof Comment;
}

/**
 * @param {Node | null | undefined} node
 */
function node_type(node) {
	if (node == null) return undefined;
	if (current_renderer) {
		const type = current_renderer.getNodeType(node);
		return CUSTOM_RENDERER_NODE_TYPE_MAP[type];
	}
	return node.nodeType;
}

/**
 * @param {Node} node
 * @returns {string}
 */
function node_name(node) {
	if (current_renderer) {
		// for custom renderers we don't need to return the node name since all the
		// checks that we do on specific node names are meant to be for the HTML
		return '';
	}
	return node.nodeName;
}

/**
 * @param {Node} node
 * @returns {TemplateNode | null}
 */
function get_last_child(node) {
	if (current_renderer)
		return /** @type {TemplateNode | null} */ (current_renderer.getLastChild(node));
	return /** @type {TemplateNode | null} */ (node.lastChild);
}

/**
 * @param {Node} node
 * @returns {TemplateNode | null}
 */
function get_parent_node(node) {
	if (current_renderer)
		return /** @type {TemplateNode | null} */ (current_renderer.getParent(node));
	return /** @type {TemplateNode | null} */ (node.parentNode);
}

/**
 * @param {Node} parent
 * @param {Node} child
 * @returns {Node}
 */
function append_child(parent, child) {
	if (current_renderer) {
		current_renderer.insert(parent, child, null);
		return child;
	}
	return parent.appendChild(child);
}

/**
 * Insert `new_node` before `ref_node` (equivalent to `ref_node.before(new_node)`)
 * @param {ChildNode} ref_node
 * @param {Node} new_node
 */
function insert_before(ref_node, new_node) {
	if (current_renderer) {
		var parent = current_renderer.getParent(ref_node);
		current_renderer.insert(parent, new_node, ref_node);
		return;
	}
	ref_node.before(new_node);
}

/**
 * Insert `new_node` after `ref_node` (equivalent to `ref_node.after(new_node)`)
 * @param {ChildNode} ref_node
 * @param {Node} new_node
 */
function insert_after(ref_node, new_node) {
	if (current_renderer) {
		var parent = current_renderer.getParent(ref_node);
		var next = current_renderer.getNextSibling(ref_node);
		current_renderer.insert(parent, new_node, next);
		return;
	}
	ref_node.after(new_node);
}

/**
 * @param {ChildNode} node
 */
function remove_node(node) {
	if (current_renderer) {
		current_renderer.remove(node);
		return;
	}
	node.remove();
}

/**
 * @param {Node} parent
 * @param {ChildNode} child
 * @returns {ChildNode}
 */
function remove_child(parent, child) {
	if (current_renderer) {
		current_renderer.remove(child);
		return child;
	}
	return /** @type {ChildNode} */ (parent.removeChild(child));
}

/**
 * @param {ChildNode} old_node
 * @param {Node} new_node
 */
function replace_with(old_node, new_node) {
	if (operations_current_renderer) {
		var parent = operations_current_renderer.getParent(old_node);
		operations_current_renderer.insert(parent, new_node, old_node);
		operations_current_renderer.remove(old_node);
		return;
	}
	old_node.replaceWith(new_node);
}

/**
 * @param {Node} node
 * @param {string} value
 */
function set_text_content(node, value) {
	if (operations_current_renderer) {
		// only used for DOM-only features (injected styles and `<script>` tags in `{@html ...}`)
		operations_e.custom_renderer_unsupported_operation('textContent');
	}
	node.textContent = value;
}

/**
 * @param {Node} node
 * @param {string} value
 */
function set_node_value(node, value) {
	if (current_renderer) {
		current_renderer.setText(node, value);
		return;
	}
	node.nodeValue = value;
}

/**
 * @param {Node} node
 * @returns {string | null}
 */
function get_node_value(node) {
	if (current_renderer) return current_renderer.getText(node);
	return node.nodeValue;
}

/**
 * Sets the `value` property on an element. For custom renderers, uses `setAttribute`.
 * @param {Element} element
 * @param {any} value
 */
function set_element_value(element, value) {
	if (current_renderer) {
		current_renderer.setAttribute(element, 'value', value ?? '');
		return;
	}
	// @ts-expect-error
	element.value = value ?? '';
}

/**
 * Sets the `checked` property on an element. For custom renderers, uses `setAttribute`.
 * @param {Element} element
 * @param {boolean} checked
 */
function set_element_checked(element, checked) {
	if (operations_current_renderer) {
		if (checked) {
			operations_current_renderer.setAttribute(element, 'checked', '');
		} else {
			operations_current_renderer.removeAttribute(element, 'checked');
		}
		return;
	}
	// @ts-expect-error
	element.checked = checked;
}

/**
 * Sets the `defaultValue` property on an element without affecting the current `value`.
 * For custom renderers, uses `setAttribute` on `defaultvalue`.
 * @param {Element} element
 * @param {string} value
 */
function set_element_default_value(element, value) {
	if (operations_current_renderer) {
		operations_current_renderer.setAttribute(element, 'defaultValue', value);
		return;
	}
	// @ts-expect-error
	const existing_value = element.value;
	// @ts-expect-error
	element.defaultValue = value;
	// @ts-expect-error
	element.value = existing_value;
}

/**
 * Sets the `defaultChecked` property on an element without affecting the current `checked` state.
 * For custom renderers, uses `setAttribute` on `defaultchecked`.
 * @param {Element} element
 * @param {boolean} checked
 */
function set_element_default_checked(element, checked) {
	if (operations_current_renderer) {
		if (checked) {
			operations_current_renderer.setAttribute(element, 'defaultChecked', '');
		} else {
			operations_current_renderer.removeAttribute(element, 'defaultChecked');
		}
		return;
	}
	// @ts-expect-error
	const existing_value = element.checked;
	// @ts-expect-error
	element.defaultChecked = checked;
	// @ts-expect-error
	element.checked = existing_value;
}

/**
 * @param {Element} element
 * @param {string} name
 * @returns {string | null}
 */
function get_attribute(element, name) {
	if (current_renderer) return current_renderer.getAttribute(element, name);
	return element.getAttribute(name);
}

/**
 * @param {Element} element
 * @param {string} name
 */
function remove_attribute(element, name) {
	if (current_renderer) {
		current_renderer.removeAttribute(element, name);
		return;
	}
	element.removeAttribute(name);
}

/**
 * @param {Element} element
 * @param {string} name
 * @returns {boolean}
 */
function has_attribute(element, name) {
	if (current_renderer) return current_renderer.hasAttribute(element, name);
	return element.hasAttribute(name);
}

/**
 * @param {Element} element
 * @param {string} value
 */
function set_inner_html(element, value) {
	if (current_renderer) {
		custom_renderer_unsupported_operation('innerHTML');
	}
	element.innerHTML = value;
}

/**
 * @param {Node} node
 * @param {boolean} deep
 * @returns {Node}
 */
function clone_node(node, deep) {
	if (current_renderer) {
		custom_renderer_unsupported_operation('cloneNode');
	}
	return node.cloneNode(deep);
}

/**
 * @param {Node} node
 * @param {boolean} deep
 * @returns {Node}
 */
function import_node(node, deep) {
	if (current_renderer) {
		custom_renderer_unsupported_operation('importNode');
	}
	return document.importNode(node, deep);
}

/**
 * @param {EventTarget} target
 * @param {string} type
 * @param {EventListenerOrEventListenerObject} handler
 * @param {boolean | AddEventListenerOptions} [options]
 */
function add_event_listener(target, type, handler, options) {
	if (current_renderer) {
		current_renderer.addEventListener(target, type, handler, options);
		return;
	}
	target.addEventListener(type, handler, options);
}

/**
 * @param {EventTarget} target
 * @param {string} type
 * @param {EventListenerOrEventListenerObject} handler
 * @param {boolean | EventListenerOptions} [options]
 */
function remove_event_listener(target, type, handler, options) {
	if (current_renderer) {
		current_renderer.removeEventListener(target, type, handler, options);
		return;
	}
	target.removeEventListener(type, handler, options);
}

/**
 * @param {EventTarget} target
 * @param {Event} event
 * @returns {boolean}
 */
function dispatch_event(target, event) {
	if (operations_current_renderer) {
		operations_e.custom_renderer_unsupported_operation('dispatchEvent');
	}
	return target.dispatchEvent(event);
}

/**
 * @param {HTMLElement} element
 * @param {string} property
 * @param {string} value
 * @param {string} [priority]
 */
function style_set_property(element, property, value, priority) {
	// custom renderers never get here: `set_style` and `css_props` set the whole attribute instead
	element.style.setProperty(property, value, priority);
}

/**
 * @param {HTMLElement} element
 * @param {string} property
 */
function style_remove_property(element, property) {
	// custom renderers never get here: `set_style` and `css_props` set the whole attribute instead
	element.style.removeProperty(property);
}

/**
 * @param {HTMLElement} element
 * @param {string} value
 */
function set_css_text(element, value) {
	if (current_renderer) {
		current_renderer.setAttribute(element, 'style', value);
		return;
	}
	element.style.cssText = value;
}

/**
 * @param {Element} element
 * @param {string} name
 * @param {boolean} force
 */
function class_list_toggle(element, name, force) {
	// custom renderers never get here: `set_class` sets the whole attribute instead
	element.classList.toggle(name, force);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/error-handling.js
/** @import { Effect } from '#client' */
/** @import { Boundary } from './dom/blocks/boundary.js' */







const adjustments = new WeakMap();

/**
 * @param {unknown} error
 */
function handle_error(error) {
	var effect = runtime_active_effect;

	// for unowned deriveds, don't throw until we read the value (the error becomes their value)
	if (effect === null) {
		return error;
	}

	if ((/* inlined export ["default"] */false) && error instanceof Error && !adjustments.has(error)) {
		adjustments.set(error, get_adjustments(error, effect));
	}

	// if the error occurred while creating this subtree, we let it
	// bubble up until it hits a boundary that can handle it, unless
	// it's an $effect in which case it doesn't run immediately
	if ((effect.f & (/* inlined export .REACTION_RAN */32768)) === 0 && (effect.f & (/* inlined export .EFFECT */4)) === 0) {
		if ((/* inlined export ["default"] */false) && !effect.parent && error instanceof Error) {
			apply_adjustments(error);
		}

		throw error;
	}

	// otherwise we bubble up the effect tree ourselves
	error_handling_invoke_error_boundary(error, effect);
}

/**
 * @param {unknown} error
 * @param {Effect | null} effect
 */
function error_handling_invoke_error_boundary(error, effect) {
	if (error === HYDRATION_ERROR) {
		throw error;
	}

	if (effect !== null && (effect.f & (/* inlined export .DESTROYED */16384)) !== 0) {
		return;
	}

	while (effect !== null) {
		// Skip boundaries that are destroyed/destroying and cannot meaningfully handle the error.
		if ((effect.f & (/* inlined export .BOUNDARY_EFFECT */128)) !== 0 && (effect.f & ((/* inlined export .DESTROYED */16384) | DESTROYING)) === 0) {
			if ((effect.f & (/* inlined export .REACTION_RAN */32768)) === 0) {
				// we are still creating the boundary effect
				throw error;
			}

			try {
				/** @type {Boundary} */ (effect.b).error(error);
				return;
			} catch (e) {
				error = e;
			}
		}

		effect = effect.parent;
	}

	if ((/* inlined export ["default"] */false) && error instanceof Error) {
		apply_adjustments(error);
	}

	throw error;
}

/**
 * Add useful information to the error message/stack in development
 * @param {Error} error
 * @param {Effect} effect
 */
function get_adjustments(error, effect) {
	const message_descriptor = get_descriptor(error, 'message');

	// if the message was already changed and it's not configurable we can't change it
	// or it will throw a different error swallowing the original error
	if (message_descriptor && !message_descriptor.configurable) return;

	var indent = is_firefox ? '  ' : '\t';
	var component_stack = `\n${indent}in ${effect.fn?.name || '<unknown>'}`;
	var context = effect.ctx;

	while (context !== null) {
		component_stack += `\n${indent}in ${context.function?.[FILENAME].split('/').pop()}`;
		context = context.p;
	}

	return {
		message: error.message + `\n${component_stack}\n`,
		stack: error.stack
			?.split('\n')
			.filter((line) => !line.includes('svelte/src/internal'))
			.join('\n')
	};
}

/**
 * @param {Error} error
 */
function apply_adjustments(error) {
	const adjusted = adjustments.get(error);

	if (adjusted) {
		define_property(error, 'message', {
			value: adjusted.message
		});

		define_property(error, 'stack', {
			value: adjusted.stack
		});
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/effects.js
/* unused harmony import specifier */ var effects_get;
/* unused harmony import specifier */ var effects_MANAGED_EFFECT;
/* unused harmony import specifier */ var effects_define_property;
/* unused harmony import specifier */ var effects_dev_current_component_function;
/* unused harmony import specifier */ var effects_dev_stack;
/* unused harmony import specifier */ var effects_flatten;
/** @import { ComponentContext, ComponentContextLegacy, Derived, Effect, TemplateNode, TransitionManager } from '#client' */
/** @import { Blocker } from './async.js' */














/**
 * @param {'$effect' | '$effect.pre' | '$inspect'} rune
 */
function validate_effect(rune) {
	if (runtime_active_effect === null) {
		if (runtime_active_reaction === null) {
			effect_orphan(rune);
		}

		effect_in_unowned_derived();
	}

	if (is_destroying_effect) {
		effect_in_teardown(rune);
	}
}

/**
 * @param {Effect} effect
 * @param {Effect} parent_effect
 */
function push_effect(effect, parent_effect) {
	var parent_last = parent_effect.last;
	if (parent_last === null) {
		parent_effect.last = parent_effect.first = effect;
	} else {
		parent_last.next = effect;
		effect.prev = parent_last;
		parent_effect.last = effect;
	}
}

/**
 * @param {number} type
 * @param {null | (() => void | (() => void))} fn
 * @returns {Effect}
 */
function create_effect(type, fn) {
	var parent = runtime_active_effect;

	if ((/* inlined export ["default"] */false)) {
		// Ensure the parent is never an inspect effect
		while (parent !== null && (parent.f & (/* inlined export .EAGER_EFFECT */131072)) !== 0) {
			parent = parent.parent;
		}
	}

	if (parent !== null && (parent.f & (/* inlined export .INERT */8192)) !== 0) {
		type |= (/* inlined export .INERT */8192);
	}

	/** @type {Effect} */
	var effect = {
		ctx: component_context,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: type | (/* inlined export .DIRTY */2048) | (/* inlined export .CONNECTED */512),
		first: null,
		fn,
		last: null,
		next: null,
		parent,
		b: parent && parent.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null,
		r: current_renderer
	};

	if ((/* inlined export ["default"] */false)) {
		effect.component_function = effects_dev_current_component_function;
	}

	/** @type {Effect | null} */
	var e = effect;

	if ((type & (/* inlined export .EFFECT */4)) !== 0) {
		if (collected_effects !== null) {
			// created during traversal — collect and run afterwards
			collected_effects.push(effect);
		} else {
			// schedule for later
			Batch.ensure().schedule(effect, (/* inlined export .DIRTY */2048));
		}
	} else if (fn !== null) {
		try {
			update_effect(effect);
		} catch (e) {
			destroy_effect(effect);
			throw e;
		}

		// if an effect doesn't need to be kept in the tree (because it
		// won't re-run, has no DOM, and has no teardown etc)
		// then we skip it and go to its child (if any)
		if (
			e.edges === null &&
			e.teardown === null &&
			e.nodes === null &&
			e.first === e.last && // either `null`, or a singular child
			(e.f & (/* inlined export .EFFECT_PRESERVED */524288)) === 0
		) {
			e = e.first;
			if ((type & (/* inlined export .BLOCK_EFFECT */16)) !== 0 && (type & (/* inlined export .EFFECT_TRANSPARENT */65536)) !== 0 && e !== null) {
				e.f |= (/* inlined export .EFFECT_TRANSPARENT */65536);
			}
		}
	}

	if (e !== null) {
		e.parent = parent;

		if (parent !== null) {
			push_effect(e, parent);
		}

		// if we're in a derived, add the effect there too
		if (
			runtime_active_reaction !== null &&
			(runtime_active_reaction.f & (/* inlined export .DERIVED */2)) !== 0 &&
			(type & (/* inlined export .ROOT_EFFECT */64)) === 0
		) {
			var derived = /** @type {Derived} */ (runtime_active_reaction);
			(derived.effects ??= []).push(e);
		}
	}

	return effect;
}

/**
 * Internal representation of `$effect.tracking()`
 * @returns {boolean}
 */
function effects_effect_tracking() {
	return runtime_active_reaction !== null && !untracking;
}

/**
 * @param {() => void} fn
 */
function effects_teardown(fn) {
	const effect = create_effect((/* inlined export .RENDER_EFFECT */8), null);
	set_signal_status(effect, (/* inlined export .CLEAN */1024));
	effect.teardown = fn;
	return effect;
}

/**
 * Internal representation of `$effect(...)`
 * @param {() => void | (() => void)} fn
 */
function user_effect(fn) {
	validate_effect('$effect');

	if ((/* inlined export ["default"] */false)) {
		effects_define_property(fn, 'name', {
			value: '$effect'
		});
	}

	// Non-nested `$effect(...)` in a component should be deferred
	// until the component is mounted
	var flags = /** @type {Effect} */ (runtime_active_effect).f;
	var defer =
		!runtime_active_reaction &&
		(flags & (/* inlined export .BRANCH_EFFECT */32)) !== 0 &&
		component_context !== null &&
		!component_context.i;

	if (defer) {
		// Top-level `$effect(...)` in an unmounted component — defer until mount
		var context = /** @type {ComponentContext} */ (component_context);
		(context.e ??= []).push(fn);
	} else {
		// Everything else — create immediately
		return create_user_effect(fn);
	}
}

/**
 * @param {() => void | (() => void)} fn
 */
function create_user_effect(fn) {
	return create_effect((/* inlined export .EFFECT */4) | USER_EFFECT, fn);
}

/**
 * Internal representation of `$effect.pre(...)`
 * @param {() => void | (() => void)} fn
 * @returns {Effect}
 */
function user_pre_effect(fn) {
	validate_effect('$effect.pre');
	if ((/* inlined export ["default"] */false)) {
		effects_define_property(fn, 'name', {
			value: '$effect.pre'
		});
	}
	return create_effect((/* inlined export .RENDER_EFFECT */8) | USER_EFFECT, fn);
}

/** @param {() => void | (() => void)} fn */
function effects_eager_effect(fn) {
	return create_effect((/* inlined export .EAGER_EFFECT */131072), fn);
}

/**
 * Internal representation of `$effect.root(...)`
 * @param {() => void | (() => void)} fn
 * @returns {() => void}
 */
function effect_root(fn) {
	Batch.ensure();
	const effect = create_effect((/* inlined export .ROOT_EFFECT */64) | (/* inlined export .EFFECT_PRESERVED */524288), fn);

	return () => {
		destroy_effect(effect);
	};
}

/**
 * An effect root whose children can transition out
 * @param {() => void} fn
 * @returns {(options?: { outro?: boolean }) => Promise<void>}
 */
function component_root(fn) {
	Batch.ensure();
	const effect = create_effect((/* inlined export .ROOT_EFFECT */64) | (/* inlined export .EFFECT_PRESERVED */524288), fn);

	return (options = {}) => {
		return new Promise((fulfil) => {
			if (options.outro) {
				pause_effect(effect, () => {
					destroy_effect(effect);
					fulfil(undefined);
				});
			} else {
				destroy_effect(effect);
				fulfil(undefined);
			}
		});
	};
}

/**
 * @param {() => void | (() => void)} fn
 * @returns {Effect}
 */
function effect(fn) {
	return create_effect((/* inlined export .EFFECT */4), fn);
}

/**
 * Internal representation of `$: ..`
 * @param {() => any} deps
 * @param {() => void | (() => void)} fn
 */
function legacy_pre_effect(deps, fn) {
	var context = /** @type {ComponentContextLegacy} */ (component_context);

	/** @type {{ effect: null | Effect, ran: boolean, deps: () => any }} */
	var token = { effect: null, ran: false, deps };

	context.l.$.push(token);

	token.effect = render_effect(() => {
		deps();

		// If this legacy pre effect has already run before the end of the reset, then
		// bail out to emulate the same behavior.
		if (token.ran) return;

		token.ran = true;

		var effect = /** @type {Effect} */ (runtime_active_effect);

		// here, we lie: by setting `active_effect` to be the parent branch, any writes
		// that happen inside `fn` will _not_ cause an unnecessary reschedule, because
		// the affected effects will be children of `active_effect`. this is safe
		// because these effects are known to run in the correct order
		try {
			set_active_effect(effect.parent);
			runtime_untrack(fn);
		} finally {
			set_active_effect(effect);
		}
	});
}

function legacy_pre_effect_reset() {
	var context = /** @type {ComponentContextLegacy} */ (component_context);

	render_effect(() => {
		// Run dirty `$:` statements
		for (var token of context.l.$) {
			token.deps();

			var effect = token.effect;

			// If the effect is CLEAN, then make it MAYBE_DIRTY. This ensures we traverse through
			// the effects dependencies and correctly ensure each dependency is up-to-date.
			if ((effect.f & (/* inlined export .CLEAN */1024)) !== 0 && effect.edges !== null) {
				set_signal_status(effect, (/* inlined export .MAYBE_DIRTY */4096));
			}

			if (is_dirty(effect)) {
				update_effect(effect);
			}

			token.ran = false;
		}
	});
}

/**
 * @param {() => void | (() => void)} fn
 * @returns {Effect}
 */
function effects_async_effect(fn) {
	return create_effect(ASYNC | (/* inlined export .EFFECT_PRESERVED */524288), fn);
}

/**
 * @param {() => void | (() => void)} fn
 * @returns {Effect}
 */
function render_effect(fn, flags = 0) {
	return create_effect((/* inlined export .RENDER_EFFECT */8) | flags, fn);
}

/**
 * @param {(...expressions: any) => void | (() => void)} fn
 * @param {Array<() => any>} sync
 * @param {Array<() => Promise<any>>} async
 * @param {Blocker[]} blockers
 */
function template_effect(fn, sync = [], async = [], blockers = []) {
	flatten(blockers, sync, async, (values) => {
		create_effect((/* inlined export .RENDER_EFFECT */8), () => {
			fn(...values.map(runtime_get));
		});
	});
}

/**
 * Like `template_effect`, but with an effect which is deferred until the batch commits
 * @param {(...expressions: any) => void | (() => void)} fn
 * @param {Array<() => any>} sync
 * @param {Array<() => Promise<any>>} async
 * @param {Blocker[]} blockers
 */
function deferred_template_effect(fn, sync = [], async = [], blockers = []) {
	effects_flatten(blockers, sync, async, (values) => {
		create_effect((/* inlined export .EFFECT */4), () => fn(...values.map(effects_get)));
	});
}

/**
 * @param {(() => void)} fn
 * @param {number} flags
 */
function block(fn, flags = 0) {
	var effect = create_effect((/* inlined export .BLOCK_EFFECT */16) | flags, fn);
	if ((/* inlined export ["default"] */false)) {
		effect.dev_stack = effects_dev_stack;
	}
	return effect;
}

/**
 * @param {(() => void)} fn
 * @param {number} flags
 */
function managed(fn, flags = 0) {
	var effect = create_effect(effects_MANAGED_EFFECT | flags, fn);
	if ((/* inlined export ["default"] */false)) {
		effect.dev_stack = effects_dev_stack;
	}
	return effect;
}

/**
 * @param {(() => void)} fn
 */
function branch(fn) {
	return create_effect((/* inlined export .BRANCH_EFFECT */32) | (/* inlined export .EFFECT_PRESERVED */524288), fn);
}

/**
 * @param {Effect} effect
 */
function execute_effect_teardown(effect) {
	var teardown = effect.teardown;
	if (teardown !== null) {
		const previously_destroying_effect = is_destroying_effect;
		const previous_teardown_version = teardown_version;
		const previous_teardown_context = teardown_context;
		const previous_reaction = runtime_active_reaction;
		set_is_destroying_effect(true);
		set_active_reaction(null);
		try {
			teardown.call(null);
		} catch (error) {
			// Route teardown errors through the boundary system so that a live
			// ancestor <svelte:boundary> can handle them. Boundaries that are
			// themselves mid-teardown are skipped by invoke_error_boundary.
			error_handling_invoke_error_boundary(error, effect.parent);
		} finally {
			set_is_destroying_effect(previously_destroying_effect, previous_teardown_version);
			set_teardown_context(previous_teardown_context);
			set_active_reaction(previous_reaction);
		}
	}
}

/**
 * @param {Effect} signal
 * @param {boolean} remove_dom
 * @returns {void}
 */
function destroy_effect_children(signal, remove_dom = false) {
	var effect = signal.first;
	signal.first = signal.last = null;

	while (effect !== null) {
		abort_all(effect);

		var next = effect.next;

		if ((effect.f & (/* inlined export .ROOT_EFFECT */64)) !== 0) {
			// this is now an independent root
			effect.parent = null;
		} else {
			destroy_effect(effect, remove_dom);
		}

		effect = next;
	}
}

/**
 * @param {Effect} signal
 * @returns {void}
 */
function destroy_block_effect_children(signal) {
	var effect = signal.first;

	while (effect !== null) {
		var next = effect.next;
		if ((effect.f & (/* inlined export .BRANCH_EFFECT */32)) === 0) {
			destroy_effect(effect);
		}
		effect = next;
	}
}

/**
 * @param {Effect} effect
 * @param {boolean} [remove_dom]
 * @returns {void}
 */
function destroy_effect(effect, remove_dom = true) {
	var removed = false;

	var previous_renderer = custom_renderers_flag ? push_renderer(effect.r) : null;

	try {
		if (
			(remove_dom || (effect.f & (/* inlined export .HEAD_EFFECT */262144)) !== 0) &&
			effect.nodes !== null &&
			effect.nodes.end !== null
		) {
			remove_effect_dom(effect.nodes.start, /** @type {TemplateNode} */ (effect.nodes.end));
			removed = true;
		}

		effect.f |= DESTROYING;
		destroy_effect_children(effect, remove_dom && !removed);
		remove_reactions(effect);

		var transitions = effect.nodes && effect.nodes.t;

		if (transitions !== null) {
			for (const transition of transitions) {
				transition.stop();
			}
		}

		execute_effect_teardown(effect);
	} finally {
		// nothing below interacts with the renderer
		if (custom_renderers_flag) pop_renderer(previous_renderer);
	}

	effect.f ^= DESTROYING;
	effect.f |= (/* inlined export .DESTROYED */16384);

	var parent = effect.parent;

	// If the parent doesn't have any children, then skip this work altogether
	if (parent !== null && parent.first !== null) {
		unlink_effect(effect);
	}

	if ((/* inlined export ["default"] */false)) {
		effect.component_function = null;
	}

	// `first` and `child` are nulled out in destroy_effect_children
	// we don't null out `parent` so that error propagation can work correctly
	effect.next =
		effect.prev =
		effect.teardown =
		effect.ctx =
		effect.deps =
		effect.dv =
		effect.edges =
		effect.fn =
		effect.nodes =
		effect.ac =
		effect.b =
		effect.r =
			null;
}

/**
 *
 * @param {TemplateNode | null} node
 * @param {TemplateNode} end
 */
function remove_effect_dom(node, end) {
	while (node !== null) {
		/** @type {TemplateNode | null} */
		var next = node === end ? null : get_next_sibling(node);

		remove_node(/** @type {ChildNode} */ (node));
		node = next;
	}
}

/**
 * Detach an effect from the effect tree, freeing up memory and
 * reducing the amount of work that happens on subsequent traversals
 * @param {Effect} effect
 */
function unlink_effect(effect) {
	var parent = effect.parent;
	var prev = effect.prev;
	var next = effect.next;

	if (prev !== null) prev.next = next;
	if (next !== null) next.prev = prev;

	if (parent !== null) {
		if (parent.first === effect) parent.first = next;
		if (parent.last === effect) parent.last = prev;
	}
}

/**
 * When a block effect is removed, we don't immediately destroy it or yank it
 * out of the DOM, because it might have transitions. Instead, we 'pause' it.
 * It stays around (in memory, and in the DOM) until outro transitions have
 * completed, and if the state change is reversed then we _resume_ it.
 * A paused effect does not update, and the DOM subtree becomes inert.
 * @param {Effect} effect
 * @param {() => void} [callback]
 * @param {boolean} [destroy]
 */
function pause_effect(effect, callback, destroy = true) {
	/** @type {TransitionManager[]} */
	var transitions = [];

	effect.f |= (/* inlined export .PAUSED */256);
	pause_children(effect, transitions, true);

	var fn = () => {
		if (destroy) destroy_effect(effect);
		if (callback) callback();
	};

	var remaining = transitions.length;

	if (remaining > 0) {
		var context = teardown_context;

		var check = () => {
			if (!--remaining) {
				var previous_context = teardown_context;

				try {
					if (context) {
						// Other outros can share this context, and state may have changed
						// since its derived values were cached.
						context.derived_cache.clear();
						set_teardown_context(context);
					}
					fn();
				} finally {
					if (context) set_teardown_context(previous_context);
				}
			}
		};

		for (var transition of transitions) {
			transition.out(check);
		}
	} else {
		fn();
	}
}

/**
 * @param {Effect} effect
 * @param {TransitionManager[]} transitions
 * @param {boolean} local
 */
function pause_children(effect, transitions, local) {
	if ((effect.f & (/* inlined export .INERT */8192)) !== 0) return;
	effect.f ^= (/* inlined export .INERT */8192);

	var t = effect.nodes && effect.nodes.t;

	if (t !== null) {
		for (const transition of t) {
			if (transition.is_global || local) {
				transitions.push(transition);
			}
		}
	}

	var child = effect.first;

	while (child !== null) {
		var sibling = child.next;

		// If this child is a root effect, then it will become an independent root when its parent
		// is destroyed, it should therefore not become inert nor partake in transitions.
		if ((child.f & (/* inlined export .ROOT_EFFECT */64)) === 0) {
			var transparent =
				(child.f & (/* inlined export .EFFECT_TRANSPARENT */65536)) !== 0 ||
				// If this is a branch effect without a block effect parent,
				// it means the parent block effect was pruned. In that case,
				// transparency information was transferred to the branch effect.
				((child.f & (/* inlined export .BRANCH_EFFECT */32)) !== 0 && (effect.f & (/* inlined export .BLOCK_EFFECT */16)) !== 0);
			// TODO we don't need to call pause_children recursively with a linked list in place
			// it's slightly more involved though as we have to account for `transparent` changing
			// through the tree.
			pause_children(child, transitions, transparent ? local : false);
		}

		child = sibling;
	}
}

/**
 * The opposite of `pause_effect`. We call this if (for example)
 * `x` becomes falsy then truthy: `{#if x}...{/if}`
 * @param {Effect} effect
 */
function resume_effect(effect) {
	effect.f &= ~(/* inlined export .PAUSED */256);
	resume_children(effect, true);
}

/**
 * @param {Effect} effect
 * @param {boolean} local
 */
function resume_children(effect, local) {
	// this subtree was paused for its own reasons (e.g. a block whose condition
	// is still false) — its controller will resume or destroy it
	if ((effect.f & (/* inlined export .PAUSED */256)) !== 0) return;

	if ((effect.f & (/* inlined export .INERT */8192)) === 0) return;
	effect.f ^= (/* inlined export .INERT */8192);

	// If a dependency of this effect may have changed while it was paused,
	// schedule the effect to update. we don't use `is_dirty`
	// here because we don't want to eagerly recompute a derived like
	// `{#if foo}{foo.bar()}{/if}` if `foo` is now `undefined`.
	if ((effect.f & (/* inlined export .CLEAN */1024)) === 0) {
		// Assumption: This happens during the commit phase of the batch, causing another flush, but it's safe
		Batch.ensure().schedule(effect, (/* inlined export .MAYBE_DIRTY */4096));
	}

	var child = effect.first;

	while (child !== null) {
		var sibling = child.next;
		var transparent = (child.f & (/* inlined export .EFFECT_TRANSPARENT */65536)) !== 0 || (child.f & (/* inlined export .BRANCH_EFFECT */32)) !== 0;
		// TODO we don't need to call resume_children recursively with a linked list in place
		// it's slightly more involved though as we have to account for `transparent` changing
		// through the tree.
		resume_children(child, transparent ? local : false);
		child = sibling;
	}

	var t = effect.nodes && effect.nodes.t;

	if (t !== null) {
		for (const transition of t) {
			if (transition.is_global || local) {
				transition.in();
			}
		}
	}
}

/**
 * @param {Effect} effect
 * @param {DocumentFragment} fragment
 */
function move_effect(effect, fragment) {
	if (!effect.nodes) return;

	var previous_renderer = custom_renderers_flag ? push_renderer(effect.r) : null;

	try {
		/** @type {TemplateNode | null} */
		var node = effect.nodes.start;
		var end = effect.nodes.end;

		while (node !== null) {
			/** @type {TemplateNode | null} */
			var next = node === end ? null : get_next_sibling(node);

			append_child(fragment, node);
			node = next;
		}
	} finally {
		if (custom_renderers_flag) pop_renderer(previous_renderer);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/legacy.js
/** @import { Value } from '#client' */



/**
 * @type {Set<Value> | null}
 * @deprecated
 */
let captured_signals = null;

/**
 * Capture an array of all the signals that are read when `fn` is called
 * @template T
 * @param {() => T} fn
 */
function capture_signals(fn) {
	var previous_captured_signals = captured_signals;

	try {
		captured_signals = new Set();

		runtime_untrack(fn);

		if (previous_captured_signals !== null) {
			for (var signal of captured_signals) {
				previous_captured_signals.add(signal);
			}
		}

		return captured_signals;
	} finally {
		captured_signals = previous_captured_signals;
	}
}

/**
 * Invokes a function and captures all signals that are read during the invocation,
 * then invalidates them.
 * @param {() => any} fn
 * @deprecated
 */
function invalidate_inner_signals(fn) {
	for (var signal of capture_signals(fn)) {
		internal_set(signal, signal.v);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/misc.js
/* unused harmony import specifier */ var misc_hydrating;
/* unused harmony import specifier */ var misc_get_first_child;
/* unused harmony import specifier */ var misc_clear_text_content;
/* unused harmony import specifier */ var misc_queue_micro_task;





/**
 * @param {HTMLElement} dom
 * @param {boolean} value
 * @returns {void}
 */
function autofocus(dom, value) {
	if (value) {
		const body = document.body;
		dom.autofocus = true;

		misc_queue_micro_task(() => {
			if (document.activeElement === body) {
				dom.focus();
			}
		});
	}
}

/**
 * The child of a textarea actually corresponds to the defaultValue property, so we need
 * to remove it upon hydration to avoid a bug when someone resets the form value.
 * @param {HTMLTextAreaElement} dom
 * @returns {void}
 */
function remove_textarea_child(dom) {
	if (misc_hydrating && misc_get_first_child(dom) !== null) {
		misc_clear_text_content(dom);
	}
}

let listening_to_form_reset = false;

function add_form_reset_listener() {
	if (!listening_to_form_reset) {
		listening_to_form_reset = true;
		add_event_listener(
			document,
			'reset',
			(evt) => {
				// Needs to happen one tick later or else the dom properties of the form
				// elements have not updated to their reset values yet
				Promise.resolve().then(() => {
					if (!evt.defaultPrevented) {
						for (const e of /**@type {HTMLFormElement} */ (evt.target).elements) {
							/** @type {any} */ (e)[FORM_RESET_HANDLER]?.();
						}
					}
				});
			},
			// In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
			{ capture: true }
		);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
/* unused harmony import specifier */ var shared_teardown;





/**
 * Fires the handler once immediately (unless corresponding arg is set to `false`),
 * then listens to the given events until the render effect context is destroyed
 * @param {EventTarget} target
 * @param {Array<string>} events
 * @param {(event?: Event) => void} handler
 * @param {any} call_handler_immediately
 */
function listen(target, events, handler, call_handler_immediately = true) {
	if (call_handler_immediately) {
		handler();
	}

	for (var name of events) {
		target.addEventListener(name, handler);
	}

	shared_teardown(() => {
		for (var name of events) {
			target.removeEventListener(name, handler);
		}
	});
}

/**
 * @template T
 * @param {() => T} fn
 */
function without_reactive_context(fn) {
	var previous_reaction = runtime_active_reaction;
	var previous_effect = runtime_active_effect;
	set_active_reaction(null);
	set_active_effect(null);
	try {
		return fn();
	} finally {
		set_active_reaction(previous_reaction);
		set_active_effect(previous_effect);
	}
}

/**
 * Listen to the given event, and then instantiate a global form reset listener if not already done,
 * to notify all bindings when the form is reset
 * @param {HTMLElement} element
 * @param {string} event
 * @param {(is_reset?: true) => void} handler
 * @param {(is_reset?: true) => void} [on_reset]
 */
function listen_to_event_and_reset_event(element, event, handler, on_reset = handler) {
	element.addEventListener(event, () => without_reactive_context(handler));
	const prev = /** @type {any} */ (element)[FORM_RESET_HANDLER];
	if (prev) {
		// special case for checkbox that can have multiple binds (group & checked)
		/** @type {any} */ (element)[FORM_RESET_HANDLER] = () => {
			prev();
			on_reset(true);
		};
	} else {
		/** @type {any} */ (element)[FORM_RESET_HANDLER] = () => on_reset(true);
	}

	add_form_reset_listener();
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/runtime.js
/* unused harmony import specifier */ var runtime_REACTION_IS_UPDATING;
/* unused harmony import specifier */ var runtime_HAS_ABORT_CONTROLLER;
/* unused harmony import specifier */ var runtime_reactivity_loss_tracker;
/* unused harmony import specifier */ var runtime_recent_async_deriveds;
/* unused harmony import specifier */ var runtime_tracing_mode_flag;
/* unused harmony import specifier */ var runtime_tracing_expressions;
/* unused harmony import specifier */ var runtime_get_error;
/* unused harmony import specifier */ var runtime_dev_current_component_function;
/* unused harmony import specifier */ var runtime_set_dev_current_component_function;
/* unused harmony import specifier */ var runtime_dev_stack;
/* unused harmony import specifier */ var runtime_set_dev_stack;
/* unused harmony import specifier */ var runtime_Batch;
/* unused harmony import specifier */ var runtime_view_batch;
/* unused harmony import specifier */ var runtime_e;
/* unused harmony import specifier */ var runtime_w;
/** @import { BatchRecord, BatchValue, Derived, DerivedRecord, Effect, Reaction, Source, Value } from '#client' */




















let is_destroying_effect = false;

/** The write version when the running teardown started — later writes happened in it, and aren't reverted */
let teardown_version = 0;

/**
 * @param {boolean} value
 * @param {number} [version]
 */
function set_is_destroying_effect(value, version = write_version) {
	is_destroying_effect = value;
	teardown_version = version;
}

/**
 * The result of the latest run of a derived in a teardown, which only the teardown sees: `update_dependencies` sets
 * it — that's where the run's dependencies, which determine its version, are known — instead of storing the run, and
 * `teardown_view` takes it right after `execute_derived`
 * @type {BatchValue}
 */
let teardown_run = { v: undefined, wv: 0, e: false, assigned: false };

/** @type {null | Reaction} */
let runtime_active_reaction = null;

let untracking = false;

/** @param {null | Reaction} reaction */
function set_active_reaction(reaction) {
	runtime_active_reaction = reaction;
}

/** @type {null | Effect} */
let runtime_active_effect = null;

/** @param {null | Effect} effect */
function set_active_effect(effect) {
	runtime_active_effect = effect;
}

/**
 * When sources are created within a reaction, reading and writing
 * them within that reaction should not cause a re-run
 * @type {null | Set<Value>}
 */
let current_sources = null;

/** @param {Value} value */
function runtime_push_reaction_value(value) {
	if (
		runtime_active_reaction !== null &&
		((!async_mode_flag && (runtime_active_reaction.f & REACTION_IS_UPDATING) !== 0) ||
			(runtime_active_reaction.f & (/* inlined export .DERIVED */2)) !== 0)
	) {
		(current_sources ??= new Set()).add(value);
	}
}

/**
 * The dependencies of the reaction that is currently being executed. In many cases,
 * the dependencies are unchanged between runs, and so this will be `null` unless
 * and until a new dependency is accessed — we track this via `skipped_deps`
 * @type {null | Value[]}
 */
let runtime_new_deps = null;

let runtime_skipped_deps = 0;

/**
 * Tracks writes that the effect it's executed in doesn't listen to yet,
 * so that the dependency can be added to the effect later on if it then reads it
 * @type {null | Value[]}
 */
let untracked_writes = null;

/** @param {null | Value[]} value */
function set_untracked_writes(value) {
	untracked_writes = value;
}

/**
 * @type {number} Used by sources and deriveds for handling updates: every new value — whether it is
 * the real-world (i.e. latest) one, or only exists within a batch — gets a new version. Versions
 * identify values, they are only ever compared for equality (except for `$inspect.trace`).
 * Version starts from 1 so that unowned deriveds differentiate between a created effect and a run one for tracing
 **/
let write_version = 1;

/** @type {number} Used to version each read of a source of derived to avoid duplicating dependencies inside a reaction */
let read_version = 0;

let update_version = read_version;

/** @param {number} value */
function set_update_version(value) {
	update_version = value;
}

function increment_write_version() {
	return ++write_version;
}

/**
 * The version `signal` has in the active view of the world, bringing deriveds up to date
 * @param {Value} signal
 */
function runtime_version_of(signal) {
	if (batch_values === null) {
		update_derived(signal);
		return signal.wv;
	}

	if ((signal.f & (/* inlined export .DERIVED */2)) !== 0) {
		return get_view(/** @type {Derived} */ (signal)).wv;
	}

	return (batch_values.get(signal) ?? signal).wv;
}

/**
 * Whether the values with the given versions are (still) what `deps` hold in the active view of the world.
 * Dependencies are checked in order and deriveds are brought up to date along the way, so that we
 * don't evaluate a derived that the reaction would no longer read (e.g. `a ? b : c` where `a` changed)
 * @param {Value[] | null} deps
 * @param {number[]} dv
 */
function is_current(deps, dv) {
	if (deps !== null) {
		for (var i = 0; i < dv.length; i++) {
			if (runtime_version_of(deps[i]) !== dv[i]) return false;
		}
	}

	return true;
}

/**
 * Whether none of `deps` has been written since the version `wv` in the active view of the world, which is
 * how a value assigned to a derived (whose version is `wv`) holds: until one of the values read by the run
 * that applies in the view (see `get_view`) is written after it. Comparing versions with those the
 * dependencies had at the time of the assignment, like `is_current` does, wouldn't work: a view might undo
 * a write the assignment saw, and a committed fork might apply one it didn't see — but both writes happened
 * before the assignment, so they don't make it outdated.
 *
 * This (and its counterpart in `teardown_view`) is where versions are compared by order across views. That only works for versions of writes
 * (including assignments), which are allocated when the write happens. A derived's version is allocated when it is
 * evaluated, which can be after the assignment even if everything it read was written before it (e.g. because it is
 * evaluated lazily, or again in another view). So a derived only counts as changed if, in addition, one of the
 * values its run in the view read was written after the assignment
 * @param {Value[] | null} deps
 * @param {number} wv
 * @param {Set<Derived | DerivedRecord | BatchValue> | null} [unchanged] runs that this walk found unchanged,
 * to avoid walking a derived that is reachable by more than one path (e.g. a diamond) once per path. Only valid
 * within one top-level call: `wv` and the view are fixed, and the walk itself doesn't write anything
 */
function changed_since(deps, wv, unchanged = null) {
	if (deps !== null) {
		for (var i = 0; i < deps.length; i++) {
			var dep = deps[i];

			if ((dep.f & (/* inlined export .DERIVED */2)) === 0) {
				if (runtime_version_of(dep) > wv) return true;
				continue;
			}

			// the run of the derived that applies in the view, brought up to date — or a value assigned to it
			/** @type {Derived | DerivedRecord | BatchValue} */
			var run = /** @type {Derived} */ (dep);

			if (batch_values === null) {
				update_derived(/** @type {Derived} */ (dep));
			} else {
				run = get_view(/** @type {Derived} */ (dep));
			}

			// (an equal value keeps its version, so a derived whose value didn't change since doesn't count either)
			if (run.wv > wv) {
				var assigned = run === dep ? (dep.f & ASSIGNED) !== 0 : !('dv' in run);

				if (assigned) return true;

				// this run was already found to have no writes after `wv` below it
				if (unchanged === null) {
					unchanged = new Set();
				} else if (unchanged.has(run)) {
					continue;
				}

				if (changed_since(/** @type {DerivedRecord} */ (run).deps, wv, unchanged)) {
					return true;
				}

				unchanged.add(run);
			}
		}
	}

	return false;
}

/**
 * For block/async effects returns the record of the {@link view_batch} (if any), else reaction itself.
 * @param {Reaction} reaction
 * @returns {Reaction | BatchRecord}
 */
function runtime_run_of(reaction) {
	return (
		((reaction.f & ((/* inlined export .BLOCK_EFFECT */16) | ASYNC)) !== 0 && batch_view_batch?.get_record(reaction)) || reaction
	);
}

/**
 * Determines whether a derived or effect is dirty.
 * If it is MAYBE_DIRTY (or an assigned derived) and isn't, will set the status to CLEAN.
 * Deriveds are only checked like this in the real world — within the view of a batch,
 * see {@link get_view}. Effects are checked against the run that applies (see `run_of`).
 * @param {Reaction} reaction
 * @returns {boolean}
 */
function is_dirty(reaction) {
	var flags = reaction.f;

	if ((flags & ((/* inlined export .DIRTY */2048) | (/* inlined export .MAYBE_DIRTY */4096))) === 0) {
		return false;
	}

	if ((flags & ASSIGNED) !== 0) {
		// A value assigned to a derived holds until one of its dependencies is written after it, which its flags
		// can't tell: writes that don't change the real world (e.g. those of a fork) mark the derived, too
		if (changed_since(reaction.deps, reaction.wv)) return true;
	} else if ((flags & (/* inlined export .DIRTY */2048)) !== 0) {
		return true;
	} else {
		var run = runtime_run_of(reaction);
		var deps = run.deps;
		var dv = run.dv;

		if (dv === null) return true;

		if (batch_values === null) {
			for (var i = 0, length = dv.length; i < length; i++) {
				var dependency = /** @type {Value[]} */ (deps)[i];

				update_derived(dependency);

				if (dependency.wv !== dv[i]) return true;
			}
		} else if (!is_current(deps, dv)) {
			return true;
		}
	}

	if ((flags & (/* inlined export .CONNECTED */512)) !== 0) {
		set_signal_status(reaction, (/* inlined export .CLEAN */1024));
	}

	return false;
}

/**
 * @param {Value} signal
 * @param {Effect} effect
 * @param {boolean} [root]
 */
function schedule_possible_effect_self_invalidation(signal, effect, root = true) {
	var reactions = signal.reactions;
	if (reactions === null) return;

	if (!async_mode_flag && current_sources !== null && current_sources.has(signal)) {
		return;
	}

	for (var i = 0; i < reactions.length; i++) {
		var reaction = reactions[i];

		if ((reaction.f & (/* inlined export .DERIVED */2)) !== 0) {
			schedule_possible_effect_self_invalidation(/** @type {Derived} */ (reaction), effect, false);
		} else if (effect === reaction) {
			/** @type {Batch} */ (batch_current_batch).schedule(
				/** @type {Effect} */ (reaction),
				root ? (/* inlined export .DIRTY */2048) : (/* inlined export .MAYBE_DIRTY */4096)
			);
		}
	}
}

/**
 * The controller of the signal of the run in progress, if it asked for one (see `get_abort_signal`). Once the run is
 * done, it's stored with the run: on the reaction for its global run, or on the record a batch holds of it
 * @type {AbortController | null}
 */
let abort_controller = null;

/**
 * The signal of the run of `reaction` that is in progress. Its controller is stored with the run once it's done
 * (see `set_global_signal` and `update_record`) — `reaction.ac` is the previous global run's until then
 * @param {Reaction} reaction
 */
function get_abort_signal(reaction) {
	if ((reaction.f & runtime_REACTION_IS_UPDATING) === 0) {
		// for now, disallow calling `getAbortSignal()` after an `await`. we could
		// potentially relax this restriction in future, but it adds complexity
		runtime_e.get_abort_signal_after_await();
	}

	reaction.f |= runtime_HAS_ABORT_CONTROLLER;

	return (abort_controller ??= new AbortController()).signal;
}

/** @param {AbortController | null | undefined} controller */
function abort_signal(controller) {
	if (controller) without_reactive_context(() => controller.abort(STALE_REACTION));
}

/**
 * Abort the signal of a record of `reaction` that a batch replaces or drops — unless another batch holds the
 * record, too (see `keep_global_run`), in which case it aborts once the last one lets go of it
 * @param {Reaction} reaction
 * @param {BatchRecord | undefined} record
 * @param {boolean} [rerun] whether `reaction` is about to run again (see `abort_replaced`). The active batch
 * and the batches that the new run supersedes still hold the record then, but don't count
 */
function abort_record(reaction, record, rerun = false) {
	if (!record?.ac) return;

	for (var b = first_batch; b !== null; b = b.next) {
		if (
			b.records?.get(reaction) === record &&
			!(rerun && (b === batch_view_batch || supersedes(batch_current_batch, b)))
		) {
			return;
		}
	}

	abort_signal(record.ac);
	record.ac = null;
}

/**
 * Before `reaction` runs again, abort the signals of the runs it replaces: its run in the active batch (which the
 * new run replaces either way, see `update_record`), its global run if the new run is going to replace that one,
 * and the runs of earlier batches that a run in a real batch supersedes (see `supersedes`). (Forks stay
 * independent until they're committed or discarded.) Whether a derived's run in a view replaces the global run
 * is only known once it's done (see `set_global_signal`) — unless the global run is outdated in the real world
 * anyway
 * @param {Reaction} reaction
 * @param {number} flags
 */
function abort_replaced(reaction, flags) {
	var batch = batch_current_batch;
	var is_derived = (flags & (/* inlined export .DERIVED */2)) !== 0;

	// a teardown's run of a derived doesn't replace anything (see `teardown_view`)
	if (is_derived && is_destroying_effect) return;

	var real = batch === null || !batch.is_fork;

	abort_record(reaction, batch_view_batch?.records?.get(reaction), true);

	if (is_derived ? batch_values === null || (real && is_outdated(reaction)) : real) {
		// (the controller stays referenced until the new run is stored, see `keep_global_run`)
		abort_signal(reaction.ac);
	}

	for (var b = first_batch; b !== null; b = b.next) {
		if (supersedes(batch, b)) abort_record(reaction, b.records?.get(reaction), true);
	}
}

/**
 * The run that just ended is the global state of `reaction`: its signal replaces the global run's, which aborts —
 * unless other batches took that run over, along with its signal (see `keep_global_run`)
 * @param {Reaction} reaction
 */
function set_global_signal(reaction) {
	abort_signal(reaction.ac);
	reaction.ac = abort_controller;
}

/**
 * Whether a run is invalid or a dependency's real-world version has changed.
 * This does not evaluate derived dependencies, which may themselves be outdated.
 * @param {Reaction | BatchRecord} run
 */
function is_outdated({ deps, dv }) {
	return dv === null || dv.some((version, i) => /** @type {Value[]} */ (deps)[i].wv !== version);
}

/**
 * Whether a run in `batch` supersedes the runs of batch `other`, so that their signals abort (see `abort_replaced`):
 * a run in a real batch supersedes those of earlier batches whose writes it saw — because it ran in the real world,
 * or in a view that folds them, or undoes none of their writes (e.g. because they committed, see `Batch#activate`).
 * The runs of other earlier batches read their writes, which this run didn't see, so they still apply in their
 * views. Forks stay independent until they're committed or discarded
 * @param {Batch | null} batch
 * @param {Batch} other
 */
function supersedes(batch, other) {
	return (
		batch !== null &&
		!batch.is_fork &&
		!other.is_fork &&
		other.id < batch.id &&
		(batch_values === null || other.previous.size === 0 || batch.folded.includes(other))
	);
}

/**
 * Abort all signals of `reaction` (see `getAbortSignal`), e.g. because it's destroyed.
 * Returns whether a run had requested a signal, even if it was already aborted
 * @param {Reaction} reaction
 */
function abort_all(reaction) {
	if ((reaction.f & HAS_ABORT_CONTROLLER) === 0) return false;
	reaction.f ^= HAS_ABORT_CONTROLLER;

	abort_signal(reaction.ac);
	reaction.ac = null;

	for (var b = first_batch; b !== null; b = b.next) {
		var record = b.records?.get(reaction);

		if (record?.ac) {
			abort_signal(record.ac);
			record.ac = null;
		}
	}

	return true;
}

/**
 * Whether or not we should unconditionally record a reaction run within a batch, as opposed
 * to updating the signal directly. True for async effects, and previously-initialized
 * block effects (as long as they run during traversal, rather than on commit)
 * @param {number} flags
 */
function is_recorded_effect(flags) {
	if (
		(flags & ASYNC) === 0 &&
		(flags & ((/* inlined export .BLOCK_EFFECT */16) | (/* inlined export .REACTION_RAN */32768))) !== ((/* inlined export .BLOCK_EFFECT */16) | (/* inlined export .REACTION_RAN */32768))
	) {
		return false;
	}

	return batch_view_batch !== null && batch_view_batch === batch_current_batch;
}

/** @param {Reaction} reaction */
function update_reaction(reaction) {
	const batch = batch_current_batch;
	var previous_deps = runtime_new_deps;
	var previous_skipped_deps = runtime_skipped_deps;
	var previous_untracked_writes = untracked_writes;
	var previous_reaction = runtime_active_reaction;
	var previous_sources = current_sources;
	var previous_component_context = component_context;
	var previous_untracking = untracking;
	var previous_update_version = update_version;

	var flags = reaction.f;

	runtime_new_deps = /** @type {null | Value[]} */ (null);
	runtime_skipped_deps = 0;
	untracked_writes = null;
	runtime_active_reaction = (flags & ((/* inlined export .BRANCH_EFFECT */32) | (/* inlined export .ROOT_EFFECT */64))) === 0 ? reaction : null;

	current_sources = null;
	set_component_context(reaction.ctx);
	untracking = false;
	update_version = ++read_version;

	var previous_abort_controller = abort_controller;
	abort_controller = null;

	if ((flags & HAS_ABORT_CONTROLLER) !== 0) {
		abort_replaced(reaction, flags);
	}

	try {
		reaction.f |= REACTION_IS_UPDATING;
		var fn = /** @type {Function} */ (reaction.fn);
		var result = fn();
		reaction.f |= (/* inlined export .REACTION_RAN */32768);
		update_dependencies(reaction, flags, result, false);

		// If we're inside an effect and we have untracked writes, then we need to
		// ensure that if any of those untracked writes result in re-invalidation
		// of the current effect, then that happens accordingly
		if (
			is_runes() &&
			untracked_writes !== null &&
			!untracking &&
			// bail out if the effect didn't read anything
			(runtime_new_deps !== null || runtime_skipped_deps > 0) &&
			(reaction.f & ((/* inlined export .DERIVED */2) | (/* inlined export .MAYBE_DIRTY */4096) | (/* inlined export .DIRTY */2048))) === 0
		) {
			for (var i = 0; i < /** @type {Source[]} */ (untracked_writes).length; i++) {
				schedule_possible_effect_self_invalidation(
					untracked_writes[i],
					/** @type {Effect} */ (reaction)
				);
			}
		}

		// If we are returning to an previous reaction then
		// we need to increment the read version to ensure that
		// any dependencies in this reaction aren't marked with
		// the same version
		if (previous_reaction !== null && previous_reaction !== reaction) {
			read_version++;

			// update the `rv` of the previous reaction's deps — both existing and new —
			// so that they are not added again
			if (previous_reaction.deps !== null) {
				for (let i = 0; i < previous_skipped_deps; i += 1) {
					previous_reaction.deps[i].rv = read_version;
				}
			}

			if (previous_deps !== null) {
				for (const dep of previous_deps) {
					dep.rv = read_version;
				}
			}

			if (untracked_writes !== null) {
				if (previous_untracked_writes === null) {
					previous_untracked_writes = untracked_writes;
				} else {
					previous_untracked_writes.push(.../** @type {Source[]} */ (untracked_writes));
				}
			}
		}

		return result;
	} catch (error) {
		var value = error;

		try {
			value = handle_error(error);
		} finally {
			// Still commit the deps read before the throw, otherwise deriveds connected by this run keep no reader
			// and the reaction never re-runs when they change. For a derived, the error is the value of the run
			// (`get` throws it) — unless an error boundary took care of it
			update_dependencies(reaction, flags, value, value === error);
		}

		return value;
	} finally {
		var signal = /** @type {AbortController | null} */ (abort_controller)?.signal;

		if (batch !== null && signal !== undefined) {
			// The reaction that requested the signal identifies the merge target, even if
			// another reaction awaits its result (e.g. `let promise = $derived(load(...))`).
			signal.addEventListener('abort', () => {
				if (batch_current_batch !== null) {
					const target = merge_target(batch);

					if (target !== batch_current_batch && target.linked && !target.is_fork) {
						batch_current_batch.merge_requests.add(target);
					}
				}
			});
		}

		reaction.f ^= REACTION_IS_UPDATING;
		runtime_new_deps = previous_deps;
		runtime_skipped_deps = previous_skipped_deps;
		untracked_writes = previous_untracked_writes;
		runtime_active_reaction = previous_reaction;
		current_sources = previous_sources;
		set_component_context(previous_component_context);
		untracking = previous_untracking;
		update_version = previous_update_version;
		abort_controller = previous_abort_controller;
	}
}

/**
 * Store the result of the current run of `reaction` where it belongs — the versions of the
 * values it read and, for a derived, its value — and update the edges of the graph.
 *
 * A run belongs to the real world — and becomes the reaction's global state — unless
 * - it is a derived that read values which aren't the latest ones (it is then stored in the batch
 *   whose view of the world it ran in, see {@link get_view})
 * - it is an effect run that belongs to a batch (see {@link update_record})
 * - it is a derived evaluated in a teardown, in which case only the teardown sees it (see `teardown_view`)
 *
 * The edges of the graph (`reaction.edges` and the `reactions` of its dependencies) are a
 * superset of the dependencies of every live record, so that changes to any of them reach
 * the reaction. They are only pruned when a global run happens and no batch holds a record.
 * @param {Reaction} reaction
 * @param {number} flags the flags of the reaction before the run
 * @param {any} value the value of the run (only relevant for deriveds)
 * @param {boolean} error whether the value is an error
 */
function update_dependencies(reaction, flags, value, error) {
	var deps = reaction.deps;
	var length = runtime_skipped_deps + (runtime_new_deps === null ? 0 : runtime_new_deps.length);
	var dv = reaction.dv;

	// an effect can be destroyed while it runs, e.g. by an error boundary
	if ((reaction.f & (/* inlined export .DESTROYED */16384)) !== 0) {
		abort_signal(abort_controller);
		return;
	}

	// ...and so can the last reaction of a derived, which aborts the derived's signals, see `remove_reaction`.
	// `abort_all` removed the flag that the run in progress set, so its signal is still to be aborted
	if (abort_controller !== null && (reaction.f & HAS_ABORT_CONTROLLER) === 0) {
		abort_signal(abort_controller);
		abort_controller = null;
	}

	if ((flags & (/* inlined export .DERIVED */2)) !== 0 && is_destroying_effect) {
		// The run belongs to the teardown's view of the world (see `teardown_view`).
		// Its value can't be more recent than what it read
		var wv = 0;

		for (var j = 0; j < length; j++) {
			var dep =
				j < runtime_skipped_deps
					? /** @type {Value[]} */ (deps)[j]
					: /** @type {Value[]} */ (runtime_new_deps)[j - runtime_skipped_deps];

			wv = Math.max(wv, teardown_version_of(dep));
		}

		// TODO: the run's signal (if any) is never aborted — should we abort when the teardown's view of the
		// world is done with the run?
		teardown_run = { v: value, wv, e: error, assigned: (flags & ASSIGNED) !== 0 };
		return;
	}

	// A run of a derived in the real world is its new global state. Other batches may still see the current one
	// (in a view, whether a derived's run is a global one is decided by `update_record`)
	if (
		(flags & (/* inlined export .DERIVED */2)) !== 0 &&
		batch_values === null &&
		first_batch !== null &&
		first_batch.next !== null
	) {
		keep_global_run(/** @type {Derived} */ (reaction), flags);
	}

	// Fast path: the reaction read the same values as before, in the real world, and has no other edges
	if (
		runtime_new_deps === null &&
		batch_values === null &&
		dv !== null &&
		length === deps?.length &&
		reaction.edges === deps &&
		(flags & ((/* inlined export .BLOCK_EFFECT */16) | ASYNC)) === 0
	) {
		// The run saw what its dependencies hold now — a write during the run after it read
		// the value marks it dirty (see `Batch#schedule`), so it doesn't take effect here
		for (var i = 0; i < length; i++) dv[i] = deps[i].wv;
		if (dv.length !== length) dv.length = length;

		if ((flags & (/* inlined export .DERIVED */2)) !== 0) set_derived_value(/** @type {Derived} */ (reaction), value, error);
		if (reaction.ac || abort_controller) set_global_signal(reaction);

		return;
	}

	update_record(reaction, flags, length, value, error);
}

/**
 * Make `value` the (real-world) value of `derived` — it keeps its version if it is the same value
 * @param {Derived} derived
 * @param {any} value
 * @param {boolean} error
 */
function set_derived_value(derived, value, error) {
	// a run replaces a value that was assigned to the derived
	var flags = derived.f & ~ASSIGNED;

	if (error || (flags & ERROR_VALUE) !== 0 || !derived.equals(value)) {
		derived.v = value;
		derived.wv = increment_write_version();
		flags = error ? flags | ERROR_VALUE : flags & ~ERROR_VALUE;
	}

	derived.f = flags;
	update_derived_status(derived);
}

/**
 * The general case of `update_dependencies`, which
 * 1. decides where the run belongs: to the batch whose view of the world is active (as a record, see
 *    `Batch#records`), or to the real world (as the reaction's global state)
 * 2. records the versions of the values the run read (`dv`)
 * 3. updates the edges of the graph
 * 4. stores the run where it belongs
 * @param {Reaction} reaction
 * @param {number} flags the flags of the reaction before the run
 * @param {number} length the number of values the run read
 * @param {any} value the value of the run (only relevant for deriveds)
 * @param {boolean} error whether the value is an error
 */
function update_record(reaction, flags, length, value, error) {
	// Block and async effects that run while a batch is processed produce a result for that batch (the
	// branch it selected, the value an async expression resolved to for it), which it keeps until it
	// commits. The first run of a block effect is the exception — it creates (and commits) its initial
	// branch. (Whether a derived's run belongs to a batch depends on what it read, see below)
	var should_record = is_recorded_effect(flags);

	// A derived that has another version in the view than in the real world — because the view undoes an
	// assignment to it, or it was assigned in a fork — never runs for the real world (see `get_view`)
	if (batch_values !== null && (flags & (/* inlined export .DERIVED */2)) !== 0) {
		var written = batch_values.get(/** @type {Derived} */ (reaction));

		if (written !== undefined && written.wv !== /** @type {Derived} */ (reaction).wv) {
			should_record = true;
		}
	}

	var deps = reaction.deps;
	var read = deps;
	if (runtime_new_deps !== null || runtime_skipped_deps !== deps?.length) {
		read =
			runtime_skipped_deps === 0
				? runtime_new_deps
				: /** @type {Value[]} */ (deps).slice(0, runtime_skipped_deps).concat(runtime_new_deps ?? []);
	}

	// A global run in the real world updates the versions in place. Anything else needs a new array:
	// a record must not share it with the global state, and a derived's run can turn out to belong
	// to the batch halfway through the loop
	var dv = !should_record && batch_values === null && reaction.dv !== null ? reaction.dv : [];

	for (var i = 0; i < length; i++) {
		var dep = /** @type {Value[]} */ (read)[i];
		dv[i] = seen_version(dep);

		// Within a batch's view, a derived's run belongs to the batch unless everything it read is the latest
		// value: the version it saw is the real-world one, and — for a derived — that one is up to date
		if (
			batch_values !== null &&
			(flags & (/* inlined export .DERIVED */2)) !== 0 &&
			(dv[i] !== dep.wv || (dep.f & ((/* inlined export .DERIVED */2) | (/* inlined export .CLEAN */1024))) === (/* inlined export .DERIVED */2))
		) {
			should_record = true;
		}
	}

	if (dv.length !== length) dv.length = length;

	if (!should_record && batch_values !== null && (flags & (/* inlined export .DERIVED */2)) !== 0) {
		keep_global_run(/** @type {Derived} */ (reaction), flags);
	}

	// The edges — `reaction.edges`, and `reaction` in the `reactions` of each of them — must cover what every
	// live run of the reaction read (its global run, and the records batches hold of it), so that a change to
	// any of those values reaches it. So unless this is a global run and no batch holds a record, edges are
	// only added (and pruned by a later global run). Their order is independent of the run's reads
	var keep = should_record || has_batch_record(reaction);
	var tracking = effects_effect_tracking() && (reaction.f & (/* inlined export .CONNECTED */512)) !== 0;
	var edges = reaction.edges;

	if (keep && edges !== null) {
		if (runtime_new_deps !== null) {
			// the edges may be a run's `deps` as well, see `update_dependencies`
			reaction.edges = edges = edges.slice();
			for (dep of runtime_new_deps) {
				if (!includes.call(edges, dep)) {
					edges.push(dep);
					if (tracking) (dep.reactions ??= []).push(reaction);
				}
			}
		}
	} else {
		if (edges === deps) {
			// The edges are exactly what the previous global run read (if anything), so — as on `main` —
			// the values this run read again, in the same order, stay connected, and the rest is replaced
			if (edges !== null) {
				for (i = runtime_skipped_deps; i < edges.length; i++) remove_reaction(reaction, edges[i]);
			}

			if (tracking && runtime_new_deps !== null) {
				for (dep of runtime_new_deps) (dep.reactions ??= []).push(reaction);
			}
		} else {
			// The edges can include some that were retained for runs no batch holds anymore
			var added = new Set(read);
			for (dep of /** @type {Value[]} */ (edges)) {
				if (!added.delete(dep)) remove_reaction(reaction, dep);
			}

			if (tracking) {
				for (dep of added) (dep.reactions ??= []).push(reaction);
			}
		}

		reaction.edges = read;
	}

	if (should_record) {
		var batch = /** @type {Batch} */ (batch_view_batch);

		(batch.records ??= new Map()).set(
			reaction,
			(flags & (/* inlined export .DERIVED */2)) !== 0
				? {
						deps: read,
						dv,
						v: value,
						e: error,
						wv: derived_version(/** @type {Derived} */ (reaction), batch, value, error),
						ac: abort_controller
					}
				: { deps: read, dv, ac: abort_controller }
		);
	} else {
		reaction.deps = read;
		reaction.dv = dv;
		if (reaction.ac || abort_controller) set_global_signal(reaction);

		if ((flags & (/* inlined export .DERIVED */2)) !== 0) {
			set_derived_value(/** @type {Derived} */ (reaction), value, error);

			// A record of the derived in the active batch is outdated now. (Effects never have one at this point:
			// their runs only become global outside of processing, on their first run, or once the batch commits,
			// whose records are promoted by then)
			batch_view_batch?.records?.delete(reaction);
		}
	}
}

/**
 * A run of `derived` that becomes its global state replaces the current one, which other batches may still see:
 * their views differ from the real world, and can undo the writes that made it outdated. It is kept as a record in
 * each of them that doesn't have one, so that they don't evaluate the derived again — which would give an equal value
 * a new version, and re-run what saw the current one (restarting async work, for example). That's also the case if
 * the new value is equal, and so keeps its version: the derived itself would still run again, with whatever side
 * effects it has (like asking for a new abort signal). (Like any record, it is only used where it `is_current`)
 *
 * If the derived uses an abort signal, the kept run's may have been aborted when the derived ran again. Only the batches
 * that the new run supersedes (see `supersedes`) keep it regardless — it stays aborted for them until something it read
 * changes in their view. The others (forks, later batches) evaluate the derived again.
 *
 * A fork's run supersedes nothing, though, so the run it replaces isn't aborted: a batch may still be waiting for it.
 * Every other batch keeps it then, and the record takes over its signal, which aborts once no batch holds the record
 * anymore (see `abort_record`)
 * @param {Derived} derived
 * @param {number} flags the flags of the derived before the run
 */
function keep_global_run(derived, flags) {
	var dv = derived.dv;

	if (
		// no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
		dv === null ||
		dv.length === 0 ||
		// an assigned value isn't a run, see `get_view`
		(flags & ASSIGNED) !== 0
	) {
		return;
	}

	/** @type {DerivedRecord | undefined} */
	var record;

	var ac = derived.ac;

	// whether the run's signal stays live, because a fork's view ran the derived (it's only aborted before the
	// derived runs again if the run was in the real world, see `abort_replaced`)
	var live = ac !== null && batch_current_batch !== null && batch_current_batch.is_fork && !ac.signal.aborted;

	for (var batch = first_batch; batch !== null; batch = batch.next) {
		if (
			batch !== batch_view_batch &&
			!batch.records?.has(derived) &&
			// otherwise, the run's signal was aborted when the derived ran again, or is about to be (see `set_global_signal`)
			(ac === null || live || supersedes(batch_current_batch, batch))
		) {
			// All batches that retain this run share one record. (Its versions are copied: the
			// derived's next global run in the real world updates its own in place)
			record ??= {
				deps: derived.deps,
				dv: dv.slice(),
				v: derived.v,
				wv: derived.wv,
				e: (flags & ERROR_VALUE) !== 0
			};
			(batch.records ??= new Map()).set(derived, record);
		}
	}

	if (live && record !== undefined) {
		// the signal belongs to the batches that kept the run now. (If none did, `set_global_signal` aborts it)
		record.ac = ac;
		derived.ac = null;
	}
}

/**
 * The version of `signal` that the current run saw. Recording it never evaluates anything: a derived that
 * isn't in the view's cache (anymore) was invalidated by a write during the run, or can't be cached —
 * the run then doesn't count as having seen its current version, just like in the real world, where
 * a derived that changes during the run gets a new version only once it is evaluated again
 * @param {Value} signal
 */
function seen_version(signal) {
	if (batch_values === null) return signal.wv;

	if ((signal.f & (/* inlined export .DERIVED */2)) !== 0) {
		var cache = /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */ (view_cache);
		return cache.get(/** @type {Derived} */ (signal))?.wv ?? -1;
	}

	return (batch_values.get(signal) ?? signal).wv;
}

/**
 * Reuse the version of an equal value in the batch's previous run, then the global value,
 * or allocate a new one. Errors always get a new version
 * @param {Derived} derived
 * @param {Batch} batch
 * @param {any} value
 * @param {boolean} error
 */
function derived_version(derived, batch, value, error) {
	if (!error) {
		var previous = /** @type {DerivedRecord | undefined} */ (batch.get_record(derived));
		if (previous !== undefined && !previous.e && derived.equals.call(previous, value)) {
			return previous.wv;
		}

		if ((derived.f & ERROR_VALUE) === 0 && derived.equals(value)) return derived.wv;
	}

	return increment_write_version();
}

/**
 * Make the record a batch holds of `reaction` its global state, e.g. because the batch
 * committed, which makes its results the real-world ones (for a derived, that includes its value)
 * @param {Reaction} reaction
 * @param {BatchRecord} record
 */
function promote_record(reaction, record) {
	reaction.deps = record.deps;
	// The global run updates its versions in place. An effect's record is dropped when it is promoted, but
	// other batches can still hold a derived's (see `keep_global_run`), so that one keeps its own
	reaction.dv = (reaction.f & (/* inlined export .DERIVED */2)) !== 0 ? record.dv.slice() : record.dv;

	if ((reaction.f & (/* inlined export .DERIVED */2)) !== 0) {
		var derived = /** @type {Derived} */ (reaction);

		derived.v = record.v;
		derived.wv = /** @type {number} */ (record.wv);
		derived.f = (record.e ? derived.f | ERROR_VALUE : derived.f & ~ERROR_VALUE) & ~ASSIGNED;
		update_derived_status(derived);
	}

	// the run's signal replaces the global run's (so that dropping the record doesn't abort it, see `Batch#release_records`)
	abort_signal(reaction.ac);
	reaction.ac = record.ac ?? null;
	record.ac = null;
}

/** @param {Reaction} reaction */
function has_batch_record(reaction) {
	for (var batch = first_batch; batch !== null; batch = batch.next) {
		if (batch.records?.has(reaction)) return true;
	}

	return false;
}

/**
 * Remove the edges of an effect that only runs no batch holds anymore needed (because the batch committed and
 * its record was promoted, or because it was dropped), once no batch holds a record of it, so that its edges are
 * what its global run read again. `update_record` only prunes edges in a global run that happens while no batch
 * holds a record, which block and async effects hardly ever have: they run in batches.
 * (Not for deriveds: their edges also notify the reactions that read the value of a record that was dropped. They
 * are pruned by their next global run)
 * @param {Reaction} effect
 */
function prune_edges(effect) {
	var edges = effect.edges;
	var deps = effect.deps;

	if (edges === deps || has_batch_record(effect)) return;

	// (the edges are a superset of `deps`, so nothing needs to be connected)
	for (var dep of /** @type {Value[]} */ (edges)) {
		if (deps === null || !includes.call(deps, dep)) remove_reaction(effect, dep);
	}

	effect.edges = deps;
}

/**
 * Connect a reaction outside its normal dependency update, without duplicating subscriptions
 * @param {Value} signal
 * @param {Reaction} reaction
 */
function add_reaction(signal, reaction) {
	var reactions = (signal.reactions ??= []);
	if (!includes.call(reactions, reaction)) reactions.push(reaction);
}

/**
 * @template V
 * @param {Reaction} signal
 * @param {Value<V>} dependency
 * @returns {void}
 */
function remove_reaction(signal, dependency) {
	let reactions = dependency.reactions;
	if (reactions !== null) {
		var index = index_of.call(reactions, signal);
		if (index !== -1) {
			var new_length = reactions.length - 1;
			if (new_length === 0) {
				reactions = dependency.reactions = null;
			} else {
				// Swap with last element and then remove.
				reactions[index] = reactions[new_length];
				reactions.pop();
			}
		}
	}

	// If the derived has no reactions, then we can disconnect it from the graph,
	// allowing it to either reconnect in the future, or be GC'd by the VM.
	if (
		reactions === null &&
		(dependency.f & (/* inlined export .DERIVED */2)) !== 0 &&
		// Destroying a child effect while updating a parent effect can cause a dependency to appear
		// to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
		// allows us to skip the expensive work of disconnecting and immediately reconnecting it
		(runtime_new_deps === null || !includes.call(runtime_new_deps, dependency))
	) {
		var derived = /** @type {Derived} */ (dependency);

		if ((derived.f & (/* inlined export .CONNECTED */512)) !== 0) {
			derived.f ^= (/* inlined export .CONNECTED */512);

			// `mark` no longer reaches the derived, so nothing would remove its view from the cache when it becomes stale
			view_cache?.delete(derived);
		}

		// In a fork it's possible that a derived is executed and gets reactions, then commits, but is
		// never re-executed. This is possible when the derived is only executed once in the context
		// of a new branch which happens before fork.commit() runs. In this case, the derived still has
		// UNINITIALIZED as its value, and then when it's losing its reactions we need to ensure it stays
		// DIRTY so it is reexecuted once someone wants its value again.
		if (derived.v !== UNINITIALIZED) {
			update_derived_status(derived);
		}

		// Call abort controller, noone's listening to this derived anymore: no live run of any reaction, in any batch,
		// read it (the edges cover them all, see `Reaction#edges`). That includes the runs of it that batches hold
		if (abort_all(derived)) {
			// ensure it reruns right away next time instead of potentially returning a rejected promise as its value —
			// in the real world, and in every batch's view (which would otherwise reuse its record of the derived)
			set_signal_status(derived, (/* inlined export .DIRTY */2048));
			derived.dv = null;
			for (var b = first_batch; b !== null; b = b.next) b.records?.delete(derived);
			view_cache?.delete(derived);
		}

		// freeze any effects inside this derived
		freeze_derived_effects(derived);

		// Disconnect any reactions owned by this reaction
		remove_reactions(derived);
	}
}

/**
 * @param {Reaction} signal
 * @returns {void}
 */
function remove_reactions(signal) {
	var dependencies = signal.edges;
	if (dependencies === null) return;

	for (var i = 0; i < dependencies.length; i++) {
		remove_reaction(signal, dependencies[i]);
	}
}

/**
 * @param {Effect} effect
 * @returns {void}
 */
function update_effect(effect) {
	var flags = effect.f;

	if ((flags & (/* inlined export .DESTROYED */16384)) !== 0) {
		return;
	}

	set_signal_status(effect, (/* inlined export .CLEAN */1024));

	var previous_effect = runtime_active_effect;

	runtime_active_effect = effect;

	var previous_renderer = custom_renderers_flag ? push_renderer(effect.r) : null;

	if ((/* inlined export ["default"] */false)) {
		var previous_component_fn = runtime_dev_current_component_function;
		runtime_set_dev_current_component_function(effect.component_function);
		var previous_stack = /** @type {any} */ (runtime_dev_stack);
		// only block effects have a dev stack, keep the current one otherwise
		runtime_set_dev_stack(effect.dev_stack ?? runtime_dev_stack);
	}

	try {
		if ((flags & ((/* inlined export .BLOCK_EFFECT */16) | MANAGED_EFFECT)) !== 0) {
			destroy_block_effect_children(effect);
		} else {
			destroy_effect_children(effect);
		}

		execute_effect_teardown(effect);
		var teardown = update_reaction(effect);
		effect.teardown = typeof teardown === 'function' ? teardown : null;

		// Whether an effect is dirty is determined by the exact versions of its dependencies (see
		// `update_dependencies`) — this only marks when it last ran, which `$inspect.trace` uses
		effect.wv = write_version;

		// In DEV, increment versions of any sources that were written to during the effect,
		// so that they are correctly marked as dirty when the effect re-runs
		if ((/* inlined export ["default"] */false) && tracing_mode_flag && (effect.f & (/* inlined export .DIRTY */2048)) !== 0 && effect.edges !== null) {
			for (var dep of effect.edges) {
				if (dep.set_during_effect) {
					dep.wv = increment_write_version();
					dep.set_during_effect = false;
				}
			}
		}
	} finally {
		runtime_active_effect = previous_effect;

		if (custom_renderers_flag) pop_renderer(previous_renderer);

		if ((/* inlined export ["default"] */false)) {
			runtime_set_dev_current_component_function(previous_component_fn);
			runtime_set_dev_stack(previous_stack);
		}
	}
}

/**
 * Returns a promise that resolves once any pending state changes have been applied.
 * @returns {Promise<void>}
 */
async function tick() {
	if (async_mode_flag) {
		return new Promise((f) => {
			// Race them against each other - in almost all cases requestAnimationFrame will fire first,
			// but e.g. in case the window is not focused or a view transition happens, requestAnimationFrame
			// will be delayed and setTimeout helps us resolve fast enough in that case
			requestAnimationFrame(() => f());
			setTimeout(() => f());
		});
	}

	await Promise.resolve();

	// By calling flushSync we guarantee that any pending state changes are applied after one tick.
	// TODO look into whether we can make flushing subsequent updates synchronously in the future.
	flushSync();
}

/**
 * Returns a promise that resolves once any state changes, and asynchronous work resulting from them,
 * have resolved and the DOM has been updated
 * @returns {Promise<void>}
 * @since 5.36
 */
function settled() {
	return runtime_Batch.ensure().settled();
}

/**
 * @template V
 * @param {Value<V>} signal
 * @returns {V}
 */
function runtime_get(signal) {
	var flags = signal.f;
	var is_derived = (flags & (/* inlined export .DERIVED */2)) !== 0;

	captured_signals?.add(signal);

	/** The reaction that reads `signal` after an `await`, if any */
	var late_reader = null;

	// Register the dependency on the current reaction signal.
	if (runtime_active_reaction !== null && !untracking) {
		// if we're in a derived that is being read inside an _async_ derived,
		// it's possible that the effect was already destroyed. In this case,
		// we don't add the dependency, because that would create a memory leak
		var destroyed = runtime_active_effect !== null && (runtime_active_effect.f & (/* inlined export .DESTROYED */16384)) !== 0;

		if (!destroyed && (current_sources === null || !current_sources.has(signal))) {
			var deps = runtime_active_reaction.deps;

			if ((runtime_active_reaction.f & REACTION_IS_UPDATING) !== 0) {
				// we're in the effect init/update cycle
				if (signal.rv < read_version) {
					signal.rv = read_version;

					// If the signal is accessing the same dependencies in the same
					// order as it did last time, increment `skipped_deps`
					// rather than updating `new_deps`, which creates GC cost
					if (runtime_new_deps === null && deps !== null && deps[runtime_skipped_deps] === signal) {
						runtime_skipped_deps++;
					} else if (runtime_new_deps === null) {
						runtime_new_deps = [signal];
					} else {
						runtime_new_deps.push(signal);
					}
				}
			} else {
				late_reader = runtime_active_reaction;

				// Late reads add an edge immediately, even if evaluating the value throws.
				var edges = runtime_active_reaction.edges;
				if (edges === null || !includes.call(edges, signal)) {
					runtime_active_reaction.edges = edges === null ? [signal] : [...edges, signal];
				}

				add_reaction(signal, runtime_active_reaction);
			}
		}
	}

	if ((/* inlined export ["default"] */false)) {
		if (
			!untracking &&
			// By checking that no batch is active we filter out false positives.
			// reactivity_loss_tracker is only reset after a microtask, so if a flush happens
			// before that, we get warnings for things we shouldn't warn on.
			runtime_view_batch === null &&
			runtime_reactivity_loss_tracker &&
			!runtime_reactivity_loss_tracker.warned &&
			(runtime_reactivity_loss_tracker.effect.f & runtime_REACTION_IS_UPDATING) === 0 &&
			!runtime_reactivity_loss_tracker.effect_deps.has(signal)
		) {
			runtime_reactivity_loss_tracker.warned = true;

			runtime_w.await_reactivity_loss(/** @type {string} */ (signal.label));

			var trace = runtime_get_error('traced at');
			// eslint-disable-next-line no-console
			if (trace) console.warn(trace);
		}

		runtime_recent_async_deriveds.delete(signal);

		if (
			runtime_tracing_mode_flag &&
			!untracking &&
			runtime_tracing_expressions !== null &&
			runtime_active_reaction !== null &&
			runtime_tracing_expressions.reaction === runtime_active_reaction
		) {
			// Used when mapping state between special blocks like `each`
			if (signal.trace) {
				signal.trace();
			} else {
				trace = runtime_get_error('traced at');

				if (trace) {
					var entry = runtime_tracing_expressions.entries.get(signal);

					if (entry === undefined) {
						entry = { traces: [] };
						runtime_tracing_expressions.entries.set(signal, entry);
					}

					var last = entry.traces[entry.traces.length - 1];

					// traces can be duplicated, e.g. by `snapshot` invoking both
					// both `getOwnPropertyDescriptor` and `get` traps at once
					if (trace.stack !== last?.stack) {
						entry.traces.push(trace);
					}
				}
			}
		}
	}

	if (is_destroying_effect) {
		// teardowns have their own view of the world; nothing read here is recorded
		var held = teardown_view(signal);

		if (held !== undefined) {
			if (held.e) throw held.v;
			return held.v;
		}
	}

	/**
	 * The value (and version) as the active view of the world sees it, if it differs from the real
	 * world — for a derived, this is the derived itself if its global state applies (see `get_view`)
	 * @type {{ v: any, wv: number, e?: boolean } | undefined}
	 */
	var view;

	if (is_derived) {
		var derived = /** @type {Derived} */ (signal);

		// connect disconnected deriveds when reading them inside a connected reaction
		var should_connect =
			(derived.f & (/* inlined export .CONNECTED */512)) === 0 &&
			!untracking &&
			runtime_active_reaction !== null &&
			(runtime_active_reaction.f & (/* inlined export .CONNECTED */512)) !== 0;

		var is_new = (derived.f & (/* inlined export .REACTION_RAN */32768)) === 0;

		if (should_connect) {
			// set the flag before the derived is (re)evaluated, so that
			// it is added as a reaction to its dependencies
			derived.f |= (/* inlined export .CONNECTED */512);
		}

		if (batch_values !== null) {
			view = get_view(derived);
		} else {
			update_derived(derived);
		}

		if (should_connect && !is_new) {
			unfreeze_derived_effects(derived);
			reconnect(derived);
		}
	} else if (batch_values !== null) {
		view = batch_values.get(signal);
	}

	if (late_reader !== null) {
		record_late_read(late_reader, signal, view === undefined ? signal.wv : view.wv);
	}

	if (view !== undefined && view !== signal) {
		if (view.e) throw view.v;
		return view.v;
	}

	if ((signal.f & ERROR_VALUE) !== 0) {
		throw signal.v;
	}

	return signal.v;
}

/**
 * Record that `reaction` read `signal` (with the given version) after an `await`, i.e. after
 * its run — as part of the record of that run
 * @param {Reaction} reaction
 * @param {Value} signal
 * @param {number} version
 */
function record_late_read(reaction, signal, version) {
	var run = runtime_run_of(reaction);
	var deps = run.deps;

	if (run.dv !== null && (deps === null || !includes.call(deps, signal))) {
		run.deps = deps === null ? [signal] : [...deps, signal];
		run.dv.push(version);
	}
}

/**
 * (Re)connect a disconnected derived, so that it is notified
 * of changes in `mark_reactions`
 * @param {Derived} derived
 */
function reconnect(derived) {
	derived.f |= (/* inlined export .CONNECTED */512);

	if (derived.edges === null) return;

	for (const dep of derived.edges) {
		add_reaction(dep, derived);

		if ((dep.f & (/* inlined export .DERIVED */2)) !== 0 && (dep.f & (/* inlined export .CONNECTED */512)) === 0) {
			unfreeze_derived_effects(/** @type {Derived} */ (dep));
			reconnect(/** @type {Derived} */ (dep));
		}
	}
}

/**
 * The value of `signal` in the view of the world of the running teardown, if it differs from the active one:
 * teardowns revert the writes that caused them, apart from their own (see `TeardownContext`). Deriveds always
 * get one, since their runs in a teardown only belong to it, and it is cached until the view changes:
 * - a value written to the derived, while none of its dependencies is written after it (like in `get_view`)
 * - its global run, if its dependencies still have the versions that run read
 * - otherwise a new run (see `update_dependencies`), which keeps the version of the value it replaces if equal
 * @param {Value} signal
 * @returns {BatchValue | undefined}
 */
function teardown_view(signal) {
	var written =
		signal.wv > teardown_version ? undefined : teardown_context?.reverted_values.get(signal);

	if ((signal.f & (/* inlined export .DERIVED */2)) === 0) return written;

	var derived = /** @type {Derived} */ (signal);
	var cache = (teardown_context ?? push_teardown_context()).derived_cache;
	var record = cache.get(derived);

	if (record !== undefined) return record;

	// A value written to the derived — reverted, or the active view's — holds if it was assigned, like in `get_view`:
	// the value from before an assignment may have been computed, with values that the teardown reverts
	var held = written ?? batch_values?.get(derived);
	var assigned = held === undefined ? (derived.f & ASSIGNED) !== 0 : held.assigned;
	// (the versions its global run read, if that can apply)
	var dv = held === undefined && !assigned ? derived.dv : null;
	var deps = derived.deps ?? [];
	var holds = assigned || dv !== null;
	var length = dv?.length ?? deps.length;

	held ??= {
		v: derived.v,
		wv: derived.wv,
		e: (derived.f & ERROR_VALUE) !== 0,
		assigned: (derived.f & ASSIGNED) !== 0
	};

	for (var i = 0; holds && i < length; i++) {
		var version = teardown_version_of(deps[i]);
		holds = dv === null ? version <= held.wv : version === dv[i];
	}

	if (holds) {
		record = held;
	} else {
		execute_derived(derived);
		record = teardown_run;

		if (held.wv < record.wv && !held.e && !record.e && derived.equals.call(held, record.v)) {
			record.wv = held.wv;
		}
	}

	cache.set(derived, record);
	return record;
}

/**
 * The version of `signal` in the view of the world of the running teardown
 * @param {Value} signal
 */
function teardown_version_of(signal) {
	return (teardown_view(signal) ?? batch_values?.get(signal) ?? signal).wv;
}

/**
 * Like `get`, but checks for `undefined`. Used for `var` declarations because they can be accessed before being declared
 * @template V
 * @param {Value<V> | undefined} signal
 * @returns {V | undefined}
 */
function safe_get(signal) {
	return signal && runtime_get(signal);
}

/**
 * When used inside a [`$derived`](https://svelte.dev/docs/svelte/$derived) or [`$effect`](https://svelte.dev/docs/svelte/$effect),
 * any state read inside `fn` will not be treated as a dependency.
 *
 * ```ts
 * $effect(() => {
 *   // this will run when `data` changes, but not when `time` changes
 *   save(data, {
 *     timestamp: untrack(() => time)
 *   });
 * });
 * ```
 * @template T
 * @param {() => T} fn
 * @returns {T}
 */
function runtime_untrack(fn) {
	var previous_untracking = untracking;
	try {
		untracking = true;
		return fn();
	} finally {
		untracking = previous_untracking;
	}
}

/**
 * Possibly traverse an object and read all its properties so that they're all reactive in case this is `$state`.
 * Does only check first level of an object for performance reasons (heuristic should be good for 99% of all cases).
 * @param {any} value
 * @returns {void}
 */
function deep_read_state(value) {
	if (typeof value !== 'object' || !value || value instanceof EventTarget) {
		return;
	}

	if (STATE_SYMBOL in value) {
		deep_read(value);
	} else if (!Array.isArray(value)) {
		for (let key in value) {
			const prop = value[key];
			if (typeof prop === 'object' && prop && STATE_SYMBOL in prop) {
				deep_read(prop);
			}
		}
	}
}

/**
 * Deeply traverse an object and read all its properties
 * so that they're all reactive in case this is `$state`
 * @param {any} value
 * @param {Set<any>} visited
 * @returns {void}
 */
function deep_read(value, visited = new Set()) {
	if (
		typeof value === 'object' &&
		value !== null &&
		// We don't want to traverse DOM elements
		!(value instanceof EventTarget) &&
		!visited.has(value)
	) {
		visited.add(value);
		// When working with a possible SvelteDate, this
		// will ensure we capture changes to it.
		if (value instanceof Date) {
			value.getTime();
		}
		for (let key in value) {
			try {
				deep_read(value[key], visited);
			} catch (e) {
				// continue
			}
		}
		const proto = get_prototype_of(value);
		if (
			proto !== Object.prototype &&
			proto !== Array.prototype &&
			proto !== Map.prototype &&
			proto !== Set.prototype &&
			proto !== Date.prototype
		) {
			const descriptors = get_descriptors(proto);
			for (let key in descriptors) {
				const get = descriptors[key].get;
				if (get) {
					try {
						get.call(value);
					} catch (e) {
						// continue
					}
				}
			}
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/attachments/index.js
/* unused harmony import specifier */ var attachments_noop;
/* unused harmony import specifier */ var attachments_render_effect;
/* unused harmony import specifier */ var attachments_ATTACHMENT_KEY;
/* unused harmony import specifier */ var attachments_untrack;
/* unused harmony import specifier */ var attachments_teardown;
/** @import { Action, ActionReturn } from '../action/public' */
/** @import { Attachment } from './public' */





/**
 * Creates an object key that will be recognised as an attachment when the object is spread onto an element,
 * as a programmatic alternative to using `{@attach ...}`. This can be useful for library authors, though
 * is generally not needed when building an app.
 *
 * ```svelte
 * <script>
 * 	import { createAttachmentKey } from 'svelte/attachments';
 *
 * 	const props = {
 * 		class: 'cool',
 * 		onclick: () => alert('clicked'),
 * 		[createAttachmentKey()]: (node) => {
 * 			node.textContent = 'attached!';
 * 		}
 * 	};
 * </script>
 *
 * <button {...props}>click me</button>
 * ```
 * @since 5.29
 */
function createAttachmentKey() {
	return Symbol(attachments_ATTACHMENT_KEY);
}

/**
 * Converts an [action](https://svelte.dev/docs/svelte/use) into an [attachment](https://svelte.dev/docs/svelte/@attach) keeping the same behavior.
 * It's useful if you want to start using attachments on components but you have actions provided by a library.
 *
 * Note that the second argument, if provided, must be a function that _returns_ the argument to the
 * action function, not the argument itself.
 *
 * ```svelte
 * <!-- with an action -->
 * <div use:foo={bar}>...</div>
 *
 * <!-- with an attachment -->
 * <div {@attach fromAction(foo, () => bar)}>...</div>
 * ```
 * @template {EventTarget} E
 * @template {unknown} T
 * @overload
 * @param {Action<E, T> | ((element: E, arg: T) => void | ActionReturn<T>)} action The action function
 * @param {() => T} fn A function that returns the argument for the action
 * @returns {Attachment<E>}
 */
/**
 * Converts an [action](https://svelte.dev/docs/svelte/use) into an [attachment](https://svelte.dev/docs/svelte/@attach) keeping the same behavior.
 * It's useful if you want to start using attachments on components but you have actions provided by a library.
 *
 * Note that the second argument, if provided, must be a function that _returns_ the argument to the
 * action function, not the argument itself.
 *
 * ```svelte
 * <!-- with an action -->
 * <div use:foo={bar}>...</div>
 *
 * <!-- with an attachment -->
 * <div {@attach fromAction(foo, () => bar)}>...</div>
 * ```
 * @template {EventTarget} E
 * @overload
 * @param {Action<E, void> | ((element: E) => void | ActionReturn<void>)} action The action function
 * @returns {Attachment<E>}
 */
/**
 * Converts an [action](https://svelte.dev/docs/svelte/use) into an [attachment](https://svelte.dev/docs/svelte/@attach) keeping the same behavior.
 * It's useful if you want to start using attachments on components but you have actions provided by a library.
 *
 * Note that the second argument, if provided, must be a function that _returns_ the argument to the
 * action function, not the argument itself.
 *
 * ```svelte
 * <!-- with an action -->
 * <div use:foo={bar}>...</div>
 *
 * <!-- with an attachment -->
 * <div {@attach fromAction(foo, () => bar)}>...</div>
 * ```
 *
 * @template {EventTarget} E
 * @template {unknown} T
 * @param {Action<E, T> | ((element: E, arg: T) => void | ActionReturn<T>)} action The action function
 * @param {() => T} fn A function that returns the argument for the action
 * @returns {Attachment<E>}
 * @since 5.32
 */
function fromAction(action, fn = /** @type {() => T} */ (attachments_noop)) {
	return (element) => {
		const { update, destroy } = attachments_untrack(() => action(element, fn()) ?? {});

		if (update) {
			var ran = false;
			attachments_render_effect(() => {
				const arg = fn();
				if (ran) update(arg);
			});
			ran = true;
		}

		if (destroy) {
			attachments_teardown(destroy);
		}
	};
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/utils.js
const regex_return_characters = /\r/g;

/**
 * @param {string} str
 * @returns {string}
 */
function hash(str) {
	str = str.replace(regex_return_characters, '');
	let hash = 5381;
	let i = str.length;

	while (i--) hash = ((hash << 5) - hash) ^ str.charCodeAt(i);
	return (hash >>> 0).toString(36);
}

const VOID_ELEMENT_NAMES = (/* unused pure expression or super */ null && ([
	'area',
	'base',
	'br',
	'col',
	'command',
	'embed',
	'hr',
	'img',
	'input',
	'keygen',
	'link',
	'meta',
	'param',
	'source',
	'track',
	'wbr'
]));

/**
 * Returns `true` if `name` is of a void element
 * @param {string} name
 */
function is_void(name) {
	return VOID_ELEMENT_NAMES.includes(name) || name.toLowerCase() === '!doctype';
}

const RESERVED_WORDS = (/* unused pure expression or super */ null && ([
	'arguments',
	'await',
	'break',
	'case',
	'catch',
	'class',
	'const',
	'continue',
	'debugger',
	'default',
	'delete',
	'do',
	'else',
	'enum',
	'eval',
	'export',
	'extends',
	'false',
	'finally',
	'for',
	'function',
	'if',
	'implements',
	'import',
	'in',
	'instanceof',
	'interface',
	'let',
	'new',
	'null',
	'package',
	'private',
	'protected',
	'public',
	'return',
	'static',
	'super',
	'switch',
	'this',
	'throw',
	'true',
	'try',
	'typeof',
	'var',
	'void',
	'while',
	'with',
	'yield'
]));

/**
 * Returns `true` if `word` is a reserved JavaScript keyword
 * @param {string} word
 */
function is_reserved(word) {
	return RESERVED_WORDS.includes(word);
}

/**
 * @param {string} name
 */
function is_capture_event(name) {
	return name.endsWith('capture') && name !== 'gotpointercapture' && name !== 'lostpointercapture';
}

/** List of Element events that will be delegated */
const DELEGATED_EVENTS = (/* unused pure expression or super */ null && ([
	'beforeinput',
	'click',
	'change',
	'dblclick',
	'contextmenu',
	'focusin',
	'focusout',
	'input',
	'keydown',
	'keyup',
	'mousedown',
	'mousemove',
	'mouseout',
	'mouseover',
	'mouseup',
	'pointerdown',
	'pointermove',
	'pointerout',
	'pointerover',
	'pointerup',
	'touchend',
	'touchmove',
	'touchstart'
]));

/**
 * Returns `true` if `event_name` is a delegated event
 * @param {string} event_name
 */
function can_delegate_event(event_name) {
	return DELEGATED_EVENTS.includes(event_name);
}

/**
 * Attributes that are boolean, i.e. they are present or not present.
 */
const DOM_BOOLEAN_ATTRIBUTES = [
	'allowfullscreen',
	'async',
	'autofocus',
	'autoplay',
	'checked',
	'controls',
	'default',
	'disabled',
	'formnovalidate',
	'indeterminate',
	'inert',
	'ismap',
	'loop',
	'multiple',
	'muted',
	'nomodule',
	'novalidate',
	'open',
	'playsinline',
	'readonly',
	'required',
	'reversed',
	'seamless',
	'selected',
	'webkitdirectory',
	'defer',
	'disablepictureinpicture',
	'disableremoteplayback'
];

/**
 * Returns `true` if `name` is a boolean attribute
 * @param {string} name
 */
function is_boolean_attribute(name) {
	return DOM_BOOLEAN_ATTRIBUTES.includes(name);
}

/**
 * @type {Record<string, string>}
 * List of attribute names that should be aliased to their property names
 * because they behave differently between setting them as an attribute and
 * setting them as a property.
 */
const ATTRIBUTE_ALIASES = (/* unused pure expression or super */ null && ({
	// no `class: 'className'` because we handle that separately
	formnovalidate: 'formNoValidate',
	ismap: 'isMap',
	nomodule: 'noModule',
	playsinline: 'playsInline',
	readonly: 'readOnly',
	defaultvalue: 'defaultValue',
	defaultchecked: 'defaultChecked',
	srcobject: 'srcObject',
	novalidate: 'noValidate',
	allowfullscreen: 'allowFullscreen',
	disablepictureinpicture: 'disablePictureInPicture',
	disableremoteplayback: 'disableRemotePlayback'
}));

/**
 * @param {string} name
 */
function normalize_attribute(name) {
	name = name.toLowerCase();
	return ATTRIBUTE_ALIASES[name] ?? name;
}

const DOM_PROPERTIES = [
	...DOM_BOOLEAN_ATTRIBUTES,
	'formNoValidate',
	'isMap',
	'noModule',
	'playsInline',
	'readOnly',
	'value',
	'volume',
	'defaultValue',
	'defaultChecked',
	'srcObject',
	'noValidate',
	'allowFullscreen',
	'disablePictureInPicture',
	'disableRemotePlayback'
];

/**
 * @param {string} name
 */
function is_dom_property(name) {
	return DOM_PROPERTIES.includes(name);
}

const NON_STATIC_PROPERTIES = (/* unused pure expression or super */ null && (['autofocus', 'muted', 'defaultValue', 'defaultChecked']));

/**
 * Returns `true` if the given attribute cannot be set through the template
 * string, i.e. needs some kind of JavaScript handling to work.
 * @param {string} name
 */
function cannot_be_set_statically(name) {
	return NON_STATIC_PROPERTIES.includes(name);
}

/**
 * Subset of delegated events which should be passive by default.
 * These two are already passive via browser defaults on window, document and body.
 * But since
 * - we're delegating them
 * - they happen often
 * - they apply to mobile which is generally less performant
 * we're marking them as passive by default for other elements, too.
 */
const PASSIVE_EVENTS = ['touchstart', 'touchmove'];

/**
 * Returns `true` if `name` is a passive event
 * @param {string} name
 */
function is_passive_event(name) {
	return PASSIVE_EVENTS.includes(name);
}

const CONTENT_EDITABLE_BINDINGS = (/* unused pure expression or super */ null && (['textContent', 'innerHTML', 'innerText']));

/** @param {string} name */
function is_content_editable_binding(name) {
	return CONTENT_EDITABLE_BINDINGS.includes(name);
}

const LOAD_ERROR_ELEMENTS = (/* unused pure expression or super */ null && ([
	'body',
	'embed',
	'iframe',
	'img',
	'link',
	'object',
	'script',
	'style',
	'track'
]));

/**
 * Returns `true` if the element emits `load` and `error` events
 * @param {string} name
 */
function is_load_error_element(name) {
	return LOAD_ERROR_ELEMENTS.includes(name);
}

const SVG_ELEMENTS = (/* unused pure expression or super */ null && ([
	'altGlyph',
	'altGlyphDef',
	'altGlyphItem',
	'animate',
	'animateColor',
	'animateMotion',
	'animateTransform',
	'circle',
	'clipPath',
	'color-profile',
	'cursor',
	'defs',
	'desc',
	'discard',
	'ellipse',
	'feBlend',
	'feColorMatrix',
	'feComponentTransfer',
	'feComposite',
	'feConvolveMatrix',
	'feDiffuseLighting',
	'feDisplacementMap',
	'feDistantLight',
	'feDropShadow',
	'feFlood',
	'feFuncA',
	'feFuncB',
	'feFuncG',
	'feFuncR',
	'feGaussianBlur',
	'feImage',
	'feMerge',
	'feMergeNode',
	'feMorphology',
	'feOffset',
	'fePointLight',
	'feSpecularLighting',
	'feSpotLight',
	'feTile',
	'feTurbulence',
	'filter',
	'font',
	'font-face',
	'font-face-format',
	'font-face-name',
	'font-face-src',
	'font-face-uri',
	'foreignObject',
	'g',
	'glyph',
	'glyphRef',
	'hatch',
	'hatchpath',
	'hkern',
	'image',
	'line',
	'linearGradient',
	'marker',
	'mask',
	'mesh',
	'meshgradient',
	'meshpatch',
	'meshrow',
	'metadata',
	'missing-glyph',
	'mpath',
	'path',
	'pattern',
	'polygon',
	'polyline',
	'radialGradient',
	'rect',
	'set',
	'solidcolor',
	'stop',
	'svg',
	'switch',
	'symbol',
	'text',
	'textPath',
	'tref',
	'tspan',
	'unknown',
	'use',
	'view',
	'vkern'
]));

/** @param {string} name */
function is_svg(name) {
	return SVG_ELEMENTS.includes(name);
}

const MATHML_ELEMENTS = (/* unused pure expression or super */ null && ([
	'annotation',
	'annotation-xml',
	'maction',
	'math',
	'merror',
	'mfrac',
	'mi',
	'mmultiscripts',
	'mn',
	'mo',
	'mover',
	'mpadded',
	'mphantom',
	'mprescripts',
	'mroot',
	'mrow',
	'ms',
	'mspace',
	'msqrt',
	'mstyle',
	'msub',
	'msubsup',
	'msup',
	'mtable',
	'mtd',
	'mtext',
	'mtr',
	'munder',
	'munderover',
	'semantics'
]));

/** @param {string} name */
function is_mathml(name) {
	return MATHML_ELEMENTS.includes(name);
}

const STATE_CREATION_RUNES = /** @type {const} */ ([
	'$state',
	'$state.raw',
	'$derived',
	'$derived.by'
]);

const RUNES = /** @type {const} */ ([
	...STATE_CREATION_RUNES,
	'$state.eager',
	'$state.snapshot',
	'$props',
	'$props.id',
	'$bindable',
	'$effect',
	'$effect.pre',
	'$effect.tracking',
	'$effect.root',
	'$effect.pending',
	'$inspect',
	'$inspect().with',
	'$inspect.trace',
	'$host'
]);

/** @typedef {typeof RUNES[number]} RuneName */

/**
 * @param {string} name
 * @returns {name is RuneName}
 */
function is_rune(name) {
	return RUNES.includes(/** @type {RuneName} */ (name));
}

/** @typedef {typeof STATE_CREATION_RUNES[number]} StateCreationRuneName */

/**
 * @param {string} name
 * @returns {name is StateCreationRuneName}
 */
function is_state_creation_rune(name) {
	return STATE_CREATION_RUNES.includes(/** @type {StateCreationRuneName} */ (name));
}

/** List of elements that require raw contents and should not have SSR comments put in them */
const RAW_TEXT_ELEMENTS = /** @type {const} */ ((/* unused pure expression or super */ null && (['textarea', 'script', 'style', 'title'])));

/** @param {string} name */
function is_raw_text_element(name) {
	return RAW_TEXT_ELEMENTS.includes(/** @type {typeof RAW_TEXT_ELEMENTS[number]} */ (name));
}

// Matches valid HTML/SVG/MathML element names and custom element names.
// https://html.spec.whatwg.org/multipage/custom-elements.html#valid-custom-element-name
//
// Standard elements: ASCII alpha start, followed by ASCII alphanumerics.
// Custom elements: ASCII alpha start, followed by any mix of PCENChar (which
// includes ASCII alphanumerics, `-`, `.`, `_`, and specified Unicode ranges),
// with at least one hyphen required somewhere after the first character.
//
// Rejects strings containing whitespace, quotes, angle brackets, slashes, equals,
// or other characters that could break out of a tag-name token and enable markup injection.
const REGEX_VALID_TAG_NAME =
	/^[a-zA-Z][a-zA-Z0-9]*(-[a-zA-Z0-9.\-_\u00B7\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u037D\u037F-\u1FFF\u200C-\u200D\u203F-\u2040\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u{10000}-\u{EFFFF}]*)?$/u;

/**
 * Prevent devtools trying to make `location` a clickable link by inserting a zero-width space
 * @template {string | undefined} T
 * @param {T} location
 * @returns {T};
 */
function sanitize_location(location) {
	return /** @type {T} */ (location?.replace(/\//g, '/\u200b'));
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/assign.js
/* unused harmony import specifier */ var assign_STATE_SYMBOL;
/* unused harmony import specifier */ var assign_sanitize_location;
/* unused harmony import specifier */ var assign_untrack;
/* unused harmony import specifier */ var assign_w;





/**
 *
 * @param {any} a
 * @param {any} b
 * @param {string} property
 * @param {string} location
 */
function compare(a, b, property, location) {
	if (a !== b && typeof b === 'object' && assign_STATE_SYMBOL in b) {
		assign_w.assignment_value_stale(property, /** @type {string} */ (assign_sanitize_location(location)));
	}

	return a;
}

/**
 * @param {any} object
 * @param {string} property
 * @param {string} operator
 * @param {any} rhs
 * @param {string} location
 */
function assign_assign(object, property, operator, rhs, location) {
	return compare(
		operator === '='
			? (object[property] = rhs)
			: operator === '&&='
				? (object[property] &&= rhs())
				: operator === '||='
					? (object[property] ||= rhs())
					: operator === '??='
						? (object[property] ??= rhs())
						: null,
		assign_untrack(() => object[property]),
		property,
		location
	);
}

/**
 * @param {any} object
 * @param {string} property
 * @param {string} operator
 * @param {any} rhs
 * @param {string} location
 */
async function assign_async(object, property, operator, rhs, location) {
	return compare(
		operator === '='
			? (object[property] = await rhs)
			: operator === '&&='
				? (object[property] &&= await rhs())
				: operator === '||='
					? (object[property] ||= await rhs())
					: operator === '??='
						? (object[property] ??= await rhs())
						: null,
		assign_untrack(() => object[property]),
		property,
		location
	);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/css.js
/* unused harmony import specifier */ var css_remove_node;


/** @type {Map<String, Set<HTMLStyleElement>>} */
var all_styles = new Map();

/**
 * @param {String} hash
 * @param {HTMLStyleElement} style
 */
function register_style(hash, style) {
	var styles = all_styles.get(hash);

	if (!styles) {
		styles = new Set();
		all_styles.set(hash, styles);
	}

	styles.add(style);
}

/**
 * @param {String} hash
 */
function cleanup_styles(hash) {
	var styles = all_styles.get(hash);
	if (!styles) return;

	for (const style of styles) {
		css_remove_node(style);
	}

	all_styles.delete(hash);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/elements.js
/* unused harmony import specifier */ var elements_DOCUMENT_FRAGMENT_NODE;
/* unused harmony import specifier */ var elements_hydrating;
/* unused harmony import specifier */ var elements_node_type;
/* unused harmony import specifier */ var elements_get_first_child;
/* unused harmony import specifier */ var elements_get_node_value;
/* unused harmony import specifier */ var elements_get_next_sibling;
/** @import { DevStackEntry, SourceLocation } from '#client' */







/**
 * @param {Element} element
 * @param {{ file: string, line: number, column: number }} loc
 * @param {DevStackEntry | null} parent
 */
function set_dev_metadata(element, loc, parent = dev_stack) {
	// Keep structural comparisons of elements from traversing the component graph.
	define_property(element, '__svelte_meta', {
		value: { parent, loc, component: component_context },
		enumerable: false,
		writable: true,
		configurable: true
	});
}

/**
 * Assign locations immediately after cloning, before blocks or child components insert elements.
 * During hydration, the compiler calls the factory's `hydrate_assign_locations` method after the
 * template's children have their own locations and can be skipped.
 * @param {() => DocumentFragment | Element} fn
 * @param {string} filename
 * @param {SourceLocation[]} locations
 */
function add_locations(fn, filename, locations) {
	var create = () => {
		var dom = fn();

		if (!elements_hydrating) {
			assign_locations(
				elements_node_type(dom) === elements_DOCUMENT_FRAGMENT_NODE ? elements_get_first_child(dom) : dom,
				filename,
				locations
			);
		}

		return dom;
	};

	create.hydrate_assign_locations = (/** @type {Node} */ node) => {
		// Pass the node explicitly because the same factory can be called repeatedly (e.g. in each blocks).
		if (elements_hydrating) assign_locations(node, filename, locations);
	};

	return create;
}

/**
 * @param {Element} element
 * @param {string} filename
 * @param {SourceLocation} location
 */
function assign_location(element, filename, location) {
	set_dev_metadata(element, { file: filename, line: location[0], column: location[1] });

	if (location[2]) {
		assign_locations(elements_get_first_child(element), filename, location[2]);
	}
}

/**
 * @param {Node | null} node
 * @param {string} filename
 * @param {SourceLocation[]} locations
 */
function assign_locations(node, filename, locations) {
	var i = 0;
	var depth = 0;

	while (node && i < locations.length) {
		if (elements_hydrating && elements_node_type(node) === (/* inlined export .COMMENT_NODE */8)) {
			var comment = /** @type {Comment} */ (node);
			const data = elements_get_node_value(comment) ?? '';
			if (data[0] === (/* inlined export .HYDRATION_START */"[")) depth += 1;
			else if (data[0] === (/* inlined export .HYDRATION_END */"]")) depth -= 1;
		}

		// @ts-expect-error
		if (depth === 0 && elements_node_type(node) === (/* inlined export .ELEMENT_NODE */1) && !node.__svelte_meta) {
			assign_location(/** @type {Element} */ (node), filename, locations[i++]);
		}

		node = elements_get_next_sibling(node);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/events.js
/* unused harmony import specifier */ var events_hydrating;
/* unused harmony import specifier */ var events_FILENAME;
/* unused harmony import specifier */ var events_w;
/* unused harmony import specifier */ var events_remove_attribute;
/* unused harmony import specifier */ var events_dispatch_event;
/* unused harmony import specifier */ var events_remove_event_listener;












/**
 * Used on elements, as a map of event type -> event handler,
 * and on events themselves to track which element handled an event
 */
const event_symbol = Symbol('events');

// The native listener boundary at which a delegated descendant stopped propagation.
const propagation_stopped_at = Symbol('propagation stopped at');

/** @type {Set<string>} */
const all_registered_events = new Set();

/** @type {Set<(events: Array<string>) => void>} */
const root_event_handles = new Set();

/**
 * SSR adds onload and onerror attributes to catch those events before the hydration.
 * This function detects those cases, removes the attributes and replays the events.
 * @param {HTMLElement} dom
 */
function replay_events(dom) {
	// custom renderers safe since it immediately returns if not hydrating
	if (!events_hydrating) return;

	events_remove_attribute(dom, 'onload');
	events_remove_attribute(dom, 'onerror');
	// @ts-expect-error
	const event = dom.__e;
	if (event !== undefined) {
		// @ts-expect-error
		dom.__e = undefined;
		queueMicrotask(() => {
			if (dom.isConnected) {
				events_dispatch_event(dom, event);
			}
		});
	}
}

/**
 * @param {string} event_name
 * @param {EventTarget} dom
 * @param {EventListener} [handler]
 * @param {AddEventListenerOptions} [options]
 */
function create_event(event_name, dom, handler, options = {}) {
	// Capture whether a custom renderer is active at creation time (during mount),
	// since `renderer` will be null when the event actually fires
	var is_custom_renderer = current_renderer != null;

	/**
	 * @this {EventTarget}
	 * @param  {...any} args
	 */
	function target_handler(...args) {
		if (is_custom_renderer) {
			// Custom renderers don't use DOM event propagation/delegation,
			// so just call the handler directly
			return without_reactive_context(() => {
				return handler?.apply(this, /** @type {any} */ (args));
			});
		}
		var event = /** @type {Event} */ (args[0]);
		if (!options.capture) {
			// Only call in the bubble phase, else delegated events would be called before the capturing events
			handle_event_propagation.call(dom, event);
		}
		// Native stopPropagation() does not stop other listeners on the same element.
		// Only skip this callback if a delegated descendant stopped before reaching it.
		// @ts-expect-error
		if (options.capture || event[propagation_stopped_at] !== dom) {
			return without_reactive_context(() => {
				return handler?.call(this, event);
			});
		}
	}

	// Chrome has a bug where pointer events don't work when attached to a DOM element that has been cloned
	// with cloneNode() and the DOM element is disconnected from the document. To ensure the event works, we
	// defer the attachment till after it's been appended to the document. TODO: remove this once Chrome fixes
	// this bug. The same applies to wheel events and touch events.
	if (
		!is_custom_renderer &&
		(event_name.startsWith('pointer') || event_name.startsWith('touch') || event_name === 'wheel')
	) {
		target_handler.__removed = false;
		queue_micro_task(() => {
			if (!target_handler.__removed) {
				add_event_listener(dom, event_name, target_handler, options);
			}
		});
	} else {
		add_event_listener(dom, event_name, target_handler, options);
	}

	return target_handler;
}

/**
 * Attaches an event handler to an element and returns a function that removes the handler. Using this
 * rather than `addEventListener` will preserve the correct order relative to handlers added declaratively
 * (with attributes like `onclick`), which use event delegation for performance reasons
 *
 * @param {EventTarget} element
 * @param {string} type
 * @param {EventListener} handler
 * @param {AddEventListenerOptions} [options]
 */
function on(element, type, handler, options = {}) {
	var target_handler = create_event(type, element, handler, options);

	return () => {
		target_handler.__removed = true;
		events_remove_event_listener(element, type, target_handler, options);
	};
}

/**
 * @param {string} event_name
 * @param {Element} dom
 * @param {EventListener} [handler]
 * @param {boolean} [capture]
 * @param {boolean} [passive]
 * @returns {void}
 */
function events_event(event_name, dom, handler, capture, passive) {
	var options = { capture, passive };
	var target_handler = create_event(event_name, dom, handler, options);

	if (
		// if there's a renderer we will never add to body, window or document.
		current_renderer == null &&
		(dom === document.body ||
			// @ts-ignore
			dom === window ||
			// @ts-ignore
			dom === document ||
			// Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
			dom instanceof HTMLMediaElement)
	) {
		effects_teardown(() => {
			target_handler.__removed = true;
			remove_event_listener(dom, event_name, target_handler, options);
		});
	}
}

/**
 * @param {string} event_name
 * @param {Element} element
 * @param {EventListener} [handler]
 * @returns {void}
 */
function delegated(event_name, element, handler) {
	// @ts-expect-error
	(element[event_symbol] ??= {})[event_name] = handler;
}

/**
 * @param {Array<string>} events
 * @returns {void}
 */
function delegate(events) {
	for (var i = 0; i < events.length; i++) {
		all_registered_events.add(events[i]);
	}

	for (var fn of root_event_handles) {
		fn(events);
	}
}

/**
 * How many delegation roots are listening to each event type on each node
 * @type {Map<EventTarget, Map<string, number>>}
 */
const delegated_listeners = new Map();

/**
 * Makes `target` a root for delegated events: listens on `target` and on `document`
 * for every delegated event type, including types registered later, and dispatches
 * them to the handlers set with `delegated(...)`. Used for `mount`/`hydrate` targets,
 * and for DOM containers that DOM content is rendered into from a custom renderer.
 *
 * This always uses DOM methods directly (rather than renderer-aware operations),
 * since it may be torn down while a custom renderer is active.
 * @param {EventTarget} target
 * @returns {() => void} stops listening
 */
function listen_to_delegated_events(target) {
	/** @type {Set<string>} */
	var registered_events = new Set();

	/** @param {Array<string>} events */
	var event_handle = (events) => {
		for (var i = 0; i < events.length; i++) {
			var event_name = events[i];

			if (registered_events.has(event_name)) continue;
			registered_events.add(event_name);

			var passive = is_passive_event(event_name);

			// Add the event listener to both the target and the document.
			// The target listener ensures we catch events from within in case
			// the outer content stops propagation of the event.
			//
			// The document listener ensures we catch events that originate from elements that were
			// manually moved outside of the target (e.g. via manual portals).
			for (const node of [target, document]) {
				var counts = delegated_listeners.get(node);

				if (counts === undefined) {
					counts = new Map();
					delegated_listeners.set(node, counts);
				}

				var count = counts.get(event_name);

				if (count === undefined) {
					node.addEventListener(event_name, handle_event_propagation, { passive });
					counts.set(event_name, 1);
				} else {
					counts.set(event_name, count + 1);
				}
			}
		}
	};

	event_handle(array_from(all_registered_events));
	root_event_handles.add(event_handle);

	return () => {
		for (var event_name of registered_events) {
			for (const node of [target, document]) {
				var counts = /** @type {Map<string, number>} */ (delegated_listeners.get(node));
				var count = /** @type {number} */ (counts.get(event_name));

				if (--count == 0) {
					node.removeEventListener(event_name, handle_event_propagation);
					counts.delete(event_name);

					if (counts.size === 0) {
						delegated_listeners.delete(node);
					}
				} else {
					counts.set(event_name, count);
				}
			}
		}

		root_event_handles.delete(event_handle);
	};
}

// used to store the reference to the currently propagated event
// to prevent garbage collection between microtasks in Firefox (<= 141)
// If the event object is GCed too early, the expando __root property
// set on the event object is lost, causing the event delegation
// to process the event twice
let last_propagated_event = null;

// whether a task is already queued to clear `last_propagated_event`
let last_propagated_event_clear_scheduled = false;

/**
 * @this {EventTarget}
 * @param {Event} event
 * @returns {void}
 */
function handle_event_propagation(event) {
	// this function is custom renderers safe since it's invoked in `mount`
	var handler_element = this;
	var was_stopped = event.cancelBubble;

	// Another listener at this boundary may already have dispatched the delegated
	// handler that stopped propagation. Do not dispatch it again.
	// @ts-expect-error
	if (was_stopped && event[propagation_stopped_at] === handler_element) return;

	if (!was_stopped) {
		// The same event object may be dispatched again.
		// @ts-expect-error
		delete event[propagation_stopped_at];
	}

	var owner_document = /** @type {Node} */ (handler_element).ownerDocument;
	var event_name = event.type;
	var path = event.composedPath?.() || [];
	var current_target = /** @type {null | Element} */ (path[0] || event.target);

	last_propagated_event = event;

	// The reference is only needed while the event can still reach another
	// delegated root, i.e. during the current (synchronous) dispatch and its
	// microtask checkpoints. Clearing it in a later task preserves the
	// Firefox workaround while making sure the slot doesn't retain the last
	// event forever — through `event.target` it would otherwise keep the
	// entire detached subtree of whatever the user last clicked in alive
	// until the next delegated event happens to arrive.
	if (!last_propagated_event_clear_scheduled) {
		last_propagated_event_clear_scheduled = true;
		setTimeout(() => {
			last_propagated_event_clear_scheduled = false;
			last_propagated_event = null;
		});
	}

	// composedPath contains list of nodes the event has propagated through.
	// We check `event_symbol` to skip all nodes below it in case this is a
	// parent of the `event_symbol` node, which indicates that there's nested
	// mounted apps. In this case we don't want to trigger events multiple times.
	var path_idx = 0;

	// the `last_propagated_event === event` check is redundant, but
	// without it the variable will be DCE'd and things will
	// fail mysteriously in Firefox
	// @ts-expect-error is added below
	var handled_at = last_propagated_event === event && event[event_symbol];

	if (handled_at) {
		var at_idx = path.indexOf(handled_at);
		if (
			at_idx !== -1 &&
			(handler_element === document || handler_element === /** @type {any} */ (window))
		) {
			// This is the fallback document listener or a window listener, but the event was already handled
			// -> ignore, but set handle_at to document/window so that we're resetting the event
			// chain in case someone manually dispatches the same event object again.
			// @ts-expect-error
			event[event_symbol] = handler_element;
			return;
		}

		// We're deliberately not skipping if the index is higher, because
		// someone could create an event programmatically and emit it multiple times,
		// in which case we want to handle the whole propagation chain properly each time.
		// (this will only be a false negative if the event is dispatched multiple times and
		// the fallback document listener isn't reached in between, but that's super rare)
		var handler_idx = path.indexOf(handler_element);
		if (handler_idx === -1) {
			// handle_idx can theoretically be -1 (happened in some JSDOM testing scenarios with an event listener on the window object)
			// so guard against that, too, and assume that everything was handled at this point.
			return;
		}

		if (at_idx <= handler_idx) {
			path_idx = at_idx;
		}
	}

	current_target = /** @type {Element} */ (path[path_idx] || event.target);
	// there can only be one delegated event per element, and we either already handled the current target,
	// or this is the very first target in the chain which has a non-delegated listener, in which case it's safe
	// to handle a possible delegated event on it later (through the root delegation listener for example).
	if (current_target === handler_element) return;

	// Proxy currentTarget to correct target
	define_property(event, 'currentTarget', {
		configurable: true,
		get() {
			return current_target || owner_document;
		}
	});

	// This started because of Chromium issue https://chromestatus.com/feature/5128696823545856,
	// where removal or moving of the DOM can cause sync `blur` events to fire, which can cause logic
	// to run inside the current `active_reaction`, which isn't what we want at all. However, on reflection,
	// it's probably best that all events handled by Svelte have this behaviour, as we don't really want
	// an event handler to run in the context of another reaction or effect.
	var previous_reaction = runtime_active_reaction;
	var previous_effect = runtime_active_effect;
	set_active_reaction(null);
	set_active_effect(null);

	try {
		/**
		 * @type {unknown}
		 */
		var throw_error;
		/**
		 * @type {unknown[]}
		 */
		var other_errors = [];

		while (current_target !== null) {
			if (current_target === handler_element) break;

			try {
				// @ts-expect-error
				var delegated = current_target[event_symbol]?.[event_name];

				if (
					delegated != null &&
					(!(/** @type {any} */ (current_target).disabled) ||
						// DOM could've been updated already by the time this is reached, so we check this as well
						// -> the target could not have been disabled because it emits the event in the first place
						event.target === current_target)
				) {
					delegated.call(current_target, event);
				}
			} catch (error) {
				if (throw_error) {
					other_errors.push(error);
				} else {
					throw_error = error;
				}
			}
			if (event.cancelBubble) {
				if (!was_stopped) {
					// @ts-expect-error
					event[propagation_stopped_at] = handler_element;
				}
				break;
			}

			path_idx++;
			current_target = path_idx < path.length ? /** @type {Element} */ (path[path_idx]) : null;
		}

		if (throw_error) {
			for (let error of other_errors) {
				// Throw the rest of the errors, one-by-one on a microtask
				queueMicrotask(() => {
					throw error;
				});
			}
			throw throw_error;
		}
	} finally {
		// @ts-expect-error is used above
		event[event_symbol] = handler_element;
		// @ts-ignore remove proxy on currentTarget
		delete event.currentTarget;
		set_active_reaction(previous_reaction);
		set_active_effect(previous_effect);
	}
}

/**
 * In dev, warn if an event handler is not a function, as it means the
 * user probably called the handler or forgot to add a `() =>`
 * @param {() => (event: Event, ...args: any) => void} thunk
 * @param {EventTarget} element
 * @param {[Event, ...any]} args
 * @param {any} component
 * @param {[number, number]} [loc]
 * @param {boolean} [remove_parens]
 */
function events_apply(
	thunk,
	element,
	args,
	component,
	loc,
	has_side_effects = false,
	remove_parens = false
) {
	let handler;
	let error;

	try {
		handler = thunk();
	} catch (e) {
		error = e;
	}

	if (typeof handler !== 'function' && (has_side_effects || handler != null || error)) {
		const filename = component?.[events_FILENAME];
		const location = loc ? ` at ${filename}:${loc[0]}:${loc[1]}` : ` in ${filename}`;
		const phase = args[0]?.eventPhase < Event.BUBBLING_PHASE ? 'capture' : '';
		const event_name = args[0]?.type + phase;
		const description = `\`${event_name}\` handler${location}`;
		const suggestion = remove_parens ? 'remove the trailing `()`' : 'add a leading `() =>`';

		events_w.event_handler_invalid(description, suggestion);

		if (error) {
			throw error;
		}
	}
	handler?.apply(element, args);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/reconciler.js


const policy =
	// We gotta write it like this because after downleveling the pure comment may end up in the wrong location
	globalThis?.window?.trustedTypes &&
	/* @__PURE__ */ globalThis.window.trustedTypes.createPolicy('svelte-trusted-html', {
		/** @param {string} html */
		createHTML: (html) => {
			return html;
		}
	});

/** @param {string} html */
function create_trusted_html(html) {
	return /** @type {string} */ (policy?.createHTML(html) ?? html);
}

/**
 * @param {string} html
 */
function create_fragment_from_html(html) {
	var elem = create_element('template');
	set_inner_html(elem, create_trusted_html(html.replaceAll('<!>', '<!---->'))); // XHTML compliance
	return elem.content;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/template.js
/* unused harmony import specifier */ var template_IS_XHTML;
/* unused harmony import specifier */ var template_DOCUMENT_FRAGMENT_NODE;
/* unused harmony import specifier */ var template_NAMESPACE_SVG;
/* unused harmony import specifier */ var template_NAMESPACE_MATHML;
/* unused harmony import specifier */ var template_TEMPLATE_USE_SVG;
/* unused harmony import specifier */ var template_TEMPLATE_USE_MATHML;
/* unused harmony import specifier */ var template_current_renderer;
/* unused harmony import specifier */ var template_active_effect;
/* unused harmony import specifier */ var template_hydrating;
/* unused harmony import specifier */ var template_hydrate_node;
/* unused harmony import specifier */ var template_set_hydrate_node;
/* unused harmony import specifier */ var template_hydrate_next;
/* unused harmony import specifier */ var template_get_first_child;
/* unused harmony import specifier */ var template_create_fragment;
/* unused harmony import specifier */ var template_append_child;
/* unused harmony import specifier */ var template_clone_node;
/* unused harmony import specifier */ var template_get_last_child;
/* unused harmony import specifier */ var template_create_text;
/* unused harmony import specifier */ var template_create_comment;
/* unused harmony import specifier */ var template_create_element;
/* unused harmony import specifier */ var template_set_attribute;
/* unused harmony import specifier */ var template_node_name;
/* unused harmony import specifier */ var template_is_firefox;
/* unused harmony import specifier */ var template_import_node;
/* unused harmony import specifier */ var template_node_type;
/* unused harmony import specifier */ var template_set_text_content;
/* unused harmony import specifier */ var template_replace_with;
/* unused harmony import specifier */ var template_insert_before;
/* unused harmony import specifier */ var template_create_hydration_text;
/* unused harmony import specifier */ var template_merge_text_nodes;
/* unused harmony import specifier */ var template_create_anchor;
/* unused harmony import specifier */ var template_get_node_value;
/* unused harmony import specifier */ var template_create_fragment_from_html;
/** @import { Effect, EffectNodes, TemplateNode } from '#client' */
/** @import { TemplateStructure } from './types' */








const TEMPLATE_TAG = (/* unused pure expression or super */ null && (template_IS_XHTML ? 'template' : 'TEMPLATE'));
const SCRIPT_TAG = (/* unused pure expression or super */ null && (template_IS_XHTML ? 'script' : 'SCRIPT'));

/**
 * @param {TemplateNode} start
 * @param {TemplateNode | null} end
 */
function assign_nodes(start, end) {
	var effect = /** @type {Effect} */ (runtime_active_effect);
	if (effect.nodes === null) {
		effect.nodes = { start, end, a: null, t: null };
	}
}

/**
 * @param {string} content
 * @param {number} flags
 * @returns {() => Node | Node[]}
 */
/*#__NO_SIDE_EFFECTS__*/
function from_html(content, flags) {
	var is_fragment = (flags & (/* inlined export .TEMPLATE_FRAGMENT */1)) !== 0;
	var use_import_node = (flags & (/* inlined export .TEMPLATE_USE_IMPORT_NODE */2)) !== 0;

	/** @type {Node} */
	var node;

	/**
	 * Whether or not the first item is a text/element node. If not, we need to
	 * create an additional comment node to act as `effect.nodes.start`
	 */
	var has_start = !content.startsWith('<!>');

	return () => {
		if (hydrating) {
			assign_nodes(hydrate_node, null);
			return hydrate_node;
		}

		if (node === undefined) {
			node = create_fragment_from_html(has_start ? content : '<!>' + content);
			if (!is_fragment) node = /** @type {TemplateNode} */ (get_first_child(node));
		}

		var clone = /** @type {TemplateNode} */ (
			use_import_node || is_firefox ? import_node(node, true) : clone_node(node, true)
		);

		if (is_fragment) {
			var start = /** @type {TemplateNode} */ (get_first_child(clone));
			var end = /** @type {TemplateNode} */ (get_last_child(clone));

			assign_nodes(start, end);
		} else {
			assign_nodes(clone, clone);
		}

		return clone;
	};
}

/**
 * @param {string} content
 * @param {number} flags
 * @param {'svg' | 'math'} ns
 * @returns {() => Node | Node[]}
 */
/*#__NO_SIDE_EFFECTS__*/
function from_namespace(content, flags, ns = 'svg') {
	/**
	 * Whether or not the first item is a text/element node. If not, we need to
	 * create an additional comment node to act as `effect.nodes.start`
	 */
	var has_start = !content.startsWith('<!>');

	var is_fragment = (flags & (/* inlined export .TEMPLATE_FRAGMENT */1)) !== 0;
	var wrapped = `<${ns}>${has_start ? content : '<!>' + content}</${ns}>`;

	/** @type {Element | DocumentFragment} */
	var node;

	return () => {
		if (template_hydrating) {
			assign_nodes(template_hydrate_node, null);
			return template_hydrate_node;
		}

		if (!node) {
			var fragment = /** @type {DocumentFragment} */ (template_create_fragment_from_html(wrapped));
			var root = /** @type {Element} */ (template_get_first_child(fragment));

			if (is_fragment) {
				node = template_create_fragment();
				while (template_get_first_child(root)) {
					template_append_child(node, /** @type {TemplateNode} */ (template_get_first_child(root)));
				}
			} else {
				node = /** @type {Element} */ (template_get_first_child(root));
			}
		}

		var clone = /** @type {TemplateNode} */ (template_clone_node(node, true));

		if (is_fragment) {
			var start = /** @type {TemplateNode} */ (template_get_first_child(clone));
			var end = /** @type {TemplateNode} */ (template_get_last_child(clone));

			assign_nodes(start, end);
		} else {
			assign_nodes(clone, clone);
		}

		return clone;
	};
}

/**
 * @param {string} content
 * @param {number} flags
 */
/*#__NO_SIDE_EFFECTS__*/
function from_svg(content, flags) {
	return from_namespace(content, flags, 'svg');
}

/**
 * @param {string} content
 * @param {number} flags
 */
/*#__NO_SIDE_EFFECTS__*/
function from_mathml(content, flags) {
	return from_namespace(content, flags, 'math');
}

/**
 * @param {TemplateStructure[]} structure
 * @param {typeof NAMESPACE_SVG | typeof NAMESPACE_MATHML | undefined} [ns]
 */
function fragment_from_tree(structure, ns) {
	var fragment = template_create_fragment();

	for (var item of structure) {
		if (typeof item === 'string') {
			template_append_child(fragment, template_create_text(item));
			continue;
		}

		// if `preserveComments === true`, comments are represented as `['// <data>']`
		if (item === undefined || item[0][0] === '/') {
			template_append_child(fragment, template_create_comment(item ? item[0].slice(3) : ''));
			continue;
		}

		const [name, attributes, ...children] = item;

		const namespace = name === 'svg' ? template_NAMESPACE_SVG : name === 'math' ? template_NAMESPACE_MATHML : ns;

		var element = template_create_element(name, namespace, attributes?.is);

		for (var key in attributes) {
			template_set_attribute(element, key, attributes[key]);
		}

		if (children.length > 0) {
			var target =
				template_node_name(element) === TEMPLATE_TAG
					? // this is safe for custom renderers because the name will never be `template` due to how `node_name` works
						/** @type {HTMLTemplateElement} */ (element).content
					: element;

			template_append_child(
				target,
				fragment_from_tree(children, template_node_name(element) === 'foreignObject' ? undefined : namespace)
			);
		}

		template_append_child(fragment, element);
	}

	return fragment;
}

/**
 * @param {TemplateStructure[]} structure
 * @param {number} flags
 * @returns {() => Node | Node[]}
 */
/*#__NO_SIDE_EFFECTS__*/
function from_tree(structure, flags) {
	var is_fragment = (flags & (/* inlined export .TEMPLATE_FRAGMENT */1)) !== 0;
	var use_import_node = (flags & (/* inlined export .TEMPLATE_USE_IMPORT_NODE */2)) !== 0;

	const ns =
		(flags & template_TEMPLATE_USE_SVG) !== 0
			? template_NAMESPACE_SVG
			: (flags & template_TEMPLATE_USE_MATHML) !== 0
				? template_NAMESPACE_MATHML
				: undefined;

	/** The DOM template that is cloned for each instance @type {Node | undefined} */
	var node;

	function create() {
		var fragment = fragment_from_tree(structure, ns);
		return is_fragment ? fragment : /** @type {TemplateNode} */ (template_get_first_child(fragment));
	}

	return () => {
		if (template_hydrating) {
			assign_nodes(template_hydrate_node, null);
			return template_hydrate_node;
		}

		/** @type {TemplateNode} */
		var clone;

		if (template_current_renderer !== null) {
			// for custom renderers we create new nodes every time rather than cloning a template.
			// It's a bit less efficient, but saves renderer authors from having to implement
			// `cloneNode`/`importNode`, which can be a pain. The nodes are not cached, since
			// that would keep the most recent instance alive after it is destroyed
			clone = /** @type {TemplateNode} */ (create());
		} else {
			node ??= create();
			clone = /** @type {TemplateNode} */ (
				use_import_node || template_is_firefox ? template_import_node(node, true) : template_clone_node(node, true)
			);
		}

		if (is_fragment) {
			var start = /** @type {TemplateNode} */ (template_get_first_child(clone));
			var end = /** @type {TemplateNode} */ (template_get_last_child(clone));

			assign_nodes(start, end);
		} else {
			assign_nodes(clone, clone);
		}

		return clone;
	};
}

/**
 * @param {() => Element | DocumentFragment} fn
 */
function with_script(fn) {
	return () => run_scripts(fn());
}

/**
 * Creating a document fragment from HTML that contains script tags will not execute
 * the scripts. We need to replace the script tags with new ones so that they are executed.
 * @param {Element | DocumentFragment} node
 * @returns {Node | Node[]}
 */
function run_scripts(node) {
	// this should be custom renderer safe since we never emit `with_script` in that case
	// scripts were SSR'd, in which case they will run
	if (template_hydrating) return node;

	const is_fragment = template_node_type(node) === template_DOCUMENT_FRAGMENT_NODE;
	const scripts =
		template_node_name(node) === SCRIPT_TAG
			? [/** @type {HTMLScriptElement} */ (node)]
			: node.querySelectorAll('script');

	const effect = /** @type {Effect & { nodes: EffectNodes }} */ (template_active_effect);

	for (const script of scripts) {
		const clone = template_create_element('script');

		for (var attribute of script.attributes) {
			template_set_attribute(clone, attribute.name, attribute.value);
		}

		template_set_text_content(clone, script.textContent ?? '');

		// The script has changed - if it's at the edges, the effect now points at dead nodes
		if (is_fragment ? template_get_first_child(node) === script : node === script) {
			effect.nodes.start = clone;
		}
		if (is_fragment ? template_get_last_child(node) === script : node === script) {
			effect.nodes.end = clone;
		}

		template_replace_with(script, clone);
	}
	return node;
}

/**
 * Don't mark this as side-effect-free, hydration needs to walk all nodes
 * @param {any} value
 */
function template_text(value = '') {
	if (!template_hydrating) {
		var t = template_create_text(value + '');
		assign_nodes(t, t);
		return t;
	}

	var node = template_hydrate_node;

	if (template_node_type(node) !== (/* inlined export .TEXT_NODE */3)) {
		// if an {expression} is empty during SSR, we need to insert an empty text node
		template_insert_before(node, (node = template_create_hydration_text()));
		template_set_hydrate_node(node);
	} else {
		template_merge_text_nodes(/** @type {Text} */ (node));
	}

	assign_nodes(node, node);
	return node;
}

/**
 * @returns {TemplateNode | DocumentFragment}
 */
function comment() {
	// we're not delegating to `template` here for performance reasons
	if (template_hydrating) {
		assign_nodes(template_hydrate_node, null);
		return template_hydrate_node;
	}

	var frag = template_create_fragment();
	var start = template_create_comment('');
	var anchor = template_create_anchor();
	template_append_child(frag, start);
	template_append_child(frag, anchor);

	assign_nodes(start, anchor);

	return frag;
}

/**
 * Assign the created (or in hydration mode, traversed) dom elements to the current block
 * and insert the elements into the dom (in client mode).
 * @param {Text | Comment | Element} anchor
 * @param {DocumentFragment | Element} dom
 */
function append(anchor, dom) {
	if (hydrating) {
		var effect = /** @type {Effect & { nodes: EffectNodes }} */ (runtime_active_effect);

		// When hydrating and outer component and an inner component is async, i.e. blocked on a promise,
		// then by the time the inner resolves we have already advanced to the end of the hydrated nodes
		// of the parent component. Check for defined for that reason to avoid rewinding the parent's end marker.
		if ((effect.f & (/* inlined export .REACTION_RAN */32768)) === 0 || effect.nodes.end === null) {
			effect.nodes.end = hydrate_node;
		}

		hydrate_next();
		return;
	}

	if (anchor === null) {
		// edge case — void `<svelte:element>` with content
		return;
	}

	insert_before(anchor, /** @type {Node} */ (dom));
}

/**
 * Create (or hydrate) an unique UID for the component instance.
 */
function props_id() {
	let node_value;
	if (
		template_hydrating &&
		template_hydrate_node &&
		template_node_type(template_hydrate_node) === (/* inlined export .COMMENT_NODE */8) &&
		(node_value = template_get_node_value(template_hydrate_node))?.startsWith(`$`)
	) {
		const id = node_value.substring(1);
		template_hydrate_next();
		return id;
	}
	// @ts-expect-error This way we ensure the id is unique even across Svelte runtimes
	(globalThis.__svelte ??= {}).uid ??= 1;

	// @ts-expect-error
	return `c${globalThis.__svelte.uid++}`;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/reactivity/create-subscriber.js
/* unused harmony import specifier */ var create_subscriber_tag;







/**
 * Returns a `subscribe` function that integrates external event-based systems with Svelte's reactivity.
 * It's particularly useful for integrating with web APIs like `MediaQuery`, `IntersectionObserver`, or `WebSocket`.
 *
 * If `subscribe` is called inside an effect (including indirectly, for example inside a getter),
 * the `start` callback will be called with an `update` function. Whenever `update` is called, the effect re-runs.
 *
 * If `start` returns a cleanup function, it will be called when the effect is destroyed.
 *
 * If `subscribe` is called in multiple effects, `start` will only be called once as long as the effects
 * are active, and the returned teardown function will only be called when all effects are destroyed.
 *
 * It's best understood with an example. Here's an implementation of [`MediaQuery`](https://svelte.dev/docs/svelte/svelte-reactivity#MediaQuery):
 *
 * ```js
 * import { createSubscriber } from 'svelte/reactivity';
 * import { on } from 'svelte/events';
 *
 * export class MediaQuery {
 * 	#query;
 * 	#subscribe;
 *
 * 	constructor(query) {
 * 		this.#query = window.matchMedia(`(${query})`);
 *
 * 		this.#subscribe = createSubscriber((update) => {
 * 			// when the `change` event occurs, re-run any effects that read `this.current`
 * 			const off = on(this.#query, 'change', update);
 *
 * 			// stop listening when all the effects are destroyed
 * 			return () => off();
 * 		});
 * 	}
 *
 * 	get current() {
 * 		// This makes the getter reactive, if read in an effect
 * 		this.#subscribe();
 *
 * 		// Return the current state of the query, whether or not we're in an effect
 * 		return this.#query.matches;
 * 	}
 * }
 * ```
 * @param {(update: () => void) => (() => void) | void} start
 * @since 5.7.0
 */
function createSubscriber(start) {
	let subscribers = 0;
	let version = sources_source(0);
	/** @type {(() => void) | void} */
	let stop;

	if ((/* inlined export ["default"] */false)) {
		create_subscriber_tag(version, 'createSubscriber version');
	}

	return () => {
		if (effects_effect_tracking()) {
			runtime_get(version);

			render_effect(() => {
				if (subscribers === 0) {
					stop = runtime_untrack(() => start(() => increment(version)));
				}

				subscribers += 1;

				return () => {
					queue_micro_task(() => {
						// Only count down after a microtask, else we would reach 0 before our own render effect reruns,
						// but reach 1 again when the tick callback of the prior teardown runs. That would mean we
						// re-subscribe unnecessarily and create a memory leak because the old subscription is never cleaned up.
						subscribers -= 1;

						if (subscribers === 0) {
							stop?.();
							stop = undefined;
							// Increment the version to ensure any dependent deriveds are marked dirty when the subscription is picked up again later.
							// If we didn't do this then the comparison of write versions would determine that the derived has a later version than
							// the subscriber, and it would not be re-run.
							increment(version);
						}
					});
				};
			});
		}
	};
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
/* unused harmony import specifier */ var boundary_active_effect;
/* unused harmony import specifier */ var boundary_e;
/* unused harmony import specifier */ var boundary_tag;
/** @import { Effect, Source, TemplateNode, } from '#client' */




















/**
 * @typedef {{
 * 	 onerror?: ((error: unknown, reset: () => void) => void) | null;
 *   failed?: ((anchor: Node, error: () => unknown, reset: () => () => void) => void) | null;
 *   pending?: ((anchor: Node) => void) | null;
 * }} BoundaryProps
 */

var flags = (/* inlined export .EFFECT_TRANSPARENT */65536) | (/* inlined export .EFFECT_PRESERVED */524288);

/**
 * @param {TemplateNode} node
 * @param {BoundaryProps} props
 * @param {((anchor: Node) => void)} children
 * @param {((error: unknown) => unknown) | undefined} [transform_error]
 * @returns {void}
 */
function boundary(node, props, children, transform_error) {
	new Boundary(node, props, children, transform_error);
}

class Boundary {
	/** @type {Boundary | null} */
	parent;

	is_pending = false;

	/**
	 * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
	 * Inherited from parent boundary, or defaults to identity.
	 * @type {(error: unknown) => unknown}
	 */
	transform_error;

	/** @type {TemplateNode} */
	#anchor;

	/** @type {TemplateNode | null} */
	#hydrate_open = hydrating ? hydrate_node : null;

	/** @type {BoundaryProps} */
	#props;

	/** @type {((anchor: Node) => void)} */
	#children;

	/** @type {Effect} */
	#effect;

	/** @type {Effect | null} */
	#main_effect = null;

	/** @type {Effect | null} */
	#pending_effect = null;

	/** @type {Effect | null} */
	#failed_effect = null;

	/** @type {DocumentFragment | null} */
	#offscreen_fragment = null;

	#local_pending_count = 0;
	#pending_count_update_queued = false;

	/**
	 * User effects created inside this boundary. They will run when the boundary is revealed
	 * @type {Effect[]}
	 */
	#effects = [];

	/**
	 * Async effects that are currently in flight, grouped by the batch that started them.
	 * A speculative fork's work must not hold up the real world's boundary.
	 * @type {Map<Batch, Map<Effect, number>>}
	 */
	#pending = new Map();

	/**
	 * A source containing the number of pending async deriveds/expressions.
	 * Only created if `$effect.pending()` is used inside the boundary,
	 * otherwise updating the source results in needless `Batch.ensure()`
	 * calls followed by no-op flushes
	 * @type {Source<number> | null}
	 */
	#effect_pending = null;

	#effect_pending_subscriber = createSubscriber(() => {
		this.#effect_pending = sources_source(this.#local_pending_count);

		if ((/* inlined export ["default"] */false)) {
			boundary_tag(this.#effect_pending, '$effect.pending()');
		}

		return () => {
			this.#effect_pending = null;
		};
	});

	/**
	 * @param {TemplateNode} node
	 * @param {BoundaryProps} props
	 * @param {((anchor: Node) => void)} children
	 * @param {((error: unknown) => unknown) | undefined} [transform_error]
	 */
	constructor(node, props, children, transform_error) {
		this.#anchor = node;
		this.#props = props;

		this.#children = (anchor) => {
			var effect = /** @type {Effect} */ (runtime_active_effect);

			effect.b = this;
			effect.f |= (/* inlined export .BOUNDARY_EFFECT */128);

			children(anchor);
		};

		this.parent = /** @type {Effect} */ (runtime_active_effect).b;

		// Inherit transform_error from parent boundary, or use the provided one, or default to identity
		this.transform_error = transform_error ?? this.parent?.transform_error ?? ((e) => e);

		this.#effect = block(() => {
			if (hydrating) {
				const comment_data = read_hydration_instruction(
					/** @type {TemplateNode} */ (this.#hydrate_open)
				);
				hydrate_next();

				const server_rendered_pending = comment_data === (/* inlined export .HYDRATION_START_ELSE */"[!");
				const server_rendered_failed = comment_data.startsWith((/* inlined export .HYDRATION_START_FAILED */"[?"));

				if (server_rendered_failed) {
					// Server rendered the failed snippet - hydrate it.
					// The serialized error is embedded in the comment: <!--[?<json>-->
					const serialized_error = JSON.parse(comment_data.slice((/* inlined export .HYDRATION_START_FAILED */"[?").length));
					this.#hydrate_failed_content(serialized_error);
				} else if (server_rendered_pending) {
					this.#hydrate_pending_content();
				} else {
					this.#hydrate_resolved_content();
				}
			} else {
				this.#render();
			}
		}, flags);

		if (hydrating) {
			this.#anchor = hydrate_node;
		}
	}

	#hydrate_resolved_content() {
		try {
			this.#main_effect = branch(() => this.#children(this.#anchor));
		} catch (error) {
			this.error(error);
		}
	}

	/**
	 * @param {unknown} error The deserialized error from the server's hydration comment
	 */
	#hydrate_failed_content(error) {
		const failed = this.#props.failed;
		const { reset, invoke_onerror } = this.#create_reset(error);

		// `onerror` may mutate state, which is disallowed while hydrating
		queue_micro_task(invoke_onerror);

		if (!failed) return;

		this.#failed_effect = branch(() => {
			failed(
				this.#anchor,
				() => error,
				() => reset
			);
		});
	}

	/**
	 * Creates the `reset` function for a failed boundary, along with a function
	 * that invokes `onerror` with it (if provided)
	 * @param {unknown} error
	 * @returns {{ reset: () => void, invoke_onerror: () => void }}
	 */
	#create_reset(error) {
		var did_reset = false;
		var calling_on_error = false;

		const reset = () => {
			if (this.#is_destroyed()) return;

			if (did_reset) {
				svelte_boundary_reset_noop();
				return;
			}

			did_reset = true;

			if (calling_on_error) {
				svelte_boundary_reset_onerror();
			}

			if (this.#failed_effect !== null) {
				pause_effect(this.#failed_effect, () => {
					this.#failed_effect = null;
				});
			}

			this.#run(() => {
				this.#render();
			});
		};

		const invoke_onerror = () => {
			if (this.#is_destroyed()) return;

			try {
				calling_on_error = true;
				this.#props.onerror?.(error, reset);
				calling_on_error = false;
			} catch (err) {
				error_handling_invoke_error_boundary(err, this.#effect && this.#effect.parent);
			}
		};

		return { reset, invoke_onerror };
	}

	#is_destroyed() {
		return (this.#effect.f & ((/* inlined export .DESTROYED */16384) | DESTROYING)) !== 0;
	}

	#hydrate_pending_content() {
		const pending = this.#props.pending;
		if (!pending) return;

		this.is_pending = true;
		this.#pending_effect = branch(() => pending(this.#anchor));

		queue_micro_task(() => {
			if (this.#is_destroyed()) return;

			var previous_renderer = custom_renderers_flag ? push_renderer(this.#effect.r) : null;

			try {
				var fragment = (this.#offscreen_fragment = create_fragment());
				var anchor = create_anchor();

				append_child(fragment, anchor);

				this.#main_effect = this.#run(() => {
					try {
						return branch(() => this.#children(anchor));
					} catch (error) {
						try {
							this.error(error);
						} catch (error) {
							error_handling_invoke_error_boundary(error, this.#effect.parent);
						}

						return null;
					}
				});

				if (this.#main_effect !== null && this.#pending.size === 0) {
					this.is_pending = false;
					insert_before(this.#anchor, fragment);
					this.#offscreen_fragment = null;

					pause_effect(/** @type {Effect} */ (this.#pending_effect), () => {
						this.#pending_effect = null;
					});
				}
			} finally {
				if (custom_renderers_flag) pop_renderer(previous_renderer);
			}
		});
	}

	#render() {
		try {
			this.is_pending = this.has_pending_snippet();
			this.#local_pending_count = 0;

			this.#main_effect = branch(() => {
				this.#children(this.#anchor);
			});

			if (this.#pending.size === 0) {
				this.is_pending = false;
			} else {
				const pending = this.#props.pending;

				if (pending) {
					var fragment = (this.#offscreen_fragment = create_fragment());
					move_effect(this.#main_effect, fragment);

					this.#pending_effect = branch(() => pending(this.#anchor));
				}
			}
		} catch (error) {
			this.error(error);
		}
	}

	/**
	 * Defer an effect inside a pending boundary until the boundary resolves
	 * @param {Effect} effect
	 */
	defer_effect(effect) {
		this.#effects.push(effect);
	}

	has_pending_snippet() {
		return !!this.#props.pending;
	}

	/**
	 * @template T
	 * @param {() => T} fn
	 */
	#run(fn) {
		var previous_effect = runtime_active_effect;
		var previous_reaction = runtime_active_reaction;
		var previous_ctx = component_context;

		set_active_effect(this.#effect);
		set_active_reaction(this.#effect);
		set_component_context(this.#effect.ctx);

		var previous_renderer = custom_renderers_flag ? push_renderer(this.#effect.r) : null;

		try {
			Batch.ensure();
			return fn();
		} finally {
			set_active_effect(previous_effect);
			set_active_reaction(previous_reaction);
			set_component_context(previous_ctx);
			if (custom_renderers_flag) pop_renderer(previous_renderer);
		}
	}

	/**
	 * @param {Batch} batch
	 */
	is_ready(batch) {
		if (batch.is_fork && this.#pending.size > 0) {
			return false;
		}

		for (const [owner, pending] of this.#pending) {
			if (owner.is_fork) continue;

			for (const effect of pending.keys()) {
				if (batch.is_blocked_by(effect, this.#main_effect)) {
					return false;
				}
			}
		}

		return true;
	}

	/**
	 * @param {Effect[]} effects
	 */
	reveal(effects) {
		this.is_pending = false;

		// Add any deferred effects to the batch's effect queue
		for (const effect of this.#effects) {
			set_signal_status(effect, (/* inlined export .DIRTY */2048));
			effects.push(effect);
		}

		this.#effects.length = 0;

		if (this.#pending_effect) {
			pause_effect(this.#pending_effect, () => {
				this.#pending_effect = null;
			});
		}

		if (this.#offscreen_fragment) {
			var previous_renderer = custom_renderers_flag ? push_renderer(this.#effect.r) : null;

			try {
				insert_before(this.#anchor, this.#offscreen_fragment);
				this.#offscreen_fragment = null;
			} finally {
				if (custom_renderers_flag) pop_renderer(previous_renderer);
			}
		}
	}

	/**
	 * @param {Effect} effect
	 * @param {Batch} batch
	 */
	increment(effect, batch) {
		var pending = this.#pending.get(batch);

		if (pending === undefined) {
			this.#pending.set(batch, (pending = new Map()));
		}

		var count = pending.get(effect) ?? 0;
		pending.set(effect, count + 1);
	}

	/**
	 * @param {Effect} effect
	 * @param {Batch} batch
	 */
	decrement(effect, batch) {
		var pending = /** @type {Map<Effect, number>} */ (this.#pending.get(batch));
		var count = /** @type {number} */ (pending.get(effect));

		if (count === 1) {
			pending.delete(effect);

			if (pending.size === 0) {
				this.#pending.delete(batch);
			}

			// The remaining work may belong to speculative forks. Check again in a normal batch,
			// after the result's batch has flushed, so that we reveal committed content and run
			// deferred effects in the same view.
			queue_micro_task(() => {
				if (this.is_pending && !this.#is_destroyed()) {
					Batch.ensure().schedule(this.#effect, (/* inlined export .MAYBE_DIRTY */4096));
				}
			});
		} else {
			pending.set(effect, count - 1);
		}
	}

	/**
	 * Update the source that powers `$effect.pending()` inside this boundary.
	 * Do not call from inside the class
	 * @param {1 | -1} d
	 */
	update_effect_pending(d) {
		this.#local_pending_count += d;

		if (!this.#effect_pending || this.#pending_count_update_queued) return;
		this.#pending_count_update_queued = true;

		queue_micro_task(() => {
			this.#pending_count_update_queued = false;
			if (this.#effect_pending) {
				internal_set(this.#effect_pending, this.#local_pending_count);
			}
		});
	}

	get_effect_pending() {
		this.#effect_pending_subscriber();
		return runtime_get(/** @type {Source<number>} */ (this.#effect_pending));
	}

	/** @param {unknown} error */
	error(error) {
		if (error === HYDRATION_ERROR) {
			throw error;
		}

		// If we have nothing to capture the error, or if we hit an error while
		// rendering the fallback, re-throw for another boundary to handle
		if (!this.#props.onerror && !this.#props.failed) {
			throw error;
		}

		if (batch_current_batch?.is_fork) {
			if (this.#main_effect) batch_current_batch.skip_effect(this.#main_effect);
			if (this.#pending_effect) batch_current_batch.skip_effect(this.#pending_effect);
			if (this.#failed_effect) batch_current_batch.skip_effect(this.#failed_effect);

			batch_current_batch.oncommit(() => {
				if (!this.#is_destroyed()) this.#handle_error(error);
			});
		} else {
			this.#handle_error(error);
		}
	}

	/**
	 * @param {unknown} error
	 */
	#handle_error(error) {
		if (this.#main_effect) {
			destroy_effect(this.#main_effect);
			this.#main_effect = null;
		}

		if (this.#pending_effect) {
			destroy_effect(this.#pending_effect);
			this.#pending_effect = null;
		}

		if (this.#failed_effect) {
			destroy_effect(this.#failed_effect);
			this.#failed_effect = null;
		}

		if (hydrating) {
			set_hydrate_node(/** @type {TemplateNode} */ (this.#hydrate_open));
			next();
			set_hydrate_node(skip_nodes());
		}

		let failed = this.#props.failed;

		/** @param {unknown} transformed_error */
		const handle_error_result = (transformed_error) => {
			if (this.#is_destroyed()) return;

			const { reset, invoke_onerror } = this.#create_reset(transformed_error);

			invoke_onerror();

			if (failed && !this.#is_destroyed()) {
				this.#failed_effect = this.#run(() => {
					try {
						return branch(() => {
							// errors in `failed` snippets cause the boundary to error again
							// TODO Svelte 6: revisit this decision, most likely better to go to parent boundary instead
							var effect = /** @type {Effect} */ (runtime_active_effect);

							effect.b = this;
							effect.f |= (/* inlined export .BOUNDARY_EFFECT */128);

							failed(
								this.#anchor,
								() => transformed_error,
								() => reset
							);
						});
					} catch (error) {
						error_handling_invoke_error_boundary(error, /** @type {Effect} */ (this.#effect.parent));
						return null;
					}
				});
			}
		};

		queue_micro_task(() => {
			if (this.#is_destroyed()) return;

			// Run the error through the API-level transformError transform (e.g. SvelteKit's handleError)
			/** @type {unknown} */
			var result;
			try {
				result = this.transform_error(error);
			} catch (e) {
				error_handling_invoke_error_boundary(e, this.#effect && this.#effect.parent);
				return;
			}

			if (
				result !== null &&
				typeof result === 'object' &&
				typeof (/** @type {any} */ (result).then) === 'function'
			) {
				// transformError returned a Promise — wait for it
				/** @type {any} */ (result).then(
					handle_error_result,
					/** @param {unknown} e */
					(e) => error_handling_invoke_error_boundary(e, this.#effect && this.#effect.parent)
				);
			} else {
				// Synchronous result — handle immediately
				handle_error_result(result);
			}
		});
	}
}

function pending() {
	if (boundary_active_effect === null) {
		boundary_e.effect_pending_outside_reaction();
	}

	var boundary = boundary_active_effect.b;

	if (boundary === null) {
		return 0; // TODO eventually we will need this to be global
	}

	return boundary.get_effect_pending();
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/render.js
/* unused harmony import specifier */ var render_w;
/** @import { ComponentContext, Effect, EffectNodes, TemplateNode } from '#client' */
/** @import { Component, ComponentType, SvelteComponent, MountOptions } from '../../index.js' */
/** @import { Renderer } from './custom-renderer/types.js' */

















/**
 * This is normally true — block effects should run their intro transitions —
 * but is false during hydration (unless `options.intro` is `true`) and
 * when creating the children of a `<svelte:element>` that just changed tag
 */
let should_intro = true;

/** @param {boolean} value */
function set_should_intro(value) {
	should_intro = value;
}

/**
 * @param {Element} text
 * @param {string} value
 * @returns {void}
 */
function set_text(text, value) {
	// For objects, we apply string coercion (which might make things like $state array references in the template reactive) before diffing
	var str = value == null ? '' : typeof value === 'object' ? `${value}` : value;
	// prettier-ignore
	if (str !== (/** @type {any} */ (text)[TEXT_CACHE] ??= get_node_value(text))) {
		/** @type {any} */ (text)[TEXT_CACHE] = str;
		set_node_value(text, `${str}`);
	}
}

/**
 * Mounts a component to the given target and returns the exports and potentially the props (if compiled with `accessors: true`) of the component.
 * Transitions will play during the initial render unless the `intro` option is set to `false`.
 *
 * @template {Record<string, any>} Props
 * @template {Record<string, any>} Exports
 * @template [Renderer=undefined]
 * @param {ComponentType<SvelteComponent<Props>> | Component<Props, Exports, any>} component
 * @param {MountOptions<Props, Renderer>} options
 * @returns {Exports}
 */
function mount(component, options) {
	return _mount(component, options);
}

/**
 * Hydrates a component on the given target and returns the exports and potentially the props (if compiled with `accessors: true`) of the component
 *
 * @template {Record<string, any>} Props
 * @template {Record<string, any>} Exports
 * @template [Renderer=undefined]
 * @param {ComponentType<SvelteComponent<Props>> | Component<Props, Exports, any>} component
 * @param {{} extends Props ? {
 * 		target: Document | Element | ShadowRoot;
 * 		props?: Props;
 * 		events?: Record<string, (e: any) => any>;
 *  	context?: Map<any, any>;
 * 		intro?: boolean;
 * 		recover?: boolean;
 *		transformError?: (error: unknown) => unknown;
 * 	} : {
 * 		target: Document | Element | ShadowRoot;
 * 		props: Props;
 * 		events?: Record<string, (e: any) => any>;
 *  	context?: Map<any, any>;
 * 		intro?: boolean;
 * 		recover?: boolean;
 *		transformError?: (error: unknown) => unknown;
 * 	}} options
 * @returns {Exports}
 */
// `Renderer` is unused, but the type parameters need to match `mount`'s,
// otherwise a `hydrate | mount` union isn't callable
function hydrate(component, options) {
	options.intro = options.intro ?? false;
	const target = options.target;
	const was_hydrating = hydrating;
	const previous_hydrate_node = hydrate_node;

	try {
		var anchor = get_first_child(target);

		while (
			anchor &&
			(node_type(anchor) !== (/* inlined export .COMMENT_NODE */8) || get_node_value(anchor) !== (/* inlined export .HYDRATION_START */"["))
		) {
			anchor = get_next_sibling(anchor);
		}

		if (!anchor) {
			throw HYDRATION_ERROR;
		}

		set_hydrating(true);
		set_hydrate_node(/** @type {Comment} */ (anchor));

		const instance = _mount(component, { ...options, anchor });

		// The server rendered the hydrated DOM with the state that hydration ran with (set before `hydrate()`,
		// or while hydrating, e.g. by lazily initialized state), so that state is the real world from now on.
		// This is what happens when mounting, too, where the batch commits right away because the root boundary
		// is pending. Otherwise, while the hydration batch waits for async work, other batches' views would undo
		// those writes — e.g. that of a pending boundary's content, which renders in a batch of its own
		if (async_mode_flag && batch_current_batch !== null) {
			batch_current_batch.commit_writes();
		}

		set_hydrating(false);

		return /**  @type {Exports} */ (instance);
	} catch (error) {
		// re-throw Svelte errors - they are certainly not related to hydration
		if (
			error instanceof Error &&
			error.message.split('\n').some((line) => line.startsWith('https://svelte.dev/e/'))
		) {
			throw error;
		}
		if (error !== HYDRATION_ERROR) {
			// eslint-disable-next-line no-console
			console.warn('Failed to hydrate: ', error);
		}

		if (options.recover === false) {
			hydration_failed();
		}

		clear_text_content(target);

		set_hydrating(false);
		return mount(component, options);
	} finally {
		set_hydrating(was_hydrating);
		set_hydrate_node(previous_hydrate_node);
	}
}

/**
 * @template {Record<string, any>} Exports
 * @param {ComponentType<SvelteComponent<any>> | Component<any>} Component
 * @param {MountOptions<any, any> & { renderer?: Renderer }} options
 * @returns {Exports}
 */
function _mount(Component, options) {
	if (custom_renderers_flag && options.renderer) {
		var previous_renderer = push_renderer(options.renderer);

		try {
			return _mount_inner(Component, options);
		} finally {
			pop_renderer(previous_renderer);
		}
	}

	return _mount_inner(Component, options);
}

/**
 * @template {Record<string, any>} Exports
 * @param {ComponentType<SvelteComponent<any>> | Component<any>} Component
 * @param {MountOptions<any, any> & { renderer?: Renderer }} options
 * @returns {Exports}
 */
function _mount_inner(
	Component,
	{ target, anchor, props = {}, events, context, intro = true, transformError, renderer }
) {
	/** @type {Exports} */
	// @ts-expect-error will be defined because the render effect runs synchronously
	var component = undefined;

	var unmount = component_root(() => {
		var anchor_node =
			anchor ?? /** @type {Text} */ (append_child(/** @type {Node} */ (target), create_anchor()));

		boundary(
			/** @type {TemplateNode} */ (anchor_node),
			{
				pending: () => {}
			},
			(anchor_node) => {
				push({});
				var ctx = /** @type {ComponentContext} */ (component_context);
				if (context) ctx.c = context;

				if (events) {
					// We can't spread the object or else we'd lose the state proxy stuff, if it is one
					/** @type {any} */ (props).$$events = events;
				}

				if (hydrating) {
					assign_nodes(/** @type {TemplateNode} */ (anchor_node), null);
				}

				should_intro = intro;
				// @ts-expect-error the public typings are not what the actual function looks like
				component = Component(anchor_node, props) || mark_as_component();
				should_intro = true;

				if (hydrating) {
					/** @type {Effect & { nodes: EffectNodes }} */ (runtime_active_effect).nodes.end = hydrate_node;

					if (
						hydrate_node === null ||
						node_type(hydrate_node) !== (/* inlined export .COMMENT_NODE */8) ||
						get_node_value(hydrate_node) !== (/* inlined export .HYDRATION_END */"]")
					) {
						hydration_mismatch();
						throw HYDRATION_ERROR;
					}
				}

				pop();
			},
			transformError
		);

		// Setup event delegation _after_ component is mounted - if an error would happen during mount, it would otherwise not be cleaned up.
		// When mounting with a custom renderer the target isn't a DOM node; any DOM content inside it is rendered
		// into DOM containers that become delegation roots themselves (see `cross`)
		var stop_listening = renderer
			? null
			: listen_to_delegated_events(/** @type {EventTarget} */ (target));

		return () => {
			stop_listening?.();

			if (anchor_node !== anchor) {
				var parent = get_parent_node(/** @type {Node} */ (anchor_node));
				if (parent) remove_child(parent, /** @type {ChildNode} */ (anchor_node));
			}
		};
	});

	mounted_components.set(component, unmount);
	return component;
}

/**
 * References of the components that were mounted or hydrated.
 * Uses a `WeakMap` to avoid memory leaks.
 */
let mounted_components = new WeakMap();

/**
 * Unmounts a component that was previously mounted using `mount` or `hydrate`.
 *
 * Since 5.13.0, if `options.outro` is `true`, [transitions](https://svelte.dev/docs/svelte/transition) will play before the component is removed from the DOM.
 *
 * Returns a `Promise` that resolves after transitions have completed if `options.outro` is true, or immediately otherwise (prior to 5.13.0, returns `void`).
 *
 * ```js
 * import { mount, unmount } from 'svelte';
 * import App from './App.svelte';
 *
 * const app = mount(App, { target: document.body });
 *
 * // later...
 * unmount(app, { outro: true });
 * ```
 * @param {Record<string, any>} component
 * @param {{ outro?: boolean }} [options]
 * @returns {Promise<void>}
 */
function unmount(component, options) {
	const fn = mounted_components.get(component);

	if (fn) {
		mounted_components.delete(component);
		return fn(options);
	}

	if ((/* inlined export ["default"] */false)) {
		render_w.lifecycle_double_unmount();
	}

	return Promise.resolve();
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/hmr.js
/* unused harmony import specifier */ var hmr_FILENAME;
/* unused harmony import specifier */ var hmr_HMR;
/* unused harmony import specifier */ var hmr_HMR_ANCHOR;
/* unused harmony import specifier */ var hmr_hydrating;
/* unused harmony import specifier */ var hmr_hydrate_node;
/* unused harmony import specifier */ var hmr_block;
/* unused harmony import specifier */ var hmr_destroy_effect;
/* unused harmony import specifier */ var hmr_branch;
/* unused harmony import specifier */ var hmr_source;
/* unused harmony import specifier */ var hmr_set;
/* unused harmony import specifier */ var hmr_set_should_intro;
/* unused harmony import specifier */ var hmr_get;
/* unused harmony import specifier */ var hmr_active_effect;
/** @import { Effect, TemplateNode } from '#client' */








/**
 * @template {(anchor: Comment, props: any) => any} Component
 * @param {Component} fn
 */
function hmr(fn) {
	const current = hmr_source(fn);

	/**
	 * @param {TemplateNode} initial_anchor
	 * @param {any} props
	 */
	function wrapper(initial_anchor, props) {
		let component = {};
		let instance = {};

		/** @type {Effect} */
		let effect;

		let ran = false;
		let anchor = initial_anchor;

		hmr_block(() => {
			if (component === (component = hmr_get(current))) {
				return;
			}

			if (effect) {
				// @ts-ignore
				for (var k in instance) delete instance[k];
				hmr_destroy_effect(effect);
			}

			effect = hmr_branch(() => {
				anchor = /** @type {any} */ (anchor)[hmr_HMR_ANCHOR] ?? anchor;

				// when the component is invalidated, replace it without transitions
				if (ran) hmr_set_should_intro(false);

				// preserve getters/setters
				var result =
					// @ts-expect-error
					new.target ? new component(anchor, props) : component(anchor, props);
				// a component is not guaranteed to return something and we can't invoke getOwnPropertyDescriptors on undefined
				if (result) {
					Object.defineProperties(instance, Object.getOwnPropertyDescriptors(result));
				}

				if (ran) hmr_set_should_intro(true);
			});

			// Forward the start/end DOM nodes from the inner effect to the outer active effect
			// which would get them if the HMR wrapper wasn't there. Do this inside the block not
			// outside so that HMR updates to the component will also update the nodes on the
			// active effect. We copy only start/end, not the full nodes object, so that
			// pause_children does not collect transitions from both effects and fire outroend twice.
			var inner_nodes = effect.nodes;
			if (inner_nodes) {
				var ae = /** @type {Effect} */ (hmr_active_effect);
				if (ae.nodes) {
					ae.nodes.start = inner_nodes.start;
					ae.nodes.end = inner_nodes.end;
				} else {
					ae.nodes = { start: inner_nodes.start, end: inner_nodes.end, a: null, t: null };
				}
			}
		}, (/* inlined export .EFFECT_TRANSPARENT */65536));

		ran = true;

		if (hmr_hydrating) {
			anchor = hmr_hydrate_node;
		}

		return instance;
	}

	// @ts-expect-error
	wrapper[hmr_FILENAME] = fn[hmr_FILENAME];

	// @ts-ignore
	wrapper[hmr_HMR] = {
		fn,
		current,
		update: (/** @type {any} */ incoming) => {
			// This logic ensures that the first version of the component is the one
			// whose update function and therefore block effect is preserved across updates.
			// If we don't do this dance and instead just use `incoming` as the new component
			// and then update, we'll create an ever-growing stack of block effects.

			// Trigger the original block effect
			hmr_set(wrapper[hmr_HMR].current, incoming[hmr_HMR].fn);

			// Replace the incoming source with the original one
			incoming[hmr_HMR].current = wrapper[hmr_HMR].current;
		}
	};

	return wrapper;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/ownership.js
/* unused harmony import specifier */ var ownership_get_descriptor;
/* unused harmony import specifier */ var ownership_STATE_SYMBOL;
/* unused harmony import specifier */ var ownership_LEGACY_PROPS;
/* unused harmony import specifier */ var ownership_FILENAME;
/* unused harmony import specifier */ var ownership_component_context;
/* unused harmony import specifier */ var ownership_w;
/* unused harmony import specifier */ var ownership_sanitize_location;
/** @typedef {{ file: string, line: number, column: number }} Location */








/**
 * Sets up a validator that
 * - traverses the path of a prop to find out if it is allowed to be mutated
 * - checks that the binding chain is not interrupted
 * @param {Record<string, any>} props
 */
function create_ownership_validator(props) {
	const component = ownership_component_context?.function;
	const parent = ownership_component_context?.p?.function;

	return {
		/**
		 * @param {string} prop
		 * @param {any[]} path
		 * @param {any} result
		 * @param {number} line
		 * @param {number} column
		 */
		mutation: (prop, path, result, line, column) => {
			const name = path[0];
			if (is_bound_or_unset(props, name) || !parent) {
				return result;
			}

			/** @type {any} */
			let value = props;

			for (let i = 0; i < path.length - 1; i++) {
				value = value[path[i]];
				if (!value?.[ownership_STATE_SYMBOL]) {
					return result;
				}
			}

			const location = ownership_sanitize_location(`${component[ownership_FILENAME]}:${line}:${column}`);

			ownership_w.ownership_invalid_mutation(name, location, prop, parent[ownership_FILENAME]);

			return result;
		},
		/**
		 * @param {any} key
		 * @param {any} child_component
		 * @param {() => any} value
		 */
		binding: (key, child_component, value) => {
			if (!is_bound_or_unset(props, key) && parent && value()?.[ownership_STATE_SYMBOL]) {
				ownership_w.ownership_invalid_binding(
					component[ownership_FILENAME],
					key,
					child_component[ownership_FILENAME],
					parent[ownership_FILENAME]
				);
			}
		}
	};
}

/**
 * @param {Record<string, any>} props
 * @param {string} prop_name
 */
function is_bound_or_unset(props, prop_name) {
	// Can be the case when someone does `mount(Component, props)` with `let props = $state({...})`
	// or `createClassComponent(Component, props)`
	const is_entry_props = ownership_STATE_SYMBOL in props || ownership_LEGACY_PROPS in props;
	return (
		!!ownership_get_descriptor(props, prop_name)?.set ||
		(is_entry_props && prop_name in props) ||
		!(prop_name in props)
	);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/legacy.js
/* unused harmony import specifier */ var legacy_e;
/* unused harmony import specifier */ var legacy_component_context;
/* unused harmony import specifier */ var legacy_FILENAME;




/** @param {Function & { [FILENAME]: string }} target */
function check_target(target) {
	if (target) {
		legacy_e.component_api_invalid_new(target[legacy_FILENAME] ?? 'a component', target.name);
	}
}

function legacy_api() {
	const component = legacy_component_context?.function;

	/** @param {string} method */
	function error(method) {
		legacy_e.component_api_changed(method, component[legacy_FILENAME]);
	}

	return {
		$destroy: () => error('$destroy()'),
		$on: () => error('$on(...)'),
		$set: () => error('$set(...)')
	};
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/inspect.js
/* unused harmony import specifier */ var inspect_UNINITIALIZED;
/* unused harmony import specifier */ var inspect_snapshot;
/* unused harmony import specifier */ var inspect_validate_effect;
/* unused harmony import specifier */ var inspect_eager_effect;
/* unused harmony import specifier */ var inspect_render_effect;
/* unused harmony import specifier */ var inspect_untrack;
/* unused harmony import specifier */ var inspect_get_error;






/**
 * @param {() => any[]} get_value
 * @param {Function} inspector
 * @param {boolean} show_stack
 */
function inspect(get_value, inspector, show_stack = false) {
	inspect_validate_effect('$inspect');

	let initial = true;
	let error = /** @type {any} */ (inspect_UNINITIALIZED);

	// Inspect effects runs synchronously so that we can capture useful
	// stack traces. As a consequence, reading the value might result
	// in an error (an `$inspect(object.property)` will run before the
	// `{#if object}...{/if}` that contains it)
	inspect_eager_effect(() => {
		error = inspect_UNINITIALIZED;

		try {
			var value = get_value();
		} catch (e) {
			error = e;
			return;
		}

		var snap = inspect_snapshot(value, true, true);
		inspect_untrack(() => {
			if (show_stack) {
				inspector(...snap);

				if (!initial) {
					const stack = inspect_get_error('$inspect(...)');
					if (stack) {
						// eslint-disable-next-line no-console
						console.groupCollapsed('stack trace');
						// eslint-disable-next-line no-console
						console.log(stack);
						// eslint-disable-next-line no-console
						console.groupEnd();
					}
				}
			} else {
				inspector(initial ? 'init' : 'update', ...snap);
			}
		});

		initial = false;
	});

	// If an error occurs, we store it (along with its stack trace).
	// If the render effect subsequently runs, we log the error,
	// but if it doesn't run it's because the `$inspect` was
	// destroyed, meaning we don't need to bother
	inspect_render_effect(() => {
		try {
			// call `get_value` so that this runs alongside the inspect effect
			get_value();
		} catch {
			// ignore
		}

		if (error !== inspect_UNINITIALIZED) {
			// eslint-disable-next-line no-console
			console.error(error);
			error = inspect_UNINITIALIZED;
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/async.js
/* unused harmony import specifier */ var async_flatten;
/* unused harmony import specifier */ var async_get;
/* unused harmony import specifier */ var async_hydrating;
/* unused harmony import specifier */ var async_hydrate_next;
/* unused harmony import specifier */ var async_skip_nodes;
/* unused harmony import specifier */ var async_set_hydrate_node;
/* unused harmony import specifier */ var async_hydrate_node;
/* unused harmony import specifier */ var async_set_hydrating;
/* unused harmony import specifier */ var async_assign_nodes;
/** @import { TemplateNode, Value } from '#client' */
/** @import { Blocker } from '../../reactivity/async.js' */





/**
 * @param {TemplateNode} node
 * @param {Blocker[]} blockers
 * @param {Array<() => Promise<any>>} expressions
 * @param {(anchor: TemplateNode, ...deriveds: Value[]) => void} fn
 */
function async_async(node, blockers = [], expressions = [], fn) {
	var was_hydrating = async_hydrating;
	var end = null;

	if (was_hydrating) {
		async_hydrate_next();
		end = async_skip_nodes(false);
		async_assign_nodes(node, end); // Necessary if this wraps the sole child of a block, else end marker can be wrong
	}

	if (expressions.length === 0 && blockers.every((b) => b.settled)) {
		fn(node);

		// This is necessary because it is not guaranteed that the render function will
		// advance the hydration node to $.async's end marker: it may stop at an inner
		// block's end marker (in case of an inner if block for example), but it also may
		// stop at the correct $.async end marker (in case of component child) - hence
		// we can't just use hydrate_next()
		// TODO this feels indicative of a bug elsewhere; ideally we wouldn't need
		// to double-traverse in the already-resolved case
		if (was_hydrating) {
			async_set_hydrate_node(end);
		}

		return;
	}

	if (was_hydrating) {
		var previous_hydrate_node = async_hydrate_node;
		async_set_hydrate_node(end);
	}

	async_flatten(blockers, [], expressions, (values) => {
		if (was_hydrating) {
			async_set_hydrating(true);
			async_set_hydrate_node(previous_hydrate_node);
		}

		try {
			// get values eagerly to avoid creating blocks if they reject
			for (const d of values) async_get(d);

			fn(node, ...values);
		} finally {
			if (was_hydrating) {
				async_set_hydrating(false);
			}
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/validation.js
/* unused harmony import specifier */ var validation_current_renderer;
/* unused harmony import specifier */ var validation_e;


/**
 * @param {Node} anchor
 * @param {...(()=>any)[]} args
 */
function validate_snippet_args(anchor, ...args) {
	if (!validation_current_renderer && (typeof anchor !== 'object' || !(anchor instanceof Node))) {
		validation_e.invalid_snippet_arguments();
	}

	for (let arg of args) {
		if (typeof arg !== 'function') {
			validation_e.invalid_snippet_arguments();
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/branches.js
/* unused harmony import specifier */ var branches_HMR_ANCHOR;
/* unused harmony import specifier */ var branches_get_last_child;
/** @import { Effect, TemplateNode } from '#client' */
/** @import { Renderer } from '../../custom-renderer/types.js' */
/** @import { Batch } from '../../reactivity/batch.js' */










/**
 * @typedef {{ effect: Effect, fragment: DocumentFragment }} Branch
 */

/**
 * @template Key
 */
class BranchManager {
	/** @type {TemplateNode} */
	anchor;

	/** @type {Map<Batch, Key>} */
	#batches = new Map();

	/**
	 * Map of keys to effects that are currently rendered in the DOM.
	 * These effects are visible and actively part of the document tree.
	 * Example:
	 * ```
	 * {#if condition}
	 * 	foo
	 * {:else}
	 * 	bar
	 * {/if}
	 * ```
	 * Can result in the entries `true->Effect` and `false->Effect`
	 * @type {Map<Key, Effect>}
	 */
	#onscreen = new Map();

	/**
	 * Similar to #onscreen with respect to the keys, but contains branches that are not yet
	 * in the DOM, because their insertion is deferred.
	 * @type {Map<Key, Branch>}
	 */
	#offscreen = new Map();

	/**
	 * Keys of effects that are currently outroing
	 * @type {Set<Key>}
	 */
	#outroing = new Set();

	/**
	 * Whether to pause (i.e. outro) on change, or destroy immediately.
	 * This is necessary for `<svelte:element>`
	 */
	#transition = true;

	/**
	 * The renderer that was active when this BranchManager was created.
	 * Needed so that #commit can push the correct renderer when doing DOM operations
	 * outside of an effect context (e.g. as a batch commit callback).
	 * @type {Renderer | null}
	 */
	#renderer = null;

	/**
	 * @param {TemplateNode} anchor
	 * @param {boolean} transition
	 */
	constructor(anchor, transition = true) {
		this.anchor = anchor;
		this.#transition = transition;
		this.#renderer = current_renderer;
	}

	/**
	 * @param {Batch} batch
	 */
	#commit = (batch) => {
		// if this batch was made obsolete, bail
		if (!this.#batches.has(batch)) return;

		var previous_renderer = custom_renderers_flag ? push_renderer(this.#renderer) : null;

		try {
			var key = /** @type {Key} */ (this.#batches.get(batch));

			var onscreen = this.#onscreen.get(key);

			if (onscreen) {
				// effect is already in the DOM — abort any current outro
				resume_effect(onscreen);
				this.#outroing.delete(key);
			} else {
				// effect is currently offscreen. put it in the DOM
				var offscreen = this.#offscreen.get(key);

				if (offscreen) {
					// effect could have been outro'ed before through a prior batch — resume if necessary
					resume_effect(offscreen.effect);
					this.#onscreen.set(key, offscreen.effect);
					this.#offscreen.delete(key);

					if ((/* inlined export ["default"] */false)) {
						// Tell hmr.js about the anchor it should use for updates,
						// since the initial one will be removed
						/** @type {any} */ (branches_get_last_child(offscreen.fragment))[branches_HMR_ANCHOR] = this.anchor;
					}

					// remove the anchor...
					remove_node(/** @type {ChildNode} */ (get_last_child(offscreen.fragment)));

					// ...and append the fragment
					insert_before(this.anchor, offscreen.fragment);
					onscreen = offscreen.effect;
					onscreen.f &= ~EFFECT_OFFSCREEN;
				}
			}

			// other batches can still commit (in any order), so their selections remain
			this.#discard(batch);

			// outro/destroy all onscreen effects...
			for (const [k, effect] of this.#onscreen) {
				// ...except the one that was just committed
				//    or those that are already outroing (else the transition is aborted and the effect destroyed right away)
				if (k === key || this.#outroing.has(k)) continue;

				const on_destroy = () => {
					const keys = Array.from(this.#batches.values());

					if (keys.includes(k)) {
						// keep the effect offscreen, as another batch will need it
						var fragment = create_fragment();
						move_effect(effect, fragment);

						append_child(fragment, create_anchor()); // TODO can we avoid this?

						this.#offscreen.set(k, { effect, fragment });
					} else {
						destroy_effect(effect);
					}

					this.#outroing.delete(k);
					this.#onscreen.delete(k);
				};

				if (this.#transition || !onscreen) {
					this.#outroing.add(k);
					pause_effect(effect, on_destroy, false);
				} else {
					on_destroy();
				}
			}
		} finally {
			if (custom_renderers_flag) pop_renderer(previous_renderer);
		}
	};

	/**
	 * @param {Batch} batch
	 */
	#discard = (batch) => {
		for (const b of this.#batches.keys()) {
			// (batches that were merged into another one don't select anything anymore)
			if (b === batch || !b.linked) this.#batches.delete(b);
		}

		const keys = Array.from(this.#batches.values());

		for (const [k, branch] of this.#offscreen) {
			if (!keys.includes(k)) {
				destroy_effect(branch.effect);
				this.#offscreen.delete(k);
			}
		}
	};

	/**
	 *
	 * @param {any} key
	 * @param {null | ((target: TemplateNode) => void)} fn
	 */
	ensure(key, fn) {
		var batch = /** @type {Batch} */ (batch_current_batch);
		var defer = should_defer_append();

		if (fn && !this.#onscreen.has(key) && !this.#offscreen.has(key)) {
			if (defer) {
				var fragment = create_fragment();
				var target = create_anchor();

				append_child(fragment, target);

				var effect = branch(() => fn(target));

				// until it is committed, the branch only exists for the batches that select it
				effect.f |= EFFECT_OFFSCREEN;
				batch.unskip_new_effect(effect);

				this.#offscreen.set(key, { effect, fragment });
			} else {
				this.#onscreen.set(
					key,
					branch(() => fn(this.anchor))
				);
			}
		}

		this.#batches.set(batch, key);

		if (defer) {
			for (const [k, effect] of this.#onscreen) {
				if (k === key) {
					batch.unskip_effect(effect);
				} else {
					batch.skip_effect(effect);
				}
			}

			for (const [k, branch] of this.#offscreen) {
				if (k === key) {
					batch.unskip_effect(branch.effect);
				} else {
					batch.skip_effect(branch.effect);
				}
			}

			batch.oncommit(this.#commit);
			batch.ondiscard(this.#discard);
		} else {
			if (hydrating) {
				this.anchor = hydrate_node;
			}

			this.#commit(batch);
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/await.js
/* unused harmony import specifier */ var await_is_promise;
/* unused harmony import specifier */ var await_block;
/* unused harmony import specifier */ var await_source;
/* unused harmony import specifier */ var await_mutable_source;
/* unused harmony import specifier */ var await_internal_set;
/* unused harmony import specifier */ var await_hydrating;
/* unused harmony import specifier */ var await_hydrate_next;
/* unused harmony import specifier */ var await_set_hydrate_node;
/* unused harmony import specifier */ var await_skip_nodes;
/* unused harmony import specifier */ var await_set_hydrating;
/* unused harmony import specifier */ var await_queue_micro_task;
/* unused harmony import specifier */ var await_should_defer_append;
/* unused harmony import specifier */ var await_get_node_value;
/* unused harmony import specifier */ var await_UNINITIALIZED;
/* unused harmony import specifier */ var await_ASYNC;
/* unused harmony import specifier */ var await_is_runes;
/* unused harmony import specifier */ var await_current_batch;
/* unused harmony import specifier */ var await_Batch;
/* unused harmony import specifier */ var await_is_flushing_sync;
/* unused harmony import specifier */ var await_flushSync;
/* unused harmony import specifier */ var await_BranchManager;
/* unused harmony import specifier */ var await_merge_target;
/* unused harmony import specifier */ var await_capture;
/* unused harmony import specifier */ var await_unset_context;
/* unused harmony import specifier */ var await_active_effect;
/* unused harmony import specifier */ var await_invoke_error_boundary;
/** @import { Effect, Source, TemplateNode } from '#client' */
















const PENDING = 0;
const THEN = 1;
const CATCH = 2;

/** @typedef {typeof PENDING | typeof THEN | typeof CATCH} AwaitState */

/**
 * @template V
 * @param {TemplateNode} node
 * @param {(() => any)} get_input
 * @param {null | ((anchor: Node) => void)} pending_fn
 * @param {null | ((anchor: Node, value: Source<V>) => void)} then_fn
 * @param {null | ((anchor: Node, error: unknown) => void)} catch_fn
 * @returns {void}
 */
function await_await_block(node, get_input, pending_fn, then_fn, catch_fn) {
	if (await_hydrating) {
		await_hydrate_next();
	}

	var runes = await_is_runes();

	var v = /** @type {V} */ (await_UNINITIALIZED);
	var value = runes ? await_source(v) : await_mutable_source(v, false, false);
	var error = runes ? await_source(v) : await_mutable_source(v, false, false);

	// like the result of an async expression, the states of a run belong to the batch
	// that holds them: another batch's commit doesn't overwrite them (see `BatchValue#async`)
	value.f |= await_ASYNC;
	error.f |= await_ASYNC;

	if ((/* inlined export ["default"] */false)) {
		value.label = '{#await ...} value';
		error.label = '{#await ...} error';
	}

	var branches = new await_BranchManager(node);

	/** The latest run of the block in the real world */
	var current = {};

	/**
	 * The latest run of the block in each fork that ran it. Once the fork is committed, that's a run of the real
	 * world (and so are its later runs), until a later run in the real world supersedes it (`null`)
	 * @type {Map<Batch, {} | null>}
	 */
	var forks = new Map();

	/** @param {Batch} batch */
	var commit = (batch) => {
		var run = forks.get(batch);
		if (run) current = run;
		forks.delete(batch);
	};

	/** @param {Batch} batch */
	var discard = (batch) => {
		forks.delete(batch);
	};

	/**
	 * @param {{}} run
	 * @param {Batch} batch
	 */
	var is_latest = (run, batch) => {
		if (forks.has(batch)) return forks.get(batch) === run;
		if (run !== current) return false;

		// a fork that was committed since supersedes it
		for (const [b, r] of forks) {
			if (!b.is_fork && r !== null) return false;
		}

		return true;
	};

	/**
	 * The batch that the states of a run in `batch` go into, if they aren't their own batch: the fork, so that they
	 * don't show before it's committed — and once it is, the batch it became, so that they land along with the rest
	 * of its changes while those are pending (its later runs, too: they replace the states it holds)
	 * @param {Batch} batch
	 */
	var owner = (batch) => {
		var target = await_merge_target(batch);
		return forks.has(batch) && target.linked ? target : null;
	};

	await_block(() => {
		var effect = /** @type {Effect} */ (await_active_effect);
		var batch = /** @type {Batch} */ (await_current_batch);
		var input = get_input();
		var run = {};

		// (not the first run, which creates the block for every batch's view, see `should_defer_append`)
		var fork = batch.is_fork && await_should_defer_append();

		if (fork || forks.has(batch)) {
			forks.set(batch, run);
			batch.oncommit(commit);
			batch.ondiscard(discard);
		}

		if (!fork) {
			for (const b of forks.keys()) {
				if (!b.is_fork && b !== batch) forks.set(b, null);
			}

			current = run;
		}

		/** Whether or not there was a hydration mismatch. Needs to be a `let` or else it isn't treeshaken out */
		// @ts-ignore coercing `node` to a `Comment` causes TypeScript and Prettier to fight
		let mismatch =
			await_hydrating && await_is_promise(input) === (await_get_node_value(node) === (/* inlined export .HYDRATION_START_ELSE */"[!"));

		if (mismatch) {
			// Hydration mismatch: remove everything inside the anchor and start fresh
			await_set_hydrate_node(await_skip_nodes());
			await_set_hydrating(false);
		}

		if (await_is_promise(input)) {
			var restore = await_capture();
			var resolved = false;

			/**
			 * @param {(set: (source: Source, value: any) => void) => void} fn
			 */
			const resolve = (fn) => {
				if ((effect.f & (/* inlined export .DESTROYED */16384)) !== 0 || !is_latest(run, batch)) return;

				resolved = true;

				var target = owner(batch);

				if (target !== null) {
					var previous = await_current_batch;
					restore(target);

					try {
						fn((source, v) => /** @type {Batch} */ (target).capture(source, v, source.equals(v)));
					} catch (error) {
						await_invoke_error_boundary(error, effect);
					} finally {
						await_unset_context(false);
						target.flush();
						if (previous?.linked) previous.activate();
					}

					return;
				}

				// We don't want to restore the previous batch here; {#await} blocks don't follow the async logic
				// we have elsewhere, instead pending/resolve/fail states are each their own batch so to speak.
				restore(null);
				// ...but it might still be set here. That means a `save(...)` has restored it — but that batch will
				// likely already have been committed by the time it resolves, and this resolve should be processed
				// in a separate batch. We're not using batch.deactivate()/activate() above because get_input()
				// could write to sources, which would then incorrectly create a new batch or could mess with
				// async_derived expecting a current_batch to exist.
				if (await_current_batch === batch) {
					batch.deactivate();
				}
				// Make sure we have a batch, since the branch manager expects one to exist
				await_Batch.ensure();

				try {
					fn(await_internal_set);
				} catch (error) {
					await_invoke_error_boundary(error, effect);
				} finally {
					await_unset_context(false);

					// without this, the DOM does not update until two ticks after the promise
					// resolves, which is unexpected behaviour (and somewhat irksome to test)
					if (!await_is_flushing_sync) await_flushSync();
				}
			};

			input.then(
				(v) => {
					resolve((set) => {
						set(value, v);
						branches.ensure(THEN, then_fn && ((target) => then_fn(target, value)));
					});
				},
				(e) => {
					resolve((set) => {
						set(error, e);
						branches.ensure(CATCH, catch_fn && ((target) => catch_fn(target, error)));

						if (!catch_fn) {
							// Rethrow the error if no catch block exists
							throw e;
						}
					});
				}
			);

			if (await_hydrating) {
				branches.ensure(PENDING, pending_fn);
			} else {
				// Wait a microtask before checking if we should show the pending state as
				// the promise might have resolved by then
				await_queue_micro_task(() => {
					if (!resolved) {
						resolve(() => {
							branches.ensure(PENDING, pending_fn);
						});
					}
				});
			}
		} else {
			if (owner(batch) === batch) batch.capture(value, input, value.equals(input));
			else await_internal_set(value, input);

			branches.ensure(THEN, then_fn && ((target) => then_fn(target, value)));
		}

		if (mismatch) {
			// continue in hydration mode
			await_set_hydrating(true);
		}
	}, (/* inlined export .EFFECT_PRESERVED */524288)); // states are selected asynchronously: keep the effect even without dependencies
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/if.js
/** @import { TemplateNode } from '#client' */





/**
 * @param {TemplateNode} node
 * @param {(branch: (fn: (anchor: Node) => void, key?: number | false) => void) => void} fn
 * @param {boolean} [elseif] True if this is an `{:else if ...}` block rather than an `{#if ...}`, as that affects which transitions are considered 'local'
 * @returns {void}
 */
function if_block(node, fn, elseif = false) {
	/** @type {TemplateNode | undefined} */
	var marker;
	if (hydrating) {
		marker = hydrate_node;
		hydrate_next();
	}

	var branches = new BranchManager(node);
	var flags = elseif ? (/* inlined export .EFFECT_TRANSPARENT */65536) : 0;

	/**
	 * @param {number | false} key
	 * @param {null | ((anchor: Node) => void)} fn
	 */
	function update_branch(key, fn) {
		if (hydrating) {
			var data = read_hydration_instruction(/** @type {TemplateNode} */ (marker));

			// "[n" = branch n, "[-1" = else
			if (key !== parseInt(data.substring(1))) {
				// Hydration mismatch: remove everything inside the anchor and start fresh.
				// This could happen with `{#if browser}...{/if}`, for example
				var anchor = skip_nodes();

				set_hydrate_node(anchor);
				branches.anchor = anchor;

				set_hydrating(false);
				branches.ensure(key, fn);
				set_hydrating(true);

				return;
			}
		}

		branches.ensure(key, fn);
	}

	block(() => {
		var has_branch = false;

		fn((fn, key = 0) => {
			has_branch = true;
			update_branch(key, fn);
		});

		if (!has_branch) {
			update_branch(-1, null);
		}
	}, flags);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/key.js
/** @import { TemplateNode } from '#client' */





const NAN = Symbol('NaN');

/**
 * @template V
 * @param {TemplateNode} node
 * @param {() => V} get_key
 * @param {(anchor: Node) => TemplateNode | void} render_fn
 * @returns {void}
 */
function key(node, get_key, render_fn) {
	if (hydrating) {
		hydrate_next();
	}

	var branches = new BranchManager(node);

	var legacy = !is_runes();

	block(() => {
		var key = get_key();

		// NaN !== NaN, hence we do this workaround to not trigger remounts unnecessarily
		if (key !== key) {
			key = /** @type {any} */ (NAN);
		}

		// key blocks in Svelte <5 had stupid semantics
		if (legacy && key !== null && typeof key === 'object') {
			key = /** @type {V} */ ({});
		}

		branches.ensure(key, render_fn);
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/attributes.js
/* unused harmony import specifier */ var escape_html;
/* unused harmony import specifier */ var _clsx;
/* unused harmony import specifier */ var attributes_has_own_property;




/**
 * `<div translate={false}>` should be rendered as `<div translate="no">` and _not_
 * `<div translate="false">`, which is equivalent to `<div translate="yes">`. There
 * may be other odd cases that need to be added to this list in future
 * @type {Record<string, Map<any, string>>}
 */
const replacements = {
	translate: new Map([
		[true, 'yes'],
		[false, 'no']
	])
};

/**
 * @template V
 * @param {string} name
 * @param {V} value
 * @param {boolean} [is_boolean]
 * @returns {string}
 */
function attr(name, value, is_boolean = false) {
	// attribute hidden for values other than "until-found" behaves like a boolean attribute
	if (name === 'hidden' && value !== 'until-found') {
		is_boolean = true;
	}
	// `''` is a present boolean attribute, as it is in markup and on the client
	if (value == null || (is_boolean && !value && value !== '')) return '';
	const normalized =
		(attributes_has_own_property.call(replacements, name) && replacements[name].get(value)) || value;
	const assignment = is_boolean ? `=""` : `="${escape_html(normalized, true)}"`;
	return ` ${name}${assignment}`;
}

/**
 * Small wrapper around clsx to preserve Svelte's (weird) handling of falsy values.
 * TODO Svelte 6 revisit this, and likely turn all falsy values into the empty string (what clsx also does)
 * @param  {any} value
 */
function clsx(value) {
	if (typeof value === 'object') {
		return _clsx(value);
	} else {
		return value ?? '';
	}
}

const whitespace = [...' \t\n\r\f\u00a0\u000b\ufeff'];

/**
 * @param {any} value
 * @param {string | null} [hash]
 * @param {Record<string, boolean>} [directives]
 * @returns {string | null}
 */
function to_class(value, hash, directives) {
	var classname = value == null ? '' : '' + value;

	if (hash) {
		classname = classname ? classname + ' ' + hash : hash;
	}

	if (directives) {
		for (var key of Object.keys(directives)) {
			if (directives[key]) {
				classname = classname ? classname + ' ' + key : key;
			} else if (classname.length) {
				var len = key.length;
				var a = 0;

				while ((a = classname.indexOf(key, a)) >= 0) {
					var b = a + len;

					if (
						(a === 0 || whitespace.includes(classname[a - 1])) &&
						(b === classname.length || whitespace.includes(classname[b]))
					) {
						classname = (a === 0 ? '' : classname.substring(0, a)) + classname.substring(b + 1);
					} else {
						a = b;
					}
				}
			}
		}
	}

	return classname === '' ? null : classname;
}

/**
 *
 * @param {Record<string,any>} styles
 * @param {boolean} important
 */
function append_styles(styles, important = false) {
	var separator = important ? ' !important;' : ';';
	var css = '';

	for (var key of Object.keys(styles)) {
		var value = styles[key];
		if (value != null && value !== '') {
			css += ' ' + key + ': ' + value + separator;
		}
	}

	return css;
}

/**
 * @param {string} name
 * @returns {string}
 */
function to_css_name(name) {
	if (name[0] !== '-' || name[1] !== '-') {
		return name.toLowerCase();
	}
	return name;
}

/**
 * @param {any} value
 * @param {Record<string, any> | [Record<string, any>, Record<string, any>]} [styles]
 * @returns {string | null}
 */
function to_style(value, styles) {
	if (styles) {
		var new_style = '';

		/** @type {Record<string,any> | undefined} */
		var normal_styles;

		/** @type {Record<string,any> | undefined} */
		var important_styles;

		if (Array.isArray(styles)) {
			normal_styles = styles[0];
			important_styles = styles[1];
		} else {
			normal_styles = styles;
		}

		if (value) {
			// strip comments; surrounding whitespace is handled by the trims below (which is much faster than doing it through regex)
			value = String(value)
				.replaceAll(/\/\*.*?\*\//g, '')
				.trim();

			/** @type {boolean | '"' | "'"} */
			var in_str = false;
			var in_apo = 0;
			var in_comment = false;

			var reserved_names = [];

			if (normal_styles) {
				reserved_names.push(...Object.keys(normal_styles).map(to_css_name));
			}
			if (important_styles) {
				reserved_names.push(...Object.keys(important_styles).map(to_css_name));
			}

			var start_index = 0;
			var name_index = -1;

			const len = value.length;
			for (var i = 0; i < len; i++) {
				var c = value[i];

				if (in_comment) {
					if (c === '/' && value[i - 1] === '*') {
						in_comment = false;
					}
				} else if (in_str) {
					if (in_str === c) {
						in_str = false;
					}
				} else if (c === '/' && value[i + 1] === '*') {
					in_comment = true;
				} else if (c === '"' || c === "'") {
					in_str = c;
				} else if (c === '(') {
					in_apo++;
				} else if (c === ')') {
					in_apo--;
				}

				if (!in_comment && in_str === false && in_apo === 0) {
					if (c === ':' && name_index === -1) {
						name_index = i;
					} else if (c === ';' || i === len - 1) {
						if (name_index !== -1) {
							var name = to_css_name(value.substring(start_index, name_index).trim());

							if (!reserved_names.includes(name)) {
								if (c !== ';') {
									i++;
								}

								var property = value.substring(start_index, i).trim();
								new_style += ' ' + property + ';';
							}
						}

						start_index = i + 1;
						name_index = -1;
					}
				}
			}
		}

		if (normal_styles) {
			new_style += append_styles(normal_styles);
		}

		if (important_styles) {
			new_style += append_styles(important_styles, true);
		}

		new_style = new_style.trim();
		return new_style === '' ? null : new_style;
	}

	return value == null ? null : String(value);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/css-props.js
/* unused harmony import specifier */ var css_props_render_effect;
/* unused harmony import specifier */ var css_props_hydrating;
/* unused harmony import specifier */ var css_props_set_hydrate_node;
/* unused harmony import specifier */ var css_props_get_first_child;
/* unused harmony import specifier */ var css_props_get_attribute;
/* unused harmony import specifier */ var css_props_remove_attribute;
/* unused harmony import specifier */ var css_props_set_css_text;
/* unused harmony import specifier */ var css_props_style_remove_property;
/* unused harmony import specifier */ var css_props_style_set_property;
/* unused harmony import specifier */ var css_props_to_style;
/* unused harmony import specifier */ var css_props_custom_renderers_flag;
/* unused harmony import specifier */ var css_props_current_renderer;







/**
 * @param {HTMLDivElement | SVGGElement} element
 * @param {() => Record<string, string>} get_styles
 * @returns {void}
 */
function css_props(element, get_styles) {
	if (css_props_hydrating) {
		css_props_set_hydrate_node(css_props_get_first_child(element));
	}

	if (css_props_custom_renderers_flag && css_props_current_renderer !== null) {
		// custom renderers only deal in attributes, so set the whole `style` attribute: the
		// wrapper's own styles, followed by the custom properties
		var base = css_props_get_attribute(element, 'style');

		css_props_render_effect(() => {
			var style = css_props_to_style(base, get_styles());

			if (style === null) {
				css_props_remove_attribute(element, 'style');
			} else {
				css_props_set_css_text(/** @type {HTMLElement} */ (element), style);
			}
		});

		return;
	}

	css_props_render_effect(() => {
		var styles = get_styles();

		for (var key in styles) {
			var value = styles[key];

			if (value == null || value === '') {
				css_props_style_remove_property(/** @type {HTMLElement} */ (element), key);
			} else {
				css_props_style_set_property(/** @type {HTMLElement} */ (element), key, value);
			}
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/each.js
/* unused harmony import specifier */ var each_e;
/* unused harmony import specifier */ var each_tag;
/** @import { EachItem, EachOutroGroup, EachState, Effect, EffectNodes, MaybeSource, TemplateNode } from '#client' */
/** @import { Batch } from '../../reactivity/batch.js'; */


















// When making substantive changes to this file, validate them with the each block stress test:
// https://svelte.dev/playground/1972b2cf46564476ad8c8c6405b23b7b
// This test also exists in this repo, as `packages/svelte/tests/manual/each-stress-test`

/**
 * @param {any} _
 * @param {number} i
 */
function index(_, i) {
	return i;
}

/**
 * Pause multiple effects simultaneously, and coordinate their
 * subsequent destruction. Used in each blocks
 * @param {EachState} state
 * @param {Effect[]} to_destroy
 * @param {null | Node} controlled_anchor
 */
function pause_effects(state, to_destroy, controlled_anchor) {
	/** @type {Effect[]} */
	var done = [];
	var length = to_destroy.length;

	/** @type {EachOutroGroup} */
	var group;

	for (var i = 0; i < length; i++) {
		let effect = to_destroy[i];

		pause_effect(
			effect,
			() => {
				if (group) {
					group.pending.delete(effect);
					group.done.add(effect);

					if (group.pending.size === 0) {
						var groups = /** @type {Set<EachOutroGroup>} */ (state.outrogroups);

						destroy_effects(state, array_from(group.done));
						groups.delete(group);

						if (groups.size === 0) {
							state.outrogroups = null;
						}
					}
				} else {
					done.push(effect);
				}
			},
			false
		);
	}

	if (done.length === length) {
		// If we're in a controlled each block (i.e. the block is the only child of an
		// element), and we are removing all items, _and_ all outros finished synchronously,
		// we can use the fast path — emptying the element and replacing the anchor.
		// Skip the fast path when another batch is still pending on this each block:
		// that batch's keys still reference EachItems in `state.items`, which
		// `destroy_effects` needs to preserve offscreen (see #18610).
		var fast_path = controlled_anchor !== null && state.pending.size === 0;

		if (fast_path) {
			var anchor = /** @type {Element} */ (controlled_anchor);
			var parent_node = /** @type {Element} */ (get_parent_node(anchor));

			clear_text_content(parent_node);
			append_child(parent_node, anchor);

			state.items.clear();
		}

		destroy_effects(state, to_destroy, !fast_path);
	} else {
		group = {
			pending: new Set(to_destroy),
			done: new Set(done)
		};

		// Synchronous outros finished before the group existed.
		for (const effect of done) {
			group.pending.delete(effect);
		}

		(state.outrogroups ??= new Set()).add(group);
	}
}

/**
 * @param {EachState} state
 * @returns {Set<Effect>}
 */
function selected_effects(state) {
	var selected = new Set();
	// The loop-in-a-loop isn't ideal, but we should only hit this in relatively rare cases
	for (const keys of state.pending.values()) {
		for (const key of keys) {
			selected.add(/** @type {EachItem} */ (state.items.get(key)).e);
		}
	}
	return selected;
}

/**
 * @param {EachState} state
 * @param {Effect[]} to_destroy
 * @param {boolean} remove_dom
 */
function destroy_effects(state, to_destroy, remove_dom = true) {
	var preserved_effects = state.pending.size > 0 ? selected_effects(state) : undefined;

	for (var i = 0; i < to_destroy.length; i++) {
		var e = to_destroy[i];

		if (preserved_effects?.has(e)) {
			e.f |= EFFECT_OFFSCREEN;

			const fragment = create_fragment();
			move_effect(e, fragment);

			// `reconcile` expects offscreen items to come after all onscreen items
			if (e !== state.effect.last) {
				each_link(state, e.prev, e.next);
				each_link(state, state.effect.last, e);
				each_link(state, e, null);
			}
		} else {
			destroy_effect(to_destroy[i], remove_dom);
		}
	}
}

/**
 * Whether the item is outroing, i.e. `pause_effects` destroys it (or keeps it offscreen) once its outro is done
 * @param {EachState} state
 * @param {Effect} effect
 */
function is_outroing(state, effect) {
	if (state.outrogroups !== null) {
		for (const group of state.outrogroups) {
			if (group.pending.has(effect) || group.done.has(effect)) return true;
		}
	}

	return false;
}

// we need to handle the case of multiple renderers so we need to use a WeakMap of offscreen anchors rather than a single variable.
// we also need the dom_weak_key since `null` is not a viable WeakKey
/** @type {WeakMap<WeakKey, TemplateNode>} */
var offscreen_anchors = new WeakMap();
var dom_weak_key = {};

/**
 * Returns an anchor node suitable for offscreen rendering.
 * When a custom renderer is active, the anchor must have a parent
 * (so that `getParent()` works), so we place the text node inside
 * a fragment. The result is cached just like the non-renderer path.
 * @returns {TemplateNode}
 */
function get_offscreen_anchor() {
	// not doing it inline to please typescript
	var cached = offscreen_anchors.get(current_renderer ?? dom_weak_key);
	if (cached) return cached;

	var offscreen_anchor = create_anchor();

	if (current_renderer) {
		var fragment = create_fragment();
		append_child(fragment, offscreen_anchor);
	}

	offscreen_anchors.set(current_renderer ?? dom_weak_key, offscreen_anchor);
	return offscreen_anchor;
}

/**
 * @template V
 * @param {Element | Comment} node The next sibling node, or the parent node if this is a 'controlled' block
 * @param {number} flags
 * @param {() => V[]} get_collection
 * @param {(value: V, index: number) => any} get_key
 * @param {(anchor: Node, item: MaybeSource<V>, index: MaybeSource<number>) => void} render_fn
 * @param {null | ((anchor: Node) => void)} fallback_fn
 * @returns {void}
 */
function each(node, flags, get_collection, get_key, render_fn, fallback_fn = null) {
	var anchor = node;

	/** @type {Map<any, EachItem>} */
	var items = new Map();

	var is_controlled = (flags & (/* inlined export .EACH_IS_CONTROLLED */4)) !== 0;

	// Capture the renderer that was active when this each block was created.
	// Needed so that the commit callback can push the correct renderer when doing
	// DOM operations outside of an effect context (e.g. as a batch commit callback).
	var renderer = current_renderer;

	if (is_controlled) {
		var parent_node = /** @type {Element} */ (node);

		anchor = hydrating
			? set_hydrate_node(get_first_child(parent_node))
			: /** @type {Text} */ (append_child(parent_node, create_anchor()));
	}

	if (hydrating) {
		hydrate_next();
	}

	/** @type {Effect | null} */
	var fallback = null;

	// TODO: ideally we could use derived for runes mode but because of the ability
	// to use a store which can be mutated, we can't do that here as mutating a store
	// will still result in the collection array being the same from the store
	var each_array = derived_safe_equal(() => {
		var collection = get_collection();

		return /** @type {V[]} */ (
			is_array(collection) ? collection : collection == null ? [] : array_from(collection)
		);
	});

	if ((/* inlined export ["default"] */false)) {
		each_tag(each_array, '{#each ...}');
	}

	/** @type {Map<Batch, Set<any>>} */
	var pending = new Map();

	var first_run = true;

	/**
	 * @param {Batch} batch
	 */
	function commit(batch) {
		if ((state.effect.f & (/* inlined export .DESTROYED */16384)) !== 0) {
			return;
		}

		var previous_renderer = custom_renderers_flag ? push_renderer(renderer) : null;

		try {
			state.pending.delete(batch);

			// The effect doesn't necessarily re-run in a batch right before that batch commits
			// (its view of the collection may not have changed), so we read the collection
			// as the committing batch sees it rather than using the most recent block run's result
			var array = runtime_get(each_array);

			state.fallback = fallback;
			reconcile(state, array, anchor, flags, get_key);

			if (fallback !== null) {
				if (array.length === 0) {
					if ((fallback.f & EFFECT_OFFSCREEN) === 0) {
						resume_effect(fallback);
					} else {
						fallback.f ^= EFFECT_OFFSCREEN;
						move(fallback, null, anchor);
					}
				} else {
					pause_effect(fallback, () => {
						// TODO only null out if no pending batch needs it,
						// otherwise re-add `fallback.fragment` and move the
						// effect into it
						fallback = null;
					});
				}
			}
		} finally {
			if (custom_renderers_flag) pop_renderer(previous_renderer);
		}

		destroy_unselected();
	}

	/**
	 * @param {Batch} batch
	 */
	function discard(batch) {
		state.pending.delete(batch);

		if ((state.effect.f & (/* inlined export .DESTROYED */16384)) === 0) {
			destroy_unselected();
		}
	}

	/**
	 * Destroys the offscreen items that no pending batch selects anymore. Offscreen items only exist
	 * for the batches that select them: they were created in their view, or kept for them when a
	 * commit removed them (see `destroy_effects`). A batch stops selecting an item when it's discarded,
	 * or when its block runs again without it. `reconcile` doesn't destroy such an item if it was kept,
	 * as kept items are paused, and it leaves paused items alone (taking them to be outroing)
	 */
	function destroy_unselected() {
		/** @type {Set<Effect> | undefined} */
		var selected;
		var effect = state.effect.last;

		// offscreen items come after all onscreen items (see `destroy_effects`)
		while (effect !== null) {
			var prev = effect.prev;

			// (an offscreen fallback isn't paused, so the next commit shows it or destroys it, see above)
			if ((effect.f & (/* inlined export .BRANCH_EFFECT */32)) !== 0 && effect !== fallback) {
				if ((effect.f & EFFECT_OFFSCREEN) === 0) break;

				// create lazily to save work in the common case
				selected ??= selected_effects(state);

				if (!selected.has(effect) && !is_outroing(state, effect)) {
					destroy_effect(effect);
				}
			}

			effect = prev;
		}
	}

	var effect = block(() => {
		var array = /** @type {V[]} */ (runtime_get(each_array));
		var length = array.length;

		/** `true` if there was a hydration mismatch. Needs to be a `let` or else it isn't treeshaken out */
		let mismatch = false;

		if (hydrating) {
			var is_else = read_hydration_instruction(anchor) === (/* inlined export .HYDRATION_START_ELSE */"[!");

			if (is_else !== (length === 0)) {
				// hydration mismatch — remove the server-rendered DOM and start over
				anchor = skip_nodes();

				set_hydrate_node(anchor);
				set_hydrating(false);
				mismatch = true;
			}
		}

		var keys = new Set();
		var batch = /** @type {Batch} */ (batch_current_batch);
		var defer = should_defer_append();

		for (var index = 0; index < length; index += 1) {
			if (
				hydrating &&
				node_type(hydrate_node) === (/* inlined export .COMMENT_NODE */8) &&
				get_node_value(hydrate_node) === (/* inlined export .HYDRATION_END */"]")
			) {
				// The server rendered fewer items than expected,
				// so break out and continue appending non-hydrated items
				anchor = /** @type {Comment} */ (hydrate_node);
				mismatch = true;
				set_hydrating(false);
			}

			var value = array[index];
			var key = get_key(value, index);

			if ((/* inlined export ["default"] */false)) {
				// Check that the key function is idempotent (returns the same value when called twice)
				var key_again = get_key(value, index);
				if (key !== key_again) {
					each_e.each_key_volatile(String(index), String(key), String(key_again));
				}
			}

			var item = first_run ? null : items.get(key);

			if (item) {
				// update before reconciliation, to trigger any async updates
				if (item.v) internal_set(item.v, value);
				if (item.i) internal_set(item.i, index);

				if (defer) {
					batch.unskip_effect(item.e);
				}
			} else {
				item = create_item(
					items,
					first_run ? anchor : get_offscreen_anchor(),
					value,
					key,
					index,
					render_fn,
					flags,
					get_collection
				);

				if (!first_run) {
					// until it is committed, the item only exists for the batches that select it
					item.e.f |= EFFECT_OFFSCREEN;
					if (defer) batch.unskip_new_effect(item.e);
				}

				items.set(key, item);
			}

			keys.add(key);
		}

		if (length === 0 && fallback_fn && !fallback) {
			if (first_run) {
				fallback = branch(() => fallback_fn(anchor));
			} else {
				fallback = branch(() => fallback_fn(get_offscreen_anchor()));
				// until it is committed, the fallback only exists for the batches that select it
				fallback.f |= EFFECT_OFFSCREEN;
				if (defer) batch.unskip_new_effect(fallback);
			}
		}

		if (defer && fallback !== null) {
			if (length === 0) {
				batch.unskip_effect(fallback);
			} else {
				batch.skip_effect(fallback);
			}
		}

		if (length > keys.size) {
			if ((/* inlined export ["default"] */false)) {
				validate_each_keys(array, get_key);
			} else {
				// in prod, the additional information isn't printed, so don't bother computing it
				each_key_duplicate('', '', '');
			}
		}

		// remove excess nodes
		if (hydrating && length > 0) {
			set_hydrate_node(skip_nodes());
		}

		if (!first_run) {
			pending.set(batch, keys);

			if (defer) {
				for (const [key, item] of items) {
					if (!keys.has(key)) {
						batch.skip_effect(item.e);
					}
				}

				batch.oncommit(commit);
				batch.ondiscard(discard);
			} else {
				commit(batch);
			}
		}

		if (mismatch) {
			// continue in hydration mode
			set_hydrating(true);
		}

		// When we mount the each block for the first time, the collection won't be
		// connected to this effect as the effect hasn't finished running yet and its deps
		// won't be assigned. However, it's possible that when reconciling the each block
		// that a mutation occurred and it's made the collection MAYBE_DIRTY, so reading the
		// collection again can provide consistency to the reactive graph again as the deriveds
		// will now be `CLEAN`.
		runtime_get(each_array);
	});

	/** @type {EachState} */
	var state = { effect, flags, items, pending, outrogroups: null, fallback };

	first_run = false;

	if (hydrating) {
		anchor = hydrate_node;
	}
}

/**
 * Skip past any non-branch effects (which could be created with `createSubscriber`, for example) to find the next branch effect
 * @param {Effect | null} effect
 * @returns {Effect | null}
 */
function skip_to_branch(effect) {
	while (effect !== null && (effect.f & (/* inlined export .BRANCH_EFFECT */32)) === 0) {
		effect = effect.next;
	}
	return effect;
}

/**
 * Add, remove, or reorder items output by an each block as its input changes
 * @template V
 * @param {EachState} state
 * @param {Array<V>} array
 * @param {Element | Comment | Text} anchor
 * @param {number} flags
 * @param {(value: V, index: number) => any} get_key
 * @returns {void}
 */
function reconcile(state, array, anchor, flags, get_key) {
	var is_animated = (flags & (/* inlined export .EACH_IS_ANIMATED */8)) !== 0;

	var length = array.length;
	var items = state.items;
	var current = skip_to_branch(state.effect.first);

	/** @type {undefined | Set<Effect>} */
	var seen;

	/** @type {Effect | null} */
	var prev = null;

	/** @type {undefined | Set<Effect>} */
	var to_animate;

	/** @type {Effect[]} */
	var matched = [];

	/** @type {Effect[]} */
	var stashed = [];

	/** @type {V} */
	var value;

	/** @type {any} */
	var key;

	/** @type {Effect | undefined} */
	var effect;

	/** @type {number} */
	var i;

	if (is_animated) {
		for (i = 0; i < length; i += 1) {
			value = array[i];
			key = get_key(value, i);
			effect = /** @type {EachItem} */ (items.get(key)).e;

			// offscreen == coming in now, no animation in that case,
			// else this would happen https://github.com/sveltejs/svelte/issues/17181
			if ((effect.f & EFFECT_OFFSCREEN) === 0) {
				effect.nodes?.a?.measure();
				(to_animate ??= new Set()).add(effect);
			}
		}
	}

	for (i = 0; i < length; i += 1) {
		value = array[i];
		key = get_key(value, i);

		effect = /** @type {EachItem} */ (items.get(key)).e;

		if (state.outrogroups !== null) {
			for (const group of state.outrogroups) {
				group.pending.delete(effect);
				group.done.delete(effect);
			}
		}

		if ((effect.f & (/* inlined export .INERT */8192)) !== 0) {
			resume_effect(effect);
			if (is_animated) {
				effect.nodes?.a?.unfix();
				(to_animate ??= new Set()).delete(effect);
			}
		}

		if ((effect.f & EFFECT_OFFSCREEN) !== 0) {
			effect.f ^= EFFECT_OFFSCREEN;

			if (effect === current) {
				move(effect, null, anchor);
			} else {
				var next = prev ? prev.next : current;

				if (effect === state.effect.last) {
					state.effect.last = effect.prev;
				}

				if (effect.prev) effect.prev.next = effect.next;
				if (effect.next) effect.next.prev = effect.prev;
				each_link(state, prev, effect);
				each_link(state, effect, next);

				move(effect, next, anchor);
				prev = effect;

				matched = [];
				stashed = [];

				current = skip_to_branch(prev.next);
				continue;
			}
		}

		if (effect !== current) {
			if (seen !== undefined && seen.has(effect)) {
				if (matched.length < stashed.length) {
					// more efficient to move later items to the front
					var start = stashed[0];
					var j;

					prev = start.prev;

					var a = matched[0];
					var b = matched[matched.length - 1];

					for (j = 0; j < matched.length; j += 1) {
						move(matched[j], start, anchor);
					}

					for (j = 0; j < stashed.length; j += 1) {
						seen.delete(stashed[j]);
					}

					each_link(state, a.prev, b.next);
					each_link(state, prev, a);
					each_link(state, b, start);

					current = start;
					prev = b;
					i -= 1;

					matched = [];
					stashed = [];
				} else {
					// more efficient to move earlier items to the back
					seen.delete(effect);
					move(effect, current, anchor);

					each_link(state, effect.prev, effect.next);
					each_link(state, effect, prev === null ? state.effect.first : prev.next);
					each_link(state, prev, effect);

					prev = effect;
				}

				continue;
			}

			matched = [];
			stashed = [];

			while (current !== null && current !== effect) {
				(seen ??= new Set()).add(current);
				stashed.push(current);
				current = skip_to_branch(current.next);
			}

			if (current === null) {
				continue;
			}
		}

		if ((effect.f & EFFECT_OFFSCREEN) === 0) {
			matched.push(effect);
		}

		prev = effect;
		current = skip_to_branch(effect.next);
	}

	if (state.outrogroups !== null) {
		for (const group of state.outrogroups) {
			if (group.pending.size === 0) {
				destroy_effects(state, array_from(group.done));
				state.outrogroups?.delete(group);
			}
		}

		if (state.outrogroups.size === 0) {
			state.outrogroups = null;
		}
	}

	if (current !== null || seen !== undefined) {
		/** @type {Effect[]} */
		var to_destroy = [];

		if (seen !== undefined) {
			for (effect of seen) {
				if ((effect.f & (/* inlined export .INERT */8192)) === 0) {
					to_destroy.push(effect);
				}
			}
		}

		while (current !== null) {
			// If the each block isn't inert, then inert effects are currently outroing and will be removed once the transition is finished
			if ((current.f & (/* inlined export .INERT */8192)) === 0 && current !== state.fallback) {
				to_destroy.push(current);
			}

			current = skip_to_branch(current.next);
		}

		var destroy_length = to_destroy.length;

		if (destroy_length > 0) {
			var controlled_anchor = (flags & (/* inlined export .EACH_IS_CONTROLLED */4)) !== 0 && length === 0 ? anchor : null;

			if (is_animated) {
				for (i = 0; i < destroy_length; i += 1) {
					to_destroy[i].nodes?.a?.measure();
				}

				for (i = 0; i < destroy_length; i += 1) {
					to_destroy[i].nodes?.a?.fix();
				}
			}

			pause_effects(state, to_destroy, controlled_anchor);
		}
	}

	if (is_animated) {
		queue_micro_task(() => {
			if (to_animate === undefined) return;
			for (effect of to_animate) {
				effect.nodes?.a?.apply();
			}
		});
	}
}

/**
 * @template V
 * @param {Map<any, EachItem>} items
 * @param {Node} anchor
 * @param {V} value
 * @param {unknown} key
 * @param {number} index
 * @param {(anchor: Node, item: MaybeSource<V>, index: MaybeSource<number>, collection: () => V[]) => void} render_fn
 * @param {number} flags
 * @param {() => V[]} get_collection
 * @returns {EachItem}
 */
function create_item(items, anchor, value, key, index, render_fn, flags, get_collection) {
	var v =
		(flags & (/* inlined export .EACH_ITEM_REACTIVE */1)) !== 0
			? (flags & (/* inlined export .EACH_ITEM_IMMUTABLE */16)) === 0
				? mutable_source(value, false, false)
				: sources_source(value)
			: null;

	var i = (flags & (/* inlined export .EACH_INDEX_REACTIVE */2)) !== 0 ? sources_source(index) : null;

	if ((/* inlined export ["default"] */false) && v) {
		// For tracing purposes, we need to link the source signal we create with the
		// collection + index so that tracing works as intended
		v.trace = () => {
			// eslint-disable-next-line @typescript-eslint/no-unused-expressions
			get_collection()[i?.v ?? index];
		};
	}

	return {
		v,
		i,
		e: branch(() => {
			render_fn(anchor, v ?? value, i ?? index, get_collection);

			return () => {
				items.delete(key);
			};
		})
	};
}

/**
 * @param {Effect} effect
 * @param {Effect | null} next
 * @param {Text | Element | Comment} anchor
 */
function move(effect, next, anchor) {
	if (!effect.nodes) return;

	var node = effect.nodes.start;
	var end = effect.nodes.end;

	var dest =
		next && (next.f & EFFECT_OFFSCREEN) === 0
			? /** @type {EffectNodes} */ (next.nodes).start
			: anchor;

	while (node !== null) {
		var next_node = /** @type {TemplateNode} */ (get_next_sibling(node));
		insert_before(dest, node);

		if (node === end) {
			return;
		}

		node = next_node;
	}
}

/**
 * @param {EachState} state
 * @param {Effect | null} prev
 * @param {Effect | null} next
 */
function each_link(state, prev, next) {
	if (prev === null) {
		state.effect.first = next;
	} else {
		prev.next = next;
	}

	if (next === null) {
		state.effect.last = prev;
	} else {
		next.prev = prev;
	}
}

/**
 * @param {Array<any>} array
 * @param {(item: any, index: number) => string} key_fn
 * @returns {void}
 */
function validate_each_keys(array, key_fn) {
	const keys = new Map();
	const length = array.length;

	for (let i = 0; i < length; i++) {
		const key = key_fn(array[i], i);

		if (keys.has(key)) {
			const a = String(keys.get(key));
			const b = String(i);

			/** @type {string | null} */
			let k = String(key);
			if (k.startsWith('[object ')) k = null;

			each_key_duplicate(a, b, k);
		}

		keys.set(key, i);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/html.js
/* unused harmony import specifier */ var html_dev_stack;
/** @import { DevStackEntry, Effect, TemplateNode } from '#client' */
/** @import {} from 'trusted-types' */














/**
 * @param {string | null} server_hash
 * @param {string | TrustedHTML} value
 * @param {[string, number, number] | undefined} loc
 */
function check_hash(server_hash, value, loc) {
	if (!server_hash || server_hash === hash(String(value ?? ''))) return;

	let location;

	if (loc) {
		location = `near ${loc[0]}:${loc[1]}:${loc[2]}`;
	} else if (dev_current_component_function?.[FILENAME]) {
		location = `in ${dev_current_component_function[FILENAME]}`;
	}

	hydration_html_changed(sanitize_location(location));
}

/**
 * Assigns the location of the `{@html ...}` tag to the top-level elements it created,
 * which also prevents the surrounding template from assigning its locations to them
 * @param {Effect} effect
 * @param {DevStackEntry | null} parent
 * @param {[string, number, number]} loc
 */
function html_assign_locations(effect, parent, loc) {
	if (effect.nodes === null) return;

	/** @type {TemplateNode | null} */
	var node = effect.nodes.start;

	while (node !== null) {
		if (node.nodeType === (/* inlined export .ELEMENT_NODE */1)) {
			set_dev_metadata(
				/** @type {Element} */ (node),
				{ file: loc[0], line: loc[1], column: loc[2] },
				parent
			);
		}

		if (node === effect.nodes.end) break;
		node = get_next_sibling(node);
	}
}

/**
 * @param {Element | Text | Comment} node
 * @param {() => string | TrustedHTML} get_value
 * @param {boolean} [is_controlled]
 * @param {boolean} [svg]
 * @param {boolean} [mathml]
 * @param {boolean} [skip_warning]
 * @param {[string, number, number]} [location] the filename, line and column of the tag
 * @returns {void}
 */
function html(
	node,
	get_value,
	is_controlled = false,
	svg = false,
	mathml = false,
	skip_warning = false,
	location
) {
	var anchor = node;
	var parent = (/* inlined export ["default"] */false) ? html_dev_stack : null;

	/** @type {string | TrustedHTML} */
	var value = '';

	if (is_controlled) {
		var parent_node = /** @type {Element} */ (node);

		if (hydrating) {
			anchor = set_hydrate_node(get_first_child(parent_node));
		}
	}

	template_effect(() => {
		var effect = /** @type {Effect} */ (runtime_active_effect);

		if (value === (value = get_value() ?? '')) {
			if (hydrating) hydrate_next();
			return;
		}

		if (is_controlled && !hydrating) {
			// When @html is the only child, use innerHTML directly.
			// This also handles contenteditable, where the user may delete the anchor comment.
			effect.nodes = null;
			set_inner_html(parent_node, /** @type {string} */ (value));

			if (value !== '') {
				assign_nodes(
					/** @type {TemplateNode} */ (get_first_child(parent_node)),
					/** @type {TemplateNode} */ (get_last_child(parent_node))
				);

				if ((/* inlined export ["default"] */false) && location) html_assign_locations(effect, parent, location);
			}

			return;
		}

		if (effect.nodes !== null) {
			remove_effect_dom(effect.nodes.start, /** @type {TemplateNode} */ (effect.nodes.end));
			effect.nodes = null;
		}

		if (value === '') return;

		if (hydrating) {
			// We're deliberately not trying to repair mismatches between server and client,
			// as it's costly and error-prone (and it's an edge case to have a mismatch anyway)
			var hash = get_node_value(hydrate_node);

			/** @type {TemplateNode | null} */
			var next = hydrate_next();
			var last = next;

			while (next !== null && (node_type(next) !== (/* inlined export .COMMENT_NODE */8) || get_node_value(next) !== '')) {
				last = next;
				next = get_next_sibling(next);
			}

			if (next === null) {
				hydration_mismatch();
				throw HYDRATION_ERROR;
			}

			if ((/* inlined export ["default"] */false) && !skip_warning) {
				check_hash(hash, value, location);
			}

			assign_nodes(hydrate_node, last);
			if ((/* inlined export ["default"] */false) && location) html_assign_locations(effect, parent, location);
			anchor = set_hydrate_node(next);
			return;
		}

		// Don't use create_fragment_with_script_from_html here because that would mean script tags are executed.
		// @html is basically `.innerHTML = ...` and that doesn't execute scripts either due to security reasons.
		// Use a <template>, <svg>, or <math> wrapper depending on context. If value is a TrustedHTML object,
		// it will be assigned directly to innerHTML without coercion — this allows {@html policy.createHTML(...)} to work.
		var ns = svg ? NAMESPACE_SVG : mathml ? NAMESPACE_MATHML : undefined;
		var wrapper = /** @type {HTMLTemplateElement | SVGElement | MathMLElement} */ (
			create_element(svg ? 'svg' : mathml ? 'math' : 'template', ns)
		);
		set_inner_html(wrapper, /** @type {any} */ (value));

		/** @type {DocumentFragment | Element} */
		var node = svg || mathml ? wrapper : /** @type {HTMLTemplateElement} */ (wrapper).content;

		assign_nodes(
			/** @type {TemplateNode} */ (get_first_child(node)),
			/** @type {TemplateNode} */ (get_last_child(node))
		);

		if ((/* inlined export ["default"] */false) && location) html_assign_locations(effect, parent, location);

		if (svg || mathml) {
			while (get_first_child(node)) {
				insert_before(anchor, /** @type {TemplateNode} */ (get_first_child(node)));
			}
		} else {
			insert_before(anchor, node);
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/slot.js
/* unused harmony import specifier */ var slot_set_dev_metadata;
/* unused harmony import specifier */ var slot_hydrating;
/* unused harmony import specifier */ var slot_hydrate_next;
/* unused harmony import specifier */ var slot_create_element;
/* unused harmony import specifier */ var slot_set_attribute;
/* unused harmony import specifier */ var slot_create_anchor;
/* unused harmony import specifier */ var slot_append_child;
/* unused harmony import specifier */ var slot_append;






/**
 * @param {Comment} anchor
 * @param {Record<string, any>} $$props
 * @param {string} name
 * @param {Record<string, unknown>} slot_props
 * @param {null | ((anchor: Comment) => void)} fallback_fn
 * @param {[string, number, number]} [location] the filename, line and column of the slot
 */
function slot(anchor, $$props, name, slot_props, fallback_fn, location) {
	if (slot_hydrating) {
		slot_hydrate_next();
	}

	// Custom element slots are native DOM slots.
	// Use the stored reference because the shadow root may be closed.
	if ($$props.$$host?.$$shadowRoot) {
		const element = slot_create_element('slot');
		if (name !== 'default') slot_set_attribute(element, 'name', name);

		if ((/* inlined export ["default"] */false) && location) {
			// Native slots are created outside the template, so mark their ownership
			// before the surrounding template assigns its locations.
			slot_set_dev_metadata(element, {
				file: location[0],
				line: location[1],
				column: location[2]
			});
		}

		slot_append(anchor, element);

		if (fallback_fn !== null) {
			const fallback_anchor = slot_create_anchor();
			slot_append_child(element, fallback_anchor);
			fallback_fn(fallback_anchor);
		}

		return;
	}

	var slot_fn = $$props.$$slots?.[name];
	// Interop: Can use snippets to fill slots
	var is_interop = false;
	if (slot_fn === true) {
		slot_fn = $$props[name === 'default' ? 'children' : name];
		is_interop = true;
	}

	if (slot_fn === undefined) {
		if (fallback_fn !== null) {
			fallback_fn(anchor);
		}
	} else {
		slot_fn(anchor, is_interop ? () => slot_props : slot_props);
	}
}

/**
 * @param {Record<string, any>} props
 * @returns {Record<string, boolean>}
 */
function sanitize_slots(props) {
	/** @type {Record<string, boolean>} */
	const sanitized = {};
	if (props.children) sanitized.default = true;
	for (const key in props.$$slots) {
		sanitized[key] = true;
	}
	return sanitized;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/shared/validate.js
/* unused harmony import specifier */ var validate_is_void;
/* unused harmony import specifier */ var validate_w;
/* unused harmony import specifier */ var validate_e;






/**
 * @param {() => string} tag_fn
 * @returns {void}
 */
function validate_void_dynamic_element(tag_fn) {
	const tag = tag_fn();
	if (tag && validate_is_void(tag)) {
		validate_w.dynamic_void_element_content(tag);
	}
}

/** @param {() => unknown} tag_fn */
function validate_dynamic_element_tag(tag_fn) {
	const tag = tag_fn();
	const is_string = typeof tag === 'string';
	if (tag && !is_string) {
		validate_e.svelte_element_invalid_this_value();
	}
}

/**
 * @param {any} store
 * @param {string} name
 */
function validate_store(store, name) {
	if (store != null && typeof store.subscribe !== 'function') {
		validate_e.store_invalid_shape(name);
	}
}

/**
 * @template {(...args: any[]) => unknown} T
 * @param {T} fn
 */
function prevent_snippet_stringification(fn) {
	fn.toString = () => {
		validate_e.snippet_without_render_tag();
		return '';
	};
	return fn;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/custom-renderer/containers.js
/* unused harmony import specifier */ var containers_DOCUMENT_FRAGMENT_NODE;
/* unused harmony import specifier */ var containers_get_next_sibling;
/* unused harmony import specifier */ var containers_insert_before;
/* unused harmony import specifier */ var containers_get_parent_node;
/* unused harmony import specifier */ var containers_node_type;
/* unused harmony import specifier */ var containers_queue_micro_task;
/* unused harmony import specifier */ var containers_set_before_effects;
/* unused harmony import specifier */ var containers_push_renderer;
/* unused harmony import specifier */ var containers_pop_renderer;
/** @import { TemplateNode } from '#client' */
/** @import { Renderer } from './types.js' */






/**
 * @typedef {{
 *   host: Renderer | null;
 *   guest: Renderer | null;
 *   host_node: TemplateNode;
 *   start: TemplateNode;
 *   end: TemplateNode;
 * }} Crossing
 */

/**
 * The crossings rendered into each container, in the order of their content in the container
 * @type {Map<unknown, Crossing[]>}
 */
var containers = new Map();

/**
 * The number of containers with more than one crossing. Only those need syncing
 */
var shared_containers = 0;

var queued = false;

/**
 * Registers a crossing whose content (between `start` and `end`) was appended to `container`
 * @param {unknown} container
 * @param {Crossing} crossing
 */
function add_crossing(container, crossing) {
	var crossings = containers.get(container);

	if (crossings === undefined) {
		containers.set(container, [crossing]);
		return;
	}

	crossings.push(crossing);

	if (crossings.length === 2 && shared_containers++ === 0) {
		// updates can move host nodes (e.g. in a keyed `{#each}` block), so sync each time a
		// batch has updated the content, before its user effects run
		containers_set_before_effects(sync_shared_containers);
	}

	// the host node might not be in its final position yet (e.g. it's still in a template fragment
	// that hasn't been inserted), so sync once the current work is done. Batches sync when they
	// update the content anyway, but initial renders don't involve one
	if (!queued) {
		queued = true;
		containers_queue_micro_task(() => {
			queued = false;
			sync_shared_containers();
		});
	}
}

/**
 * @param {unknown} container
 * @param {Crossing} crossing
 */
function remove_crossing(container, crossing) {
	var crossings = /** @type {Crossing[]} */ (containers.get(container));
	crossings.splice(crossings.indexOf(crossing), 1);

	if (crossings.length === 1 && --shared_containers === 0) {
		containers_set_before_effects(null);
	}
	if (crossings.length === 0) containers.delete(container);
}

/**
 * Reorders the content of crossings that share a container to match the order of their host nodes,
 * which can change without the crossings being recreated (e.g. in a keyed `{#each}` block)
 */
function sync_shared_containers() {
	// Moving the content of a crossing also moves the host nodes of the crossings nested inside it,
	// which can be in another shared container (e.g. DOM > renderer A > renderer B) that was already
	// synced. So if anything moved, sync again. This settles, since content only ever contains the
	// host nodes of crossings nested deeper, and is only needed with several shared containers
	do {
		var moved = false;

		for (var crossings of containers.values()) {
			if (crossings.length > 1 && sync(crossings)) moved = true;
		}
	} while (moved && shared_containers > 1);
}

/**
 * @param {Crossing[]} crossings
 * @returns {boolean} whether any content was moved
 */
function sync(crossings) {
	var host = crossings[0].host;

	// with different hosts there's no common order to follow
	for (var crossing of crossings) {
		if (crossing.host !== host) return false;
	}

	var previous_renderer = containers_push_renderer(host);

	try {
		/** @type {Map<Crossing, TemplateNode[]>} */
		var paths = new Map();

		/**
		 * The crossings whose host nodes are in the same tree, by the root of that tree. Host nodes
		 * can be in different trees (e.g. one is offscreen while an async batch is pending, or the
		 * host renderer has several roots), in which case there's no order between them
		 * @type {Map<TemplateNode, Crossing[]>}
		 */
		var trees = new Map();

		for (crossing of crossings) {
			var nodes = path(crossing.host_node);
			var tree = trees.get(nodes[0]);

			if (tree === undefined) trees.set(nodes[0], (tree = []));

			tree.push(crossing);
			paths.set(crossing, nodes);
		}

		for (tree of trees.values()) {
			tree.sort((a, b) =>
				containers_compare(
					/** @type {TemplateNode[]} */ (paths.get(a)),
					/** @type {TemplateNode[]} */ (paths.get(b))
				)
			);
		}

		// order the crossings of each tree, slotting them into the positions that the crossings
		// of that tree occupied. This way, crossings keep their place relative to those of other trees
		var order = crossings.map((crossing) => {
			var root = /** @type {TemplateNode[]} */ (paths.get(crossing))[0];
			return /** @type {Crossing} */ (/** @type {Crossing[]} */ (trees.get(root)).shift());
		});

		if (order.every((crossing, index) => crossing === crossings[index])) return false;
	} finally {
		containers_pop_renderer(previous_renderer);
	}

	previous_renderer = containers_push_renderer(order[0].guest);

	try {
		// working backwards from the last crossing, which stays where it is, move each crossing's
		// content in front of the next one's (unless it's already there)
		for (var k = order.length - 2; k >= 0; k--) {
			var next = order[k + 1].start;
			if (containers_get_next_sibling(order[k].end) === next) continue;

			var node = /** @type {TemplateNode | null} */ (order[k].start);

			while (node !== null) {
				var sibling = node === order[k].end ? null : containers_get_next_sibling(node);
				containers_insert_before(next, node);
				node = sibling;
			}
		}
	} finally {
		containers_pop_renderer(previous_renderer);
	}

	crossings.splice(0, crossings.length, ...order);
	return true;
}

/**
 * The node and its ancestors, starting with the root (uses the current renderer)
 * @param {TemplateNode} node
 */
function path(node) {
	/** @type {TemplateNode[]} */
	var nodes = [];

	for (var n = /** @type {TemplateNode | null} */ (node); n !== null; n = containers_get_parent_node(n)) {
		nodes.push(n);
		if (containers_node_type(n) === containers_DOCUMENT_FRAGMENT_NODE) break;
	}

	return nodes.reverse();
}

/**
 * Compares the positions of two nodes in the same tree, given their paths (uses the current renderer)
 * @param {TemplateNode[]} a
 * @param {TemplateNode[]} b
 */
function containers_compare(a, b) {
	var i = 0;
	while (i < a.length && i < b.length && a[i] === b[i]) i++;

	// one contains the other, which host nodes of different crossings can't do
	if (i === a.length || i === b.length) return 0;

	// a[i] and b[i] are siblings: find out which comes first
	for (var node = containers_get_next_sibling(a[i]); node !== null; node = containers_get_next_sibling(node)) {
		if (node === b[i]) return -1;
	}

	return 1;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/custom-renderer/cross.js
/* unused harmony import specifier */ var cross_branch;
/* unused harmony import specifier */ var cross_teardown;
/* unused harmony import specifier */ var cross_assign_nodes;
/* unused harmony import specifier */ var cross_get_parent_node;
/* unused harmony import specifier */ var cross_create_anchor;
/* unused harmony import specifier */ var cross_insert_before;
/* unused harmony import specifier */ var cross_append_child;
/* unused harmony import specifier */ var cross_get_next_sibling;
/* unused harmony import specifier */ var cross_remove_node;
/* unused harmony import specifier */ var cross_listen_to_delegated_events;
/* unused harmony import specifier */ var cross_e;
/* unused harmony import specifier */ var cross_current_renderer;
/* unused harmony import specifier */ var cross_push_renderer;
/* unused harmony import specifier */ var cross_pop_renderer;
/* unused harmony import specifier */ var cross_add_crossing;
/* unused harmony import specifier */ var cross_remove_crossing;
/** @import { TemplateNode } from '#client' */
/** @import { Renderer, RendererConnection } from './types.js' */








/**
 * Returns `true` if rendering content that belongs to `renderer` at the current
 * position means crossing from one renderer into another (DOM is `null`)
 * @param {Renderer | null} renderer
 */
function is_crossing(renderer) {
	return cross_current_renderer !== renderer;
}

/**
 * Renders content belonging to `renderer` inside content belonging to a different renderer.
 *
 * The crossing is represented in the host tree by a single host-owned node, so
 * that the host can move and remove it like any other node without ever walking
 * siblings that belong to another renderer. The guest content is rendered into a
 * container owned by `renderer`, between two guest-owned markers.
 *
 * @template T
 * @param {Renderer | null} renderer The renderer the content belongs to (`null` for DOM)
 * @param {TemplateNode} anchor An anchor owned by the current (host) renderer
 * @param {(anchor: TemplateNode) => T} render
 * @returns {T}
 */
function cross(renderer, anchor, render) {
	var host = cross_current_renderer;
	var parent = cross_get_parent_node(anchor);

	/** @type {RendererConnection<unknown, unknown>} */
	var connection;

	if (renderer?.embed) {
		connection = renderer.embed({ host, parent, anchor });
	} else if (host?.host) {
		connection = host.host({ guest: renderer, parent, anchor });
	} else {
		cross_e.renderer_cannot_cross(
			renderer === null ? 'the DOM' : 'a custom renderer',
			host === null
				? 'the DOM'
				: render !== null
					? 'a different custom renderer'
					: 'a custom renderer'
		);
	}

	// the host side of the crossing: a single node, inserted using the host renderer
	var host_node = /** @type {TemplateNode} */ (connection.node ?? cross_create_anchor());
	cross_insert_before(anchor, host_node);
	cross_assign_nodes(host_node, host_node);

	/**
	 * The guest-owned markers, set once they are both in the container
	 * @type {TemplateNode | null}
	 */
	var start = null;
	/** @type {TemplateNode | null} */
	var end = null;

	/**
	 * Stops listening for delegated events on a DOM container
	 * @type {(() => void) | null}
	 */
	var stop_listening = null;

	/** @type {T} */
	var result;

	var previous_renderer = cross_push_renderer(renderer);

	try {
		// the guest side: markers inside the container, inserted using the guest renderer
		var first = cross_create_anchor();
		var last = cross_create_anchor();
		var container = /** @type {Node} */ (connection.container);
		cross_append_child(container, first);
		cross_append_child(container, last);
		start = first;
		end = last;

		// several crossings can share a container, in which case their content is kept in the
		// order of their host nodes (see `sync_shared_containers`)
		var crossing = { host, guest: renderer, host_node, start, end };
		cross_add_crossing(container, crossing);

		if (renderer === null) {
			// DOM content compiles event handlers like `onclick` to delegated handlers, which
			// only run if the event reaches a delegation root. The container is usually outside
			// the DOM mount target (or there is no DOM mount at all), so make it a root
			stop_listening = cross_listen_to_delegated_events(container);
		}

		cross_branch(() => {
			result = render(last);
		});
	} finally {
		cross_pop_renderer(previous_renderer);

		// Registered in `finally` so that the connection is cleaned up even if rendering the
		// guest throws (e.g. inside a `<svelte:boundary>`), and created after the guest branch
		// so that it runs after the guest's own teardown logic. Removing everything between
		// the markers is idempotent, and is necessary even if the host node is being removed,
		// since the container could be shared between several crossings (e.g. multiple scenes
		// rendered into the same canvas)
		cross_teardown(() => {
			if (crossing !== undefined) cross_remove_crossing(container, crossing);

			var previous_renderer = cross_push_renderer(renderer);

			try {
				var node = start;

				while (node !== null) {
					var next = node === end ? null : cross_get_next_sibling(node);
					cross_remove_node(/** @type {ChildNode} */ (node));
					node = next;
				}
			} finally {
				cross_pop_renderer(previous_renderer);
			}

			stop_listening?.();
			connection.destroy?.();
		});
	}

	// @ts-expect-error assigned synchronously by the branch
	return result;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
/* unused harmony import specifier */ var snippet_block;
/* unused harmony import specifier */ var snippet_teardown;
/* unused harmony import specifier */ var snippet_dev_current_component_function;
/* unused harmony import specifier */ var snippet_set_dev_current_component_function;
/* unused harmony import specifier */ var snippet_dev_stack;
/* unused harmony import specifier */ var snippet_hydrating;
/* unused harmony import specifier */ var snippet_hydrate_node;
/* unused harmony import specifier */ var snippet_hydrate_next;
/* unused harmony import specifier */ var snippet_create_fragment_from_html;
/* unused harmony import specifier */ var snippet_assign_nodes;
/* unused harmony import specifier */ var snippet_w;
/* unused harmony import specifier */ var snippet_e;
/* unused harmony import specifier */ var snippet_get_first_child;
/* unused harmony import specifier */ var snippet_get_next_sibling;
/* unused harmony import specifier */ var snippet_node_type;
/* unused harmony import specifier */ var snippet_insert_before;
/* unused harmony import specifier */ var snippet_prevent_snippet_stringification;
/* unused harmony import specifier */ var snippet_BranchManager;
/* unused harmony import specifier */ var snippet_set_dev_metadata;
/* unused harmony import specifier */ var snippet_current_renderer;
/* unused harmony import specifier */ var snippet_is_crossing;
/* unused harmony import specifier */ var snippet_cross;
/* unused harmony import specifier */ var snippet_has_own_property;
/** @import { Renderer } from '../../custom-renderer/types.js' */
/** @import { Snippet } from 'svelte' */
/** @import { TemplateNode } from '#client' */
/** @import { Getters } from '#shared' */

















/**
 * @template {(node: TemplateNode, ...args: any[]) => void} SnippetFn
 * @param {TemplateNode} node
 * @param {() => SnippetFn | null | undefined} get_snippet
 * @param {(() => any)[]} args
 * @returns {void}
 */
function snippet(node, get_snippet, ...args) {
	var branches = new snippet_BranchManager(node);

	snippet_block(() => {
		const snippet = get_snippet() ?? null;

		if ((/* inlined export ["default"] */false) && snippet == null) {
			snippet_e.invalid_snippet();
		}

		branches.ensure(snippet, snippet && ((anchor) => snippet(anchor, ...args)));
	}, (/* inlined export .EFFECT_TRANSPARENT */65536));
}

/**
 * In development, wrap the snippet function so that it passes validation, and so that the
 * correct component context is set for ownership checks
 * @param {any} component
 * @param {(node: TemplateNode, ...args: any[]) => void} fn
 */
function wrap_snippet(component, fn) {
	const snippet = (/** @type {TemplateNode} */ node, /** @type {any[]} */ ...args) => {
		var previous_component_function = snippet_dev_current_component_function;
		snippet_set_dev_current_component_function(component);

		try {
			return fn(node, ...args);
		} finally {
			snippet_set_dev_current_component_function(previous_component_function);
		}
	};

	snippet_prevent_snippet_stringification(snippet);

	return snippet;
}

/**
 * Wraps a snippet function so that it remembers which renderer it was compiled for
 * (`null` for DOM). If it is rendered by a different renderer, the snippet content
 * is rendered across a renderer boundary (see `cross`).
 * @template {(...args: any[]) => any} T
 * @param {Renderer | null} renderer
 * @param {T} fn
 * @returns {T}
 */
function renderer_snippet(renderer, fn) {
	var wrapped = /** @type {T} */ (
		(/** @type {TemplateNode} */ anchor, /** @type {any[]} */ ...args) => {
			if (snippet_is_crossing(renderer)) {
				return snippet_cross(renderer, anchor, (anchor) => fn(anchor, ...args));
			}

			return fn(anchor, ...args);
		}
	);

	/** @type {any} */ (wrapped).__renderer = renderer;

	return wrapped;
}

/**
 * Validates that a snippet can be rendered by a custom renderer. Snippets compiled with
 * custom renderer support know which renderer they belong to and can cross renderer
 * boundaries; anything else (e.g. snippets from components compiled without the
 * `experimental.customRenderer` option) can only be rendered by the DOM.
 * @template {((...args: any[]) => void) | null | undefined} T
 * @param {T} fn
 * @returns {T}
 */
function validate_snippet_renderer(fn) {
	if (fn != null && !snippet_has_own_property.call(fn, '__renderer')) {
		snippet_e.snippet_renderer_mismatch();
	}

	return fn;
}

/**
 * Create a snippet programmatically
 * @template {unknown[]} Params
 * @param {(...params: Getters<Params>) => {
 *   render: () => string
 *   setup?: (element: Element) => void | (() => void)
 * }} fn
 * @returns {Snippet<Params>}
 */
function createRawSnippet(fn) {
	// @ts-expect-error the types are a lie
	return (/** @type {TemplateNode} */ anchor, /** @type {Getters<Params>} */ ...params) => {
		if (snippet_current_renderer != null) {
			snippet_e.invalid_snippet_in_custom_renderer();
		}
		var snippet = fn(...params);

		/** @type {Element} */
		var element;

		if (snippet_hydrating) {
			element = /** @type {Element} */ (snippet_hydrate_node);
			snippet_hydrate_next();
		} else {
			var html = snippet.render().trim();
			var fragment = snippet_create_fragment_from_html(html);
			element = /** @type {Element} */ (snippet_get_first_child(fragment));

			if ((/* inlined export ["default"] */false) && (snippet_get_next_sibling(element) !== null || snippet_node_type(element) !== (/* inlined export .ELEMENT_NODE */1))) {
				snippet_w.invalid_raw_snippet_render();
			}

			snippet_insert_before(anchor, element);
		}

		if ((/* inlined export ["default"] */false) && snippet_dev_stack !== null) {
			// Raw snippets have no template locations, so use the render callsite.
			// This also keeps the surrounding template from claiming their root.
			snippet_set_dev_metadata(element, {
				file: snippet_dev_stack.file,
				line: snippet_dev_stack.line,
				column: snippet_dev_stack.column
			});
		}

		const result = snippet.setup?.(element);
		snippet_assign_nodes(element, element);

		if (typeof result === 'function') {
			snippet_teardown(result);
		}
	};
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
/* unused harmony import specifier */ var svelte_component_block;
/* unused harmony import specifier */ var svelte_component_hydrating;
/* unused harmony import specifier */ var svelte_component_hydrate_node;
/* unused harmony import specifier */ var svelte_component_hydrate_next;
/* unused harmony import specifier */ var svelte_component_read_hydration_instruction;
/* unused harmony import specifier */ var svelte_component_skip_nodes;
/* unused harmony import specifier */ var svelte_component_set_hydrate_node;
/* unused harmony import specifier */ var svelte_component_set_hydrating;
/* unused harmony import specifier */ var svelte_component_BranchManager;
/** @import { TemplateNode, Dom } from '#client' */






/**
 * @template P
 * @template {(props: P) => void} C
 * @param {TemplateNode} node
 * @param {() => C} get_component
 * @param {(anchor: TemplateNode, component: C) => Dom | void} render_fn
 * @returns {void}
 */
function component(node, get_component, render_fn) {
	/** @type {TemplateNode | undefined} */
	var hydration_start_node;

	if (svelte_component_hydrating) {
		hydration_start_node = svelte_component_hydrate_node;
		svelte_component_hydrate_next();
	}

	var branches = new svelte_component_BranchManager(node);

	svelte_component_block(() => {
		var component = get_component() ?? null;

		if (svelte_component_hydrating) {
			var data = svelte_component_read_hydration_instruction(/** @type {TemplateNode} */ (hydration_start_node));

			var server_had_component = data === (/* inlined export .HYDRATION_START */"[");
			var client_has_component = component !== null;

			if (server_had_component !== client_has_component) {
				// Hydration mismatch: skip the server-rendered nodes and render fresh
				var anchor = svelte_component_skip_nodes();

				svelte_component_set_hydrate_node(anchor);
				branches.anchor = anchor;

				svelte_component_set_hydrating(false);
				branches.ensure(component, component && ((target) => render_fn(target, component)));
				svelte_component_set_hydrating(true);

				return;
			}
		}

		branches.ensure(component, component && ((target) => render_fn(target, component)));
	}, (/* inlined export .EFFECT_TRANSPARENT */65536));
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/timing.js
/* unused harmony import specifier */ var timing_noop;
/** @import { Raf } from '#client' */




const now = (/* inlined export ["default"] */true) ? () => performance.now() : () => Date.now();

/** @type {Raf} */
const raf = {
	// don't access requestAnimationFrame eagerly outside method
	// this allows basic testing of user code without JSDOM
	// bunder will eval and remove ternary when the user's app is built
	tick: /** @param {any} _ */ (_) => ((/* inlined export ["default"] */true) ? requestAnimationFrame : timing_noop)(_),
	now: () => now(),
	tasks: new Set()
};

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/loop.js
/** @import { TaskCallback, Task, TaskEntry } from '#client' */


// TODO move this into timing.js where it probably belongs

/**
 * @returns {void}
 */
function run_tasks() {
	// use `raf.now()` instead of the `requestAnimationFrame` callback argument, because
	// otherwise things can get wonky https://github.com/sveltejs/svelte/pull/14541
	const now = raf.now();

	raf.tasks.forEach((task) => {
		if (!task.c(now)) {
			raf.tasks.delete(task);
			task.f();
		}
	});

	if (raf.tasks.size !== 0) {
		raf.tick(run_tasks);
	}
}

/**
 * Creates a new task that runs on each raf frame
 * until it returns a falsy value or is aborted
 * @param {TaskCallback} callback
 * @returns {Task}
 */
function loop(callback) {
	/** @type {TaskEntry} */
	let task;

	if (raf.tasks.size === 0) {
		raf.tick(run_tasks);
	}

	return {
		promise: new Promise((fulfill) => {
			raf.tasks.add((task = { c: callback, f: fulfill }));
		}),
		abort() {
			raf.tasks.delete(task);
		}
	};
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/transitions.js
/* unused harmony import specifier */ var transitions_active_effect;
/** @import { AnimateFn, Animation, AnimationConfig, EachItem, Effect, EffectNodes, TransitionFn, TransitionManager } from '#client' */










/**
 * @param {Element} element
 * @param {'introstart' | 'introend' | 'outrostart' | 'outroend'} type
 * @returns {void}
 */
function transitions_dispatch_event(element, type) {
	without_reactive_context(() => {
		element.dispatchEvent(new CustomEvent(type));
	});
}

/**
 * Converts a property to the camel-case format expected by Element.animate(), KeyframeEffect(), and KeyframeEffect.setKeyframes().
 * @param {string} style
 * @returns {string}
 */
function css_property_to_camelcase(style) {
	// in compliance with spec
	if (style === 'float') return 'cssFloat';
	if (style === 'offset') return 'cssOffset';

	// do not rename custom @properties
	if (style.startsWith('--')) return style;

	const parts = style.split('-');
	if (parts.length === 1) return parts[0];
	return (
		parts[0] +
		parts
			.slice(1)
			.map(/** @param {any} word */ (word) => word[0].toUpperCase() + word.slice(1))
			.join('')
	);
}

/**
 * @param {string} css
 * @returns {Keyframe}
 */
function css_to_keyframe(css) {
	/** @type {Keyframe} */
	const keyframe = {};
	const parts = css.split(';');
	for (const part of parts) {
		const [property, value] = part.split(':');
		if (!property || value === undefined) break;

		const formatted_property = css_property_to_camelcase(property.trim());
		keyframe[formatted_property] = value.trim();
	}
	return keyframe;
}

/** @param {number} t */
const linear = (t) => t;

/** @type {Effect | null} */
let animation_effect_override = null;

/** @param {Effect | null} v */
function set_animation_effect_override(v) {
	animation_effect_override = v;
}

/**
 * Called inside keyed `{#each ...}` blocks (as `$.animation(...)`). This creates an animation manager
 * and attaches it to the block, so that moves can be animated following reconciliation.
 * @template P
 * @param {Element} element
 * @param {() => AnimateFn<P | undefined>} get_fn
 * @param {(() => P) | null} get_params
 */
function animation(element, get_fn, get_params) {
	var effect = animation_effect_override ?? /** @type {Effect} */ (transitions_active_effect);
	var nodes = /** @type {EffectNodes} */ (effect.nodes);

	/** @type {DOMRect} */
	var from;

	/** @type {DOMRect} */
	var to;

	/** @type {Animation | undefined} */
	var animation;

	/** @type {null | { position: string, width: string, height: string, transform: string }} */
	var original_styles = null;

	nodes.a ??= {
		element,
		measure() {
			from = this.element.getBoundingClientRect();
		},
		apply() {
			animation?.abort();

			to = this.element.getBoundingClientRect();

			if (
				from.left !== to.left ||
				from.right !== to.right ||
				from.top !== to.top ||
				from.bottom !== to.bottom
			) {
				const options = get_fn()(this.element, { from, to }, get_params?.());

				animation = animate(
					this.element,
					options,
					undefined,
					1,
					() => {},
					() => {
						animation?.abort();
						animation = undefined;
					}
				);
			}
		},
		fix() {
			// If an animation is already running, transforming the element is likely to fail,
			// because the styles applied by the animation take precedence. In the case of crossfade,
			// that means the `translate(...)` of the crossfade transition overrules the `translate(...)`
			// we would apply below, leading to the element jumping somewhere to the top left.
			if (element.getAnimations().length) return;

			// It's important to destructure these to get fixed values - the object itself has getters,
			// and changing the style to 'absolute' can for example influence the width.
			var { position, width, height } = getComputedStyle(element);

			if (position !== 'absolute' && position !== 'fixed') {
				var style = /** @type {HTMLElement | SVGElement} */ (element).style;

				original_styles = {
					position: style.position,
					width: style.width,
					height: style.height,
					transform: style.transform
				};

				style.position = 'absolute';
				style.width = width;
				style.height = height;
				var to = element.getBoundingClientRect();

				if (from.left !== to.left || from.top !== to.top) {
					var transform = `translate(${from.left - to.left}px, ${from.top - to.top}px)`;
					style.transform = style.transform ? `${style.transform} ${transform}` : transform;
				}
			}
		},
		unfix() {
			if (original_styles) {
				var style = /** @type {HTMLElement | SVGElement} */ (element).style;

				style.position = original_styles.position;
				style.width = original_styles.width;
				style.height = original_styles.height;
				style.transform = original_styles.transform;
			}
		}
	};

	// in the case of a `<svelte:element>`, it's possible for `$.animation(...)` to be called
	// when an animation manager already exists, if the tag changes. in that case, we need to
	// swap out the element rather than creating a new manager, in case it happened at the same
	// moment as a reconciliation
	nodes.a.element = element;
}

/**
 * Called inside block effects as `$.transition(...)`. This creates a transition manager and
 * attaches it to the current effect — later, inside `pause_effect` and `resume_effect`, we
 * use this to create `intro` and `outro` transitions.
 * @template P
 * @param {number} flags
 * @param {HTMLElement} element
 * @param {() => TransitionFn<P | undefined>} get_fn
 * @param {(() => P) | null} get_params
 * @returns {void}
 */
function transition(flags, element, get_fn, get_params) {
	var is_intro = (flags & (/* inlined export .TRANSITION_IN */1)) !== 0;
	var is_outro = (flags & (/* inlined export .TRANSITION_OUT */2)) !== 0;
	var is_both = is_intro && is_outro;
	var is_global = (flags & (/* inlined export .TRANSITION_GLOBAL */4)) !== 0;

	/** @type {'in' | 'out' | 'both'} */
	var direction = is_both ? 'both' : is_intro ? 'in' : 'out';

	/** @type {AnimationConfig | ((opts: { direction: 'in' | 'out' }) => AnimationConfig) | undefined} */
	var current_options;

	var inert = element.inert;

	/**
	 * The default overflow style, stashed so we can revert changes during the transition
	 * that are necessary to work around a Safari <18 bug
	 * TODO 6.0 remove this, if older versions of Safari have died out enough
	 */
	var overflow = element.style.overflow;

	/** @type {Animation | undefined} */
	var intro;

	/** @type {Animation | undefined} */
	var outro;

	function get_options() {
		return without_reactive_context(() => {
			// If a transition is still ongoing, we use the existing options rather than generating
			// new ones. This ensures that reversible transitions reverse smoothly, rather than
			// jumping to a new spot because (for example) a different `duration` was used
			return (current_options ??= get_fn()(element, get_params?.() ?? /** @type {P} */ ({}), {
				direction
			}));
		});
	}

	/** @type {TransitionManager} */
	var transition = {
		is_global,
		in() {
			element.inert = inert;

			if (!is_intro) {
				outro?.abort();
				outro?.reset?.();
				return;
			}

			if (!is_outro) {
				// if we intro then outro then intro again, we want to abort the first intro,
				// if it's not a bidirectional transition
				intro?.abort();
			}

			intro = animate(
				element,
				get_options(),
				outro,
				1,
				() => {
					transitions_dispatch_event(element, 'introstart');
				},
				() => {
					transitions_dispatch_event(element, 'introend');

					// Ensure we cancel the animation to prevent leaking
					intro?.abort();
					intro = current_options = undefined;

					element.style.overflow = overflow;
				}
			);
		},
		out(fn) {
			if (!is_outro) {
				fn?.();
				current_options = undefined;
				return;
			}

			element.inert = true;

			outro = animate(
				element,
				get_options(),
				intro,
				0,
				() => {
					transitions_dispatch_event(element, 'outrostart');
				},
				() => {
					transitions_dispatch_event(element, 'outroend');
					fn?.();
				}
			);
		},
		stop: () => {
			intro?.abort();
			outro?.abort();
		}
	};

	var e = /** @type {Effect & { nodes: EffectNodes }} */ (runtime_active_effect);

	(e.nodes.t ??= []).push(transition);

	// if this is a local transition, we only want to run it if the parent (branch) effect's
	// parent (block) effect is where the state change happened. we can determine that by
	// looking at whether the block effect is currently initializing
	if (is_intro && should_intro) {
		var run = is_global;

		if (!run) {
			var block = /** @type {Effect | null} */ (e.parent);

			// skip over transparent blocks (e.g. snippets, else-if blocks)
			while (block && (block.f & (/* inlined export .EFFECT_TRANSPARENT */65536)) !== 0) {
				while ((block = block.parent)) {
					if ((block.f & (/* inlined export .BLOCK_EFFECT */16)) !== 0) break;
				}
			}

			run = !block || (block.f & (/* inlined export .REACTION_RAN */32768)) !== 0;
		}

		if (run) {
			effect(() => {
				runtime_untrack(() => transition.in());
			});
		}
	}
}

/**
 * Animates an element, according to the provided configuration
 * @param {Element} element
 * @param {AnimationConfig | ((opts: { direction: 'in' | 'out' }) => AnimationConfig)} options
 * @param {Animation | undefined} counterpart The corresponding intro/outro to this outro/intro
 * @param {number} t2 The target `t` value — `1` for intro, `0` for outro
 * @param {(() => void)} on_begin Called just before beginning the animation
 * @param {(() => void)} on_finish Called after successfully completing the animation
 * @returns {Animation}
 */
function animate(element, options, counterpart, t2, on_begin, on_finish) {
	var is_intro = t2 === 1;
	var aborted = false;

	if (is_function(options)) {
		// In the case of a deferred transition (such as `crossfade`), `option` will be
		// a function rather than an `AnimationConfig`. We need to call this function
		// once the DOM has been updated...
		/** @type {Animation} */
		var a;

		queue_micro_task(() => {
			if (aborted) return;
			var o = options({ direction: is_intro ? 'in' : 'out' });
			a = animate(element, o, counterpart, t2, on_begin, on_finish);
		});

		// ...but we want to do so without using `async`/`await` everywhere, so
		// we return a facade that allows everything to remain synchronous
		return {
			abort: () => {
				aborted = true;
				a?.abort();
			},
			deactivate: () => a?.deactivate(),
			reset: () => a?.reset(),
			t: () => a?.t() ?? 1 - t2
		};
	}

	counterpart?.deactivate();

	const { delay = 0, duration = 0, css, tick, easing = linear } = options ?? {};

	/** @type {globalThis.Animation} */
	var animation;

	var get_t = () => 1 - t2;

	function finish() {
		get_t = () => t2;
		tick?.(t2, 1 - t2);
		on_finish();
	}

	function start() {
		on_begin();

		// for bidirectional transitions, we start from the current position,
		// rather than doing a full intro/outro
		var t1 = counterpart?.t() ?? 1 - t2;
		counterpart?.abort();

		var delta = t2 - t1;
		var d = duration * Math.abs(delta);

		if (d === 0) {
			if (css && !is_intro) {
				var keyframe = css_to_keyframe(css(t2, 1 - t2));
				animation = element.animate([keyframe], { duration: 0, fill: 'forwards' });
			}

			finish();
			return;
		}

		var keyframes = [];

		/**
		 * Whether or not the CSS includes `overflow: hidden`, in which case we need to
		 * add it as an inline style to work around a Safari <18 bug
		 * TODO 6.0 remove this, if possible
		 */
		var needs_overflow_hidden = false;

		if (css) {
			var n = Math.ceil(d / (1000 / 60)); // `n` must be an integer, or we risk missing the `t2` value

			for (var i = 0; i <= n; i += 1) {
				var t = t1 + delta * easing(i / n);
				var styles = css_to_keyframe(css(t, 1 - t));
				keyframes.push(styles);

				needs_overflow_hidden ||= styles.overflow === 'hidden';
			}
		}

		if (needs_overflow_hidden) {
			/** @type {HTMLElement} */ (element).style.overflow = 'hidden';
		}

		get_t = () => {
			var time = /** @type {number} */ (
				/** @type {globalThis.Animation} */ (animation).currentTime
			);

			return t1 + delta * easing(time / d);
		};

		if (tick) {
			loop(() => {
				if (animation.playState !== 'running') return false;

				var t = get_t();
				tick(t, 1 - t);

				return true;
			});
		}

		animation = element.animate(keyframes, { duration: d, fill: 'forwards' });
		animation.onfinish = finish;
	}

	if (!duration && !delay) {
		start();
	} else {
		// wait a microtask before applying the initial styles and creating the dummy animation,
		// so that transitions created in the same batch (e.g. on nested elements) all measure
		// the DOM first (#18421). this still happens before the next paint, so the element
		// won't be rendered without styles applied (#14732)
		queue_micro_task(() => {
			if (aborted) return;

			var keyframes = [];

			if (is_intro && counterpart === undefined) {
				if (tick) {
					tick(0, 1); // TODO put in nested effect, to avoid interleaved reads/writes?
				}

				if (css) {
					var styles = css_to_keyframe(css(0, 1));
					keyframes.push(styles, styles);
				}
			}

			// create a dummy animation that lasts as long as the delay (but with whatever devtools
			// multiplier is in effect). in the common case that it is `0`, we keep it anyway so that
			// the CSS keyframes aren't created until the DOM is updated
			//
			// fill forwards to prevent the element from rendering without styles applied
			// see https://github.com/sveltejs/svelte/issues/14732
			animation = element.animate(keyframes, { duration: delay, fill: 'forwards' });

			animation.onfinish = () => {
				// remove dummy animation from the stack to prevent conflict with main animation
				animation.cancel();
				start();
			};
		});
	}

	return {
		abort: () => {
			aborted = true;

			if (animation) {
				animation.cancel();
				// This prevents memory leaks in Chromium
				animation.effect = null;
				// This prevents onfinish to be launched after cancel(),
				// which can happen in some rare cases
				// see https://github.com/sveltejs/svelte/issues/13681
				animation.onfinish = noop;
			}
		},
		deactivate: () => {
			on_finish = noop;
		},
		reset: () => {
			if (t2 === 0) {
				tick?.(1, 0);
			}
		},
		t: () => get_t()
	};
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/svelte-element.js
/* unused harmony import specifier */ var svelte_element_FILENAME;
/* unused harmony import specifier */ var svelte_element_NAMESPACE_SVG;
/* unused harmony import specifier */ var svelte_element_hydrating;
/* unused harmony import specifier */ var svelte_element_hydrate_next;
/* unused harmony import specifier */ var svelte_element_hydrate_node;
/* unused harmony import specifier */ var svelte_element_set_hydrating;
/* unused harmony import specifier */ var svelte_element_set_hydrate_node;
/* unused harmony import specifier */ var svelte_element_node_type;
/* unused harmony import specifier */ var svelte_element_create_element;
/* unused harmony import specifier */ var svelte_element_append_child;
/* unused harmony import specifier */ var svelte_element_create_comment;
/* unused harmony import specifier */ var svelte_element_get_first_child;
/* unused harmony import specifier */ var svelte_element_create_anchor;
/* unused harmony import specifier */ var svelte_element_remove_child;
/* unused harmony import specifier */ var svelte_element_insert_before;
/* unused harmony import specifier */ var svelte_element_block;
/* unused harmony import specifier */ var svelte_element_teardown;
/* unused harmony import specifier */ var svelte_element_set_should_intro;
/* unused harmony import specifier */ var svelte_element_active_effect;
/* unused harmony import specifier */ var svelte_element_component_context;
/* unused harmony import specifier */ var svelte_element_assign_nodes;
/* unused harmony import specifier */ var svelte_element_is_raw_text_element;
/* unused harmony import specifier */ var svelte_element_BranchManager;
/* unused harmony import specifier */ var svelte_element_set_animation_effect_override;
/* unused harmony import specifier */ var svelte_element_set_dev_metadata;
/** @import { Effect, EffectNodes, TemplateNode } from '#client' */















/**
 * @param {Comment | Element} node
 * @param {() => string} get_tag
 * @param {boolean} is_svg
 * @param {undefined | ((element: Element, anchor: Node | null) => void)} render_fn,
 * @param {undefined | (() => string)} get_namespace
 * @param {undefined | [number, number]} location
 * @returns {void}
 */
function svelte_element_element(node, get_tag, is_svg, render_fn, get_namespace, location) {
	let was_hydrating = svelte_element_hydrating;

	if (svelte_element_hydrating) {
		svelte_element_hydrate_next();
	}

	var filename = (/* inlined export ["default"] */false) && location && svelte_element_component_context?.function[svelte_element_FILENAME];

	/** @type {null | Element} */
	var element = null;

	if (svelte_element_hydrating && svelte_element_node_type(svelte_element_hydrate_node) === (/* inlined export .ELEMENT_NODE */1)) {
		element = /** @type {Element} */ (svelte_element_hydrate_node);
		svelte_element_hydrate_next();
	}

	var anchor = /** @type {TemplateNode} */ (svelte_element_hydrating ? svelte_element_hydrate_node : node);

	/**
	 * We track this so we can set it when changing the element, allowing any
	 * `animate:` directive to bind itself to the correct block
	 */
	var parent_effect = /** @type {Effect} */ (svelte_element_active_effect);

	var branches = new svelte_element_BranchManager(anchor, false);

	svelte_element_block(() => {
		const next_tag = get_tag() || null;
		var ns = get_namespace
			? get_namespace()
			: is_svg || next_tag === 'svg'
				? svelte_element_NAMESPACE_SVG
				: undefined;

		if (next_tag === null) {
			branches.ensure(null, null);
			svelte_element_set_should_intro(true);
			return;
		}

		branches.ensure(next_tag, (anchor) => {
			if (next_tag) {
				var is_hydrating = svelte_element_hydrating;
				element = svelte_element_hydrating ? /** @type {Element} */ (element) : svelte_element_create_element(next_tag, ns);

				if ((/* inlined export ["default"] */false) && location) {
					svelte_element_set_dev_metadata(element, {
						file: filename,
						line: location[0],
						column: location[1]
					});
				}

				svelte_element_assign_nodes(element, element);

				if (render_fn) {
					var tmp_comment = null;

					if (svelte_element_hydrating && svelte_element_is_raw_text_element(next_tag)) {
						// prevent hydration glitches (code just below expects an anchor)
						svelte_element_append_child(element, (tmp_comment = svelte_element_create_comment('')));
					}

					// If hydrating, use the existing ssr comment as the anchor so that the
					// inner open and close methods can pick up the existing nodes correctly
					var child_anchor = svelte_element_hydrating
						? svelte_element_get_first_child(element)
						: /** @type {Text} */ (svelte_element_append_child(element, svelte_element_create_anchor()));

					if (svelte_element_hydrating) {
						if (child_anchor === null) {
							svelte_element_set_hydrating(false);
						} else {
							svelte_element_set_hydrate_node(child_anchor);
						}
					}

					svelte_element_set_animation_effect_override(parent_effect);

					// `child_anchor` is undefined if this is a void element, but we still
					// need to call `render_fn` in order to run actions etc. If the element
					// contains children, it's a user error (which is warned on elsewhere)
					// and the DOM will be silently discarded
					render_fn(element, child_anchor);
					if (tmp_comment) {
						svelte_element_remove_child(element, tmp_comment);
					}
					svelte_element_set_animation_effect_override(null);
				}

				// we do this after calling `render_fn` so that child effects don't override `nodes.end`
				/** @type {Effect & { nodes: EffectNodes }} */ (svelte_element_active_effect).nodes.end = element;

				// we only move the node if we are not hydrating since a claimed element is already in place
				if (!is_hydrating) svelte_element_insert_before(anchor, element);
			}

			if (svelte_element_hydrating) {
				svelte_element_set_hydrate_node(anchor);
			}
		});

		// revert to the default state after the effect has been created
		svelte_element_set_should_intro(true);

		return () => {
			if (next_tag) {
				// if we're in this callback because we're re-running the effect,
				// disable intros (unless no element is currently displayed)
				svelte_element_set_should_intro(false);
			}
		};
	}, (/* inlined export .EFFECT_TRANSPARENT */65536));

	svelte_element_teardown(() => {
		svelte_element_set_should_intro(true);
	});

	if (was_hydrating) {
		svelte_element_set_hydrating(true);
		svelte_element_set_hydrate_node(anchor);
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/blocks/svelte-head.js
/* unused harmony import specifier */ var svelte_head_hydrating;
/* unused harmony import specifier */ var svelte_head_hydrate_node;
/* unused harmony import specifier */ var svelte_head_set_hydrating;
/* unused harmony import specifier */ var svelte_head_set_hydrate_node;
/* unused harmony import specifier */ var svelte_head_get_first_child;
/* unused harmony import specifier */ var svelte_head_node_type;
/* unused harmony import specifier */ var svelte_head_get_node_value;
/* unused harmony import specifier */ var svelte_head_get_next_sibling;
/* unused harmony import specifier */ var svelte_head_remove_node;
/* unused harmony import specifier */ var svelte_head_append_child;
/* unused harmony import specifier */ var svelte_head_create_anchor;
/* unused harmony import specifier */ var svelte_head_block;
/* unused harmony import specifier */ var svelte_head_branch;
/** @import { TemplateNode } from '#client' */






/**
 * @param {string} hash
 * @param {(anchor: Node) => void} render_fn
 * @returns {void}
 */
function head(hash, render_fn) {
	// The head function may be called after the first hydration pass and ssr comment nodes may still be present,
	// therefore we need to skip that when we detect that we're not in hydration mode.
	let previous_hydrate_node = null;
	let was_hydrating = svelte_head_hydrating;

	/** @type {Comment | Text} */
	var anchor;

	if (svelte_head_hydrating) {
		previous_hydrate_node = svelte_head_hydrate_node;

		var head_anchor = svelte_head_get_first_child(document.head);

		// There might be multiple head blocks in our app, and they could have been
		// rendered in an arbitrary order — find one corresponding to this component
		while (
			head_anchor !== null &&
			(svelte_head_node_type(head_anchor) !== (/* inlined export .COMMENT_NODE */8) || svelte_head_get_node_value(head_anchor) !== hash)
		) {
			head_anchor = svelte_head_get_next_sibling(head_anchor);
		}

		// If we can't find an opening hydration marker, skip hydration (this can happen
		// if a framework rendered body but not head content)
		if (head_anchor === null) {
			svelte_head_set_hydrating(false);
		} else {
			var start = /** @type {TemplateNode} */ (svelte_head_get_next_sibling(head_anchor));
			svelte_head_remove_node(/** @type {ChildNode} */ (head_anchor)); // in case this component is repeated

			svelte_head_set_hydrate_node(start);
		}
	}

	if (!svelte_head_hydrating) {
		anchor = /** @type {Comment | Text} */ (svelte_head_append_child(document.head, svelte_head_create_anchor()));
	}

	try {
		svelte_head_block(() => {
			var e = svelte_head_branch(() => render_fn(anchor));
			e.f |= (/* inlined export .HEAD_EFFECT */262144);

			if (!svelte_head_hydrating) {
				if (e.nodes === null) {
					e.nodes = { start: anchor, end: anchor, a: null, t: null };
				} else {
					e.nodes.end = anchor;
				}
			}
		});
	} finally {
		if (was_hydrating) {
			svelte_head_set_hydrating(true);
			svelte_head_set_hydrate_node(/** @type {TemplateNode} */ (previous_hydrate_node));
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/css.js
/* unused harmony import specifier */ var css_register_style;
/* unused harmony import specifier */ var css_effect;
/* unused harmony import specifier */ var css_create_element;
/* unused harmony import specifier */ var css_set_text_content;
/* unused harmony import specifier */ var css_append_child;
/* unused harmony import specifier */ var css_active_effect;






/**
 * @param {Node} anchor
 * @param {{ hash: string, code: string }} css
 */
function css_append_styles(anchor, css) {
	// Use an effect to ensure `anchor` is in the DOM, otherwise getRootNode() will yield wrong results
	css_effect(() => {
		// Bit of a hack: branches.js/each.js use offscreen fragments with temporary text nodes that will
		// never be connected to the real dom. Therefore walk up to the branch that has created the component
		// whose styles we want to append, and check its node instead. It will be connected by the time we get here.
		anchor = css_active_effect?.parent?.nodes?.start ?? anchor;
		var root = anchor.getRootNode();

		var target = /** @type {ShadowRoot} */ (root).host
			? /** @type {ShadowRoot} */ (root)
			: (/** @type {Document} */ (root).head ?? /** @type {Document} */ (root.ownerDocument).head);

		// Always querying the DOM is roughly the same perf as additionally checking for presence in a map first assuming
		// that you'll get cache hits half of the time, so we just always query the dom for simplicity and code savings.
		if (!(/** @type {Element} */ (target).querySelector('#' + css.hash))) {
			const style = css_create_element('style');
			style.id = css.hash;
			css_set_text_content(style, css.code);

			css_append_child(target, style);

			if ((/* inlined export ["default"] */false)) {
				css_register_style(css.hash, style);
			}
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/actions.js
/** @import { ActionPayload } from '#client' */




/**
 * @template P
 * @param {Element} dom
 * @param {(dom: Element, value?: P) => ActionPayload<P>} action
 * @param {() => P} [get_value]
 * @returns {void}
 */
function action(dom, action, get_value) {
	effect(() => {
		var payload = runtime_untrack(() => action(dom, get_value?.()) || {});

		if (get_value && payload?.update) {
			var inited = false;
			/** @type {P} */
			var prev = /** @type {any} */ ({}); // initialize with something so it's never equal on first run

			render_effect(() => {
				var value = get_value();

				// Action's update method is coarse-grained, i.e. when anything in the passed value changes, update.
				// This works in legacy mode because of mutable_source being updated as a whole, but when using $state
				// together with actions and mutation, it wouldn't notice the change without a deep read.
				deep_read_state(value);

				if (inited && safe_not_equal(prev, value)) {
					prev = value;
					/** @type {Function} */ (payload.update)(value);
				}
			});

			inited = true;
		}

		if (payload?.destroy) {
			return () => /** @type {Function} */ (payload.destroy)();
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/attachments.js
/* unused harmony import specifier */ var attachments_managed;
/* unused harmony import specifier */ var attachments_destroy_effect;
/* unused harmony import specifier */ var attachments_branch;
/* unused harmony import specifier */ var attachments_effect;
/** @import { Effect } from '#client' */


// TODO in 6.0 or 7.0, when we remove legacy mode, we can simplify this by
// getting rid of the block/branch stuff and just letting the effect rip.
// see https://github.com/sveltejs/svelte/pull/15962

/**
 * @param {Element} node
 * @param {() => (node: Element) => void} get_fn
 */
function attach(node, get_fn) {
	/** @type {false | undefined | ((node: Element) => void)} */
	var fn = undefined;

	/** @type {Effect | null} */
	var e;

	attachments_managed(() => {
		if (fn !== (fn = get_fn())) {
			if (e) {
				attachments_destroy_effect(e);
				e = null;
			}

			if (fn) {
				e = attachments_branch(() => {
					attachments_effect(() => /** @type {(node: Element) => void} */ (fn)(node));
				});
			}
		}
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/class.js







/**
 * @param {Element} dom
 * @param {boolean | number} is_html
 * @param {string | null} value
 * @param {string} [hash]
 * @param {Record<string, any>} [prev_classes]
 * @param {Record<string, any>} [next_classes]
 * @returns {Record<string, boolean> | undefined}
 */
function set_class(dom, is_html, value, hash, prev_classes, next_classes) {
	var prev = /** @type {any} */ (dom)[CLASS_CACHE];

	if (
		hydrating ||
		prev !== value ||
		prev === undefined || // for edge case of `class={undefined}`
		// custom renderers only deal in attributes, so rather than toggling individual classes
		// (which would mean editing the `class` attribute), always set the whole thing
		(custom_renderers_flag && current_renderer !== null)
	) {
		var next_class_name = to_class(value, hash, next_classes);

		if (!hydrating || next_class_name !== get_attribute(dom, 'class')) {
			// Removing the attribute when the value is only an empty string causes
			// performance issues vs simply making the className an empty string. So
			// we should only remove the class if the value is nullish
			// and there no hash/directives :
			if (next_class_name == null) {
				remove_attribute(dom, 'class');
			} else if (is_html) {
				dom.className = next_class_name;
			} else {
				set_attribute(dom, 'class', next_class_name);
			}
		}

		/** @type {any} */ (dom)[CLASS_CACHE] = value;
	} else if (next_classes && prev_classes !== next_classes) {
		for (var key in next_classes) {
			var is_present = !!next_classes[key];

			if (prev_classes == null || is_present !== !!prev_classes[key]) {
				class_list_toggle(/** @type {HTMLElement} */ (dom), key, is_present);
			}
		}
	}

	return next_classes;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/style.js







/**
 * @param {Element & ElementCSSInlineStyle} dom
 * @param {Record<string, any>} prev
 * @param {Record<string, any>} next
 * @param {string} [priority]
 */
function update_styles(dom, prev = {}, next, priority) {
	for (var key in next) {
		var value = next[key];

		if (prev[key] !== value) {
			if (next[key] == null) {
				style_remove_property(/** @type {HTMLElement} */ (dom), key);
			} else {
				style_set_property(/** @type {HTMLElement} */ (dom), key, value, priority);
			}
		}
	}
}

/**
 * @param {Element & ElementCSSInlineStyle} dom
 * @param {string | null} value
 * @param {Record<string, any> | [Record<string, any>, Record<string, any>]} [prev_styles]
 * @param {Record<string, any> | [Record<string, any>, Record<string, any>]} [next_styles]
 */
function set_style(dom, value, prev_styles, next_styles) {
	var prev = /** @type {any} */ (dom)[STYLE_CACHE];

	// Custom renderers only deal in attributes, so rather than updating individual properties
	// (which would mean parsing and editing the `style` attribute), always set the whole thing
	if (hydrating || prev !== value || (custom_renderers_flag && current_renderer !== null)) {
		var next_style_attr = to_style(value, next_styles);

		if (!hydrating || next_style_attr !== get_attribute(dom, 'style')) {
			if (next_style_attr == null) {
				remove_attribute(dom, 'style');
			} else {
				set_css_text(/** @type {HTMLElement} */ (dom), next_style_attr);
			}
		}

		/** @type {any} */ (dom)[STYLE_CACHE] = value;
	} else if (next_styles) {
		if (Array.isArray(next_styles)) {
			update_styles(dom, prev_styles?.[0], next_styles[0]);
			update_styles(dom, prev_styles?.[1], next_styles[1], 'important');
		} else {
			update_styles(dom, prev_styles, next_styles);
		}
	}

	return next_styles;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
/* unused harmony import specifier */ var select_teardown;
/* unused harmony import specifier */ var select_effect;
/* unused harmony import specifier */ var select_listen_to_event_and_reset_event;
/* unused harmony import specifier */ var select_is;
/* unused harmony import specifier */ var select_is_array;
/* unused harmony import specifier */ var select_w;
/* unused harmony import specifier */ var select_current_batch;
/* unused harmony import specifier */ var select_view_batch;
/* unused harmony import specifier */ var select_has_attribute;
/* unused harmony import specifier */ var set_attribute_op;
/* unused harmony import specifier */ var select_remove_attribute;
/** @import { Batch } from '../../../reactivity/batch.js' */








/**
 * Sets the `selected` attribute on an option so form reset can restore it.
 * @param {HTMLOptionElement} option
 * @param {boolean} selected
 */
function set_selected(option, selected) {
	if (selected) {
		// The selected option could've changed via user selection, and
		// setting the value without this check would set it back.
		if (!select_has_attribute(option, 'selected')) {
			set_attribute_op(option, 'selected', '');
		}
	} else {
		select_remove_attribute(option, 'selected');
	}
}

/**
 * Sets the options a form reset should restore. The first call selects
 * them if nothing has set a value, later calls leave the current selection alone.
 * @param {HTMLSelectElement} select
 * @param {any} value
 */
function set_default_select_value(select, value) {
	var mounting = !('__defaultValue' in select);
	// @ts-expect-error
	if (!mounting && select.__defaultValue === value) return;
	// @ts-expect-error
	select.__defaultValue = value;
	apply_default_select_value(select, !mounting || '__value' in select);
}

/**
 * Marks the options matching `__defaultValue` as selected. Without `preserve`
 * a newly matching option gets selected, as an inserted `<option selected>` would.
 * @param {HTMLSelectElement} select
 * @param {boolean} preserve
 */
function apply_default_select_value(select, preserve) {
	// @ts-expect-error
	var value = select.__defaultValue;
	var multiple = select.multiple;
	var values = multiple ? (value ?? []) : null;

	if (multiple && !select_is_array(values)) return;

	var index = select.selectedIndex;
	var selected = preserve && multiple ? new Set(select.selectedOptions) : null;

	for (var option of select.options) {
		var option_value = get_option_value(option);
		set_selected(
			option,
			multiple ? /** @type {any[]} */ (values).includes(option_value) : select_is(option_value, value)
		);
	}

	if (!preserve) return;

	if (selected !== null) {
		for (option of select.options) {
			var was_selected = selected.has(option);
			if (option.selected !== was_selected) option.selected = was_selected;
		}
	} else if (select.selectedIndex !== index) {
		select.selectedIndex = index;
	}
}

/**
 * Selects the correct option(s) (depending on whether this is a multiple select)
 * @template V
 * @param {HTMLSelectElement} select
 * @param {V} value
 * @param {boolean} mounting
 */
function select_option(select, value, mounting = false) {
	if (select.multiple) {
		// If value is null or undefined, keep the selection as is
		if (value == undefined) {
			return;
		}

		// If not an array, warn and keep the selection as is
		if (!select_is_array(value)) {
			return select_w.select_multiple_invalid_value();
		}

		// Otherwise, update the selection
		for (var option of select.options) {
			option.selected = value.includes(get_option_value(option));
		}

		return;
	}

	for (option of select.options) {
		var option_value = get_option_value(option);
		if (select_is(option_value, value)) {
			option.selected = true;
			return;
		}
	}

	if (!mounting || value !== undefined) {
		select.selectedIndex = -1; // no option should be selected
	}
}

/**
 * Sets up a mutation observer to sync the current selection
 * and default to the dom when the options change, for example
 * when they are inside an `#each` block. Called once per `<select>`,
 * by the compiled output or by `attribute_effect` for spreads.
 * @param {HTMLSelectElement} select
 */
function init_select(select) {
	var observer = new MutationObserver((entries) => {
		// Mutations related to `<selectedcontent>` can never affect the option list.
		// Reacting to them could revert a user-initiated selection change, because the
		// records are delivered as soon as any listener returns (e.g. a delegated `input`
		// handler), which can happen before the `change` handler has updated `__value`
		if (entries.every(is_selectedcontent_mutation)) return;

		if ('__defaultValue' in select) {
			apply_default_select_value(select, false);
		}

		if ('__value' in select) {
			select_option(select, select.__value);
		}
		// Deliberately don't update the potential binding value,
		// the model should be preserved unless explicitly changed
	});

	observer.observe(select, {
		// Listen to option element changes
		childList: true,
		subtree: true, // because of <optgroup>
		// Listen to option element value attribute changes
		// (doesn't get notified of select value changes,
		// because that property is not reflected as an attribute)
		attributes: true,
		attributeFilter: ['value']
	});

	select_teardown(() => {
		observer.disconnect();
	});
}

/**
 * @param {HTMLSelectElement} select
 * @param {() => unknown} get
 * @param {(value: unknown) => void} set
 * @returns {void}
 */
function bind_select_value(select, get, set = get) {
	var batches = new WeakSet();
	var mounting = true;

	select_listen_to_event_and_reset_event(select, 'change', (is_reset) => {
		var query = is_reset ? '[selected]' : ':checked';
		/** @type {unknown} */
		var value;

		if (select.multiple) {
			value = [].map.call(select.querySelectorAll(query), get_option_value);
		} else {
			/** @type {HTMLOptionElement | null} */
			var selected_option =
				select.querySelector(query) ??
				// will fall back to first non-disabled option if no option is selected
				select.querySelector('option:not([disabled])');
			value = selected_option && get_option_value(selected_option);
		}

		set(value);

		// @ts-ignore
		select.__value = value;

		if (select_current_batch !== null) {
			batches.add(select_current_batch);
		}
	});

	// Needs to be an effect, not a render_effect, so that in case of each loops the logic runs after the each block has updated
	select_effect(() => {
		var value = get();

		if (select === document.activeElement) {
			// Don't update the <select> if it is focused. We can get here if, for example,
			// an update is deferred because of async work depending on the select:
			//
			// <select bind:value={selected}>...</select>
			// <p>{await find(selected)}</p>
			if (batches.has(/** @type {Batch} */ (select_view_batch))) {
				return;
			}
		}

		select_option(select, value, mounting);

		// Mounting and value undefined -> take selection from dom
		if (mounting && value === undefined) {
			/** @type {HTMLOptionElement | null} */
			var selected_option = select.querySelector(':checked');
			if (selected_option !== null) {
				value = get_option_value(selected_option);
				set(value);
			}
		}

		// @ts-ignore
		select.__value = value;
		mounting = false;
	});
}

/** @param {HTMLOptionElement} option */
function get_option_value(option) {
	// __value only exists if the <option> has a value attribute
	if ('__value' in option) {
		return option.__value;
	} else {
		return option.value;
	}
}

/**
 * Returns `true` if the mutation stems from the browser mirroring the selected
 * option's content into `<selectedcontent>`, or from us replacing the
 * `<selectedcontent>` element with a clone of itself
 * @param {MutationRecord} entry
 */
function is_selectedcontent_mutation(entry) {
	if (/** @type {Element} */ (entry.target).closest('selectedcontent') !== null) {
		return true;
	}

	if (entry.type === 'childList') {
		var nodes = [...entry.addedNodes, ...entry.removedNodes];
		return nodes.length > 0 && nodes.every((node) => node.nodeName === 'SELECTEDCONTENT');
	}

	return false;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/attributes.js
/* unused harmony import specifier */ var attributes_hydrating;
/* unused harmony import specifier */ var attributes_set_hydrating;
/* unused harmony import specifier */ var attributes_delegated;
/* unused harmony import specifier */ var attributes_delegate;
/* unused harmony import specifier */ var attributes_create_event;
/* unused harmony import specifier */ var attributes_autofocus;
/* unused harmony import specifier */ var attributes_IS_XHTML;
/* unused harmony import specifier */ var attributes_can_delegate_event;
/* unused harmony import specifier */ var attributes_is_capture_event;
/* unused harmony import specifier */ var attributes_normalize_attribute;
/* unused harmony import specifier */ var attributes_active_reaction;
/* unused harmony import specifier */ var attributes_active_effect;
/* unused harmony import specifier */ var attributes_set_active_reaction;
/* unused harmony import specifier */ var attributes_set_active_effect;
/* unused harmony import specifier */ var attributes_get;
/* unused harmony import specifier */ var attributes_attach;
/* unused harmony import specifier */ var attributes_clsx;
/* unused harmony import specifier */ var attributes_set_class;
/* unused harmony import specifier */ var attributes_set_style;
/* unused harmony import specifier */ var attributes_NAMESPACE_HTML;
/* unused harmony import specifier */ var attributes_UNINITIALIZED;
/* unused harmony import specifier */ var attributes_ATTACHMENT_KEY;
/* unused harmony import specifier */ var attributes_managed;
/* unused harmony import specifier */ var attributes_destroy_effect;
/* unused harmony import specifier */ var attributes_branch;
/* unused harmony import specifier */ var attributes_effect;
/* unused harmony import specifier */ var attributes_set_selected;
/* unused harmony import specifier */ var attributes_set_default_select_value;
/* unused harmony import specifier */ var attributes_select_option;
/* unused harmony import specifier */ var attributes_init_select;
/* unused harmony import specifier */ var attributes_flatten;
/* unused harmony import specifier */ var attributes_set_element_checked;
/* unused harmony import specifier */ var attributes_set_element_default_checked;
/* unused harmony import specifier */ var attributes_set_element_default_value;
/* unused harmony import specifier */ var attributes_get_attribute;
/* unused harmony import specifier */ var attributes_node_name;
/* unused harmony import specifier */ var attributes_has_attribute;
/* unused harmony import specifier */ var attributes_remove_event_listener;
/* unused harmony import specifier */ var attributes_set_attribute_op;
/* unused harmony import specifier */ var attributes_remove_attribute;
/* unused harmony import specifier */ var attributes_set_element_value;
/* unused harmony import specifier */ var attributes_current_renderer;
/** @import { Effect } from '#client' */
/** @import { Blocker } from '../../reactivity/async.js' */





















const CLASS = Symbol('class');
const STYLE = Symbol('style');

const IS_CUSTOM_ELEMENT = Symbol('is custom element');
const IS_HTML = Symbol('is html');

const LINK_TAG = IS_XHTML ? 'link' : 'LINK';
const INPUT_TAG = (/* unused pure expression or super */ null && (attributes_IS_XHTML ? 'input' : 'INPUT'));
const OPTION_TAG = (/* unused pure expression or super */ null && (attributes_IS_XHTML ? 'option' : 'OPTION'));
const SELECT_TAG = (/* unused pure expression or super */ null && (attributes_IS_XHTML ? 'select' : 'SELECT'));
const PROGRESS_TAG = IS_XHTML ? 'progress' : 'PROGRESS';

/**
 * The value/checked attribute in the template actually corresponds to the defaultValue property, so we need
 * to remove it upon hydration to avoid a bug when someone resets the form value.
 * @param {HTMLInputElement} input
 * @returns {void}
 */
function remove_input_defaults(input) {
	if (!hydrating) return;

	// we should be safe here from custom renderers as this only run during hydration

	var already_removed = false;

	// We try and remove the default attributes later, rather than sync during hydration.
	// Doing it sync during hydration has a negative impact on performance, but deferring the
	// work in an idle task alleviates this greatly. If a form reset event comes in before
	// the idle callback, then we ensure the input defaults are cleared just before.
	var remove_defaults = () => {
		if (already_removed) return;
		already_removed = true;

		// Remove the attributes but preserve the values
		if (has_attribute(input, 'value')) {
			var value = input.value;
			attributes_set_attribute(input, 'value', null);
			input.value = value;
		}

		if (has_attribute(input, 'checked')) {
			var checked = input.checked;
			attributes_set_attribute(input, 'checked', null);
			input.checked = checked;
		}
	};

	/** @type {any} */ (input)[FORM_RESET_HANDLER] = remove_defaults;
	queue_micro_task(remove_defaults);
	add_form_reset_listener();
}

/**
 * @param {Element} element
 * @param {any} value
 */
function set_value(element, value) {
	var attributes = get_attributes(element);

	if (
		attributes.value ===
			(attributes.value =
				// treat null and undefined the same for the initial value
				value ?? undefined) ||
		// `progress` elements always need their value set when it's `0`
		(current_renderer == null &&
			/** @type {any} */ (element).value === value &&
			(value !== 0 || node_name(element) !== PROGRESS_TAG))
	) {
		return;
	}

	set_element_value(element, value);
}

/**
 * @param {Element} element
 * @param {boolean} checked
 */
function set_checked(element, checked) {
	var attributes = get_attributes(element);

	if (
		attributes.checked ===
		(attributes.checked =
			// treat null and undefined the same for the initial value
			checked ?? undefined)
	) {
		return;
	}

	attributes_set_element_checked(element, checked);
}

/**
 * Applies the default checked property without influencing the current checked property.
 * @param {HTMLInputElement} element
 * @param {boolean} checked
 */
function set_default_checked(element, checked) {
	attributes_set_element_default_checked(element, checked);
}

/**
 * Applies the default value property without influencing the current value property.
 * @param {HTMLInputElement | HTMLTextAreaElement} element
 * @param {string} value
 */
function set_default_value(element, value) {
	attributes_set_element_default_value(element, value);
}

/**
 * @param {Element} element
 * @param {string} attribute
 * @param {string | null} value
 * @param {boolean} [skip_warning]
 */
function attributes_set_attribute(element, attribute, value, skip_warning) {
	var attributes = get_attributes(element);

	if (hydrating) {
		attributes[attribute] = get_attribute(element, attribute);

		if (
			attribute === 'src' ||
			attribute === 'srcset' ||
			(attribute === 'href' && node_name(element) === LINK_TAG)
		) {
			if (!skip_warning) {
				check_src_in_dev_hydration(element, attribute, value ?? '');
			}

			// If we reset these attributes, they would result in another network request, which we want to avoid.
			// We assume they are the same between client and server as checking if they are equal is expensive
			// (we can't just compare the strings as they can be different between client and server but result in the
			// same url, so we would need to create hidden anchor elements to compare them)
			return;
		}
	}

	var previous = attributes[attribute];
	if (previous === (attributes[attribute] = value)) return;

	if (attribute === 'loading') {
		// @ts-expect-error
		element[LOADING_ATTR_SYMBOL] = value;
	}

	if (value == null) {
		remove_attribute(element, attribute);
	} else if (typeof value !== 'string' && get_setters(element).has(attribute)) {
		// @ts-ignore
		element[attribute] = value;
	} else if (
		// while hydrating, skip a number or boolean whose string the server already rendered
		!(
			hydrating &&
			(typeof value === 'number' || typeof value === 'boolean') &&
			previous === String(value)
		)
	) {
		set_attribute(element, attribute, value);
	}
}

/**
 * @param {Element} dom
 * @param {string} attribute
 * @param {string} value
 */
function set_xlink_attribute(dom, attribute, value) {
	// custom renderer safe since we never emit this
	dom.setAttributeNS('http://www.w3.org/1999/xlink', attribute, value);
}

/**
 * @param {HTMLElement} node
 * @param {string} prop
 * @param {any} value
 */
function set_custom_element_data(node, prop, value) {
	// custom renderer safe since we never emit this
	// We need to ensure that setting custom element props, which can
	// invoke lifecycle methods on other custom elements, does not also
	// associate those lifecycle methods with the current active reaction
	// or effect
	var previous_reaction = attributes_active_reaction;
	var previous_effect = attributes_active_effect;

	// If we're hydrating but the custom element is from Svelte, and it already scaffolded,
	// then it might run block logic in hydration mode, which we have to prevent.
	let was_hydrating = attributes_hydrating;
	if (attributes_hydrating) {
		attributes_set_hydrating(false);
	}

	attributes_set_active_reaction(null);
	attributes_set_active_effect(null);

	try {
		if (
			// `style` should use `set_attribute` rather than the setter
			prop !== 'style' &&
			// Don't compute setters for custom elements while they aren't registered yet,
			// because during their upgrade/instantiation they might add more setters.
			// Instead, fall back to a simple "an object, then set as property" heuristic.
			(setters_cache.has(attributes_get_attribute(node, 'is') || attributes_node_name(node)) ||
			// customElements may not be available in browser extension contexts
			!customElements ||
			customElements.get(attributes_get_attribute(node, 'is') || attributes_node_name(node).toLowerCase())
				? get_setters(node).has(prop)
				: value && typeof value === 'object')
		) {
			// @ts-expect-error
			node[prop] = value;
		} else {
			// We did getters etc checks already, stringify before passing to set_attribute
			// to ensure it doesn't invoke the same logic again, and potentially populating
			// the setters cache too early.
			attributes_set_attribute(node, prop, value == null ? value : String(value));
		}
	} finally {
		attributes_set_active_reaction(previous_reaction);
		attributes_set_active_effect(previous_effect);
		if (was_hydrating) {
			attributes_set_hydrating(true);
		}
	}
}

/**
 * Spreads attributes onto a DOM element, taking into account the currently set attributes
 * @param {Element & ElementCSSInlineStyle} element
 * @param {Record<string | symbol, any> | undefined} prev
 * @param {Record<string | symbol, any>} next New attributes - this function mutates this object
 * @param {string} [css_hash]
 * @param {boolean} [should_remove_defaults]
 * @param {boolean} [skip_warning]
 * @returns {Record<string, any>}
 */
function set_attributes(
	element,
	prev,
	next,
	css_hash,
	should_remove_defaults = false,
	skip_warning = false
) {
	if (attributes_hydrating && should_remove_defaults && attributes_node_name(element) === INPUT_TAG) {
		if (!('defaultValue' in next || 'defaultChecked' in next)) {
			remove_input_defaults(/** @type {HTMLInputElement} */ (element));
		}
	}

	var attributes = get_attributes(element);

	var is_custom_element = attributes[IS_CUSTOM_ELEMENT];
	var preserve_attribute_case = !attributes[IS_HTML];

	// If we're hydrating but the custom element is from Svelte, and it already scaffolded,
	// then it might run block logic in hydration mode, which we have to prevent.
	let is_hydrating_custom_element = attributes_hydrating && is_custom_element;
	if (is_hydrating_custom_element) {
		attributes_set_hydrating(false);
	}

	var current = prev || {};
	var is_option_element = attributes_node_name(element) === OPTION_TAG;
	var is_select_element = attributes_node_name(element) === SELECT_TAG;

	try {
		for (var key in prev) {
			// don't null our internal $$onX listeners
			if (!(key in next) && key[0] + key[1] !== '$$') {
				next[key] = null;
			}
		}

		if (next.class) {
			next.class = attributes_clsx(next.class);
		} else if (css_hash || next[CLASS]) {
			next.class = null; /* force call to set_class() */
		}

		if (next[STYLE]) {
			next.style ??= null; /* force call to set_style() */
		}

		var setters = get_setters(element);

		if (
			// the following logic only makes sense in a DOM environment
			attributes_current_renderer == null &&
			attributes_node_name(element) === INPUT_TAG &&
			'type' in next &&
			('value' in next || '__value' in next)
		) {
			var type = next.type;

			if (type !== current.type || (type === undefined && element.hasAttribute('type'))) {
				current.type = type;
				attributes_set_attribute(element, 'type', type, skip_warning);
			}
		}

		// since key is captured we use const
		for (const key in next) {
			// let instead of var because referenced in a closure
			let value = next[key];

			// Up here because we want to do this for the initial value, too, even if it's undefined,
			// and this wouldn't be reached in case of undefined because of the equality check below
			if (is_option_element && key === 'value' && value == null) {
				// The <option> element is a special case because removing the value attribute means
				// the value is set to the text content of the option element, and setting the value
				// to null or undefined means the value is set to the string "null" or "undefined".
				// To align with how we handle this case in non-spread-scenarios, this logic is needed.
				// There's a super-edge-case bug here that is left in favor of smaller code size:
				// Because of the "set missing props to null" logic above, we can't differentiate
				// between a missing value and an explicitly set value of null or undefined. That means
				// that once set, the value attribute of an <option> element can't be removed. This is
				// a very rare edge case, and removing the attribute altogether isn't possible either
				// for the <option value={undefined}> case, so we're not losing any functionality here.
				// @ts-ignore
				element.value = element.__value = '';
				current[key] = value;
				continue;
			}

			if (key === 'class') {
				var is_html = attributes_current_renderer == null && element.namespaceURI === attributes_NAMESPACE_HTML;
				attributes_set_class(element, is_html, value, css_hash, prev?.[CLASS], next[CLASS]);
				current[key] = value;
				current[CLASS] = next[CLASS];
				continue;
			}

			if (key === 'style') {
				attributes_set_style(element, value, prev?.[STYLE], next[STYLE]);
				current[key] = value;
				current[STYLE] = next[STYLE];
				continue;
			}

			var prev_value = current[key];

			// Skip if value is unchanged, unless it's `undefined` and the element still has the attribute
			if (value === prev_value && !(value === undefined && attributes_has_attribute(element, key))) {
				continue;
			}

			current[key] = value;

			var prefix = key[0] + key[1]; // this is faster than key.slice(0, 2)
			if (prefix === '$$') continue;

			// omit event handler attributes regardless of casing, matching SSR
			if (prefix !== 'on' && key.length > 2 && prefix.toLowerCase() === 'on') continue;

			if (prefix === 'on') {
				/** @type {{ capture?: true }} */
				const opts = {};
				const event_handle_key = '$$' + key;
				let event_name = key.slice(2);
				var is_delegated = attributes_current_renderer == null && attributes_can_delegate_event(event_name);

				if (attributes_is_capture_event(event_name)) {
					event_name = event_name.slice(0, -7);
					opts.capture = true;
				}

				if (!is_delegated && prev_value) {
					// Listening to same event but different handler -> our handle function below takes care of this
					// If we were to remove and add listeners in this case, it could happen that the event is "swallowed"
					// (the browser seems to not know yet that a new one exists now) and doesn't reach the handler
					// https://github.com/sveltejs/svelte/issues/11903
					if (value != null) continue;

					attributes_remove_event_listener(element, event_name, current[event_handle_key], opts);
					current[event_handle_key] = null;
				}

				if (is_delegated) {
					attributes_delegated(event_name, element, value);
					attributes_delegate([event_name]);
				} else if (value != null) {
					/**
					 * @this {any}
					 * @param {...any} args
					 */
					function handle(...args) {
						current[key].apply(this, args);
					}

					current[event_handle_key] = attributes_create_event(event_name, element, handle, opts);
				}
			} else if (key === 'style') {
				// avoid using the setter
				attributes_set_attribute(element, key, value);
			} else if (key === 'autofocus') {
				if (attributes_current_renderer == null) {
					attributes_autofocus(/** @type {HTMLElement} */ (element), Boolean(value));
				} else {
					// In custom renderer mode, just set autofocus as a regular attribute
					if (value) {
						attributes_set_attribute_op(element, key, value);
					} else {
						attributes_remove_attribute(element, key);
					}
				}
			} else if (!is_custom_element && (key === '__value' || (key === 'value' && value != null))) {
				// @ts-ignore We're not running this for custom elements because __value is actually
				// how Lit stores the current value on the element, and messing with that would break things.
				element.__value = value;
				// we don't set the value if it hasn't changed. This supports invalid number inputs like `1e` because
				// 1. user types 1e
				// 2. the state is updated reading e.target.value which is ''
				// 3. the spreaded value is ''
				// 4. updating input.value would thus, clear the user value
				if (
					prev_value == null ||
					// @ts-ignore
					element.value !== value ||
					(value === 0 && element.nodeName === PROGRESS_TAG)
				) {
					attributes_set_element_value(element, value);
				}
			} else if (key === 'selected' && is_option_element) {
				attributes_set_selected(/** @type {HTMLOptionElement} */ (element), value);
			} else {
				var name = key;
				if (!preserve_attribute_case) {
					name = attributes_normalize_attribute(name);
				}

				var is_default = name === 'defaultValue' || name === 'defaultChecked';

				// A select's default value is represented by selected options, not a property.
				if (is_select_element && name === 'defaultValue') continue;

				if (value == null && !is_custom_element && !is_default) {
					attributes[key] = null;
					if ((name === 'value' || name === 'checked') && attributes_current_renderer == null) {
						// removing value/checked also removes defaultValue/defaultChecked — preserve
						let input = /** @type {HTMLInputElement} */ (element);
						const use_default = prev === undefined;
						if (name === 'value') {
							let previous = input.defaultValue;
							attributes_remove_attribute(input, name);
							attributes_set_element_default_value(input, previous);
							// @ts-ignore
							attributes_set_element_value(input, (input.__value = use_default ? previous : null));
						} else {
							let previous = input.defaultChecked;
							attributes_remove_attribute(input, name);
							attributes_set_element_default_checked(input, previous);
							attributes_set_element_checked(input, use_default ? previous : false);
						}
					} else {
						attributes_remove_attribute(element, key);
						if (name === 'value') {
							// @ts-ignore
							element.__value = null;
						}
					}
				} else if (is_default && attributes_current_renderer != null) {
					// Route through the renderer-aware abstraction so custom renderers
					// see defaultValue/defaultChecked as proper attributes
					if (name === 'defaultValue') {
						attributes_set_element_default_value(element, value);
					} else {
						attributes_set_element_default_checked(element, value);
					}
					// remove it from attributes's cache
					if (name in attributes) attributes[name] = attributes_UNINITIALIZED;
				} else if (
					is_default ||
					((is_custom_element || typeof value !== 'string') && setters.has(name))
				) {
					// @ts-ignore
					element[name] = value;
					// remove it from attributes's cache
					if (name in attributes) attributes[name] = attributes_UNINITIALIZED;
				} else if (typeof value !== 'function') {
					attributes_set_attribute(element, name, value, skip_warning);
				}
			}
		}
	} finally {
		if (is_hydrating_custom_element) {
			attributes_set_hydrating(true);
		}
	}

	return current;
}

/**
 * @param {Element & ElementCSSInlineStyle} element
 * @param {(...expressions: any) => Record<string | symbol, any>} fn
 * @param {Array<() => any>} sync
 * @param {Array<() => Promise<any>>} async
 * @param {Blocker[]} blockers
 * @param {string} [css_hash]
 * @param {boolean} [should_remove_defaults]
 * @param {boolean} [skip_warning]
 */
function attribute_effect(
	element,
	fn,
	sync = [],
	async = [],
	blockers = [],
	css_hash,
	should_remove_defaults = false,
	skip_warning = false
) {
	attributes_flatten(blockers, sync, async, (values) => {
		/** @type {Record<string | symbol, any> | undefined} */
		var prev = undefined;

		/** @type {Record<symbol, Effect>} */
		var effects = {};

		var is_select = attributes_node_name(element) === SELECT_TAG;
		var inited = false;

		attributes_managed(() => {
			var next = fn(...values.map(attributes_get));
			/** @type {Record<string | symbol, any>} */
			var current = set_attributes(
				element,
				prev,
				next,
				css_hash,
				should_remove_defaults,
				skip_warning
			);

			if (inited && is_select) {
				var select = /** @type {HTMLSelectElement} */ (element);

				if ('defaultValue' in next) {
					attributes_set_default_select_value(select, next.defaultValue);
				}

				if ('value' in next) {
					attributes_select_option(select, next.value);
				}
			}

			for (let symbol of Object.getOwnPropertySymbols(effects)) {
				if (!next[symbol]) attributes_destroy_effect(effects[symbol]);
			}

			for (let symbol of Object.getOwnPropertySymbols(next)) {
				var n = next[symbol];

				if (symbol.description === attributes_ATTACHMENT_KEY && (!prev || n !== prev[symbol])) {
					if (effects[symbol]) attributes_destroy_effect(effects[symbol]);
					effects[symbol] = attributes_branch(() => attributes_attach(element, () => n));
				}

				current[symbol] = n;
			}

			prev = current;
		});

		if (is_select) {
			var select = /** @type {HTMLSelectElement} */ (element);

			attributes_effect(() => {
				var attrs = /** @type {Record<string | symbol, any>} */ (prev);

				if ('defaultValue' in attrs) {
					attributes_set_default_select_value(select, attrs.defaultValue);
				}

				attributes_select_option(select, attrs.value, true);
				attributes_init_select(select);
			});
		}

		inited = true;
	});
}

/**
 *
 * @param {Element} element
 */
function get_attributes(element) {
	return /** @type {Record<string | symbol, unknown>} **/ (
		/** @type {any} */ (element)[ATTRIBUTES_CACHE] ??= {
			[IS_CUSTOM_ELEMENT]: node_name(element).includes('-'),
			[IS_HTML]: current_renderer == null && element.namespaceURI === NAMESPACE_HTML
		}
	);
}

/** @type {Map<string, Set<string>>} */
var setters_cache = new Map();
var empty_setters = new Set();

/** @param {Element} element */
function get_setters(element) {
	// if we have a custom renderer we just skip the check all together
	if (current_renderer) return empty_setters;
	var is = get_attribute(element, 'is');
	var cache_key = is || node_name(element);
	var setters = setters_cache.get(cache_key);
	if (setters) return setters;
	setters = new Set();

	// an unregistered custom element can gain setters when it upgrades
	if (
		!customElements ||
		!(is || cache_key.includes('-')) ||
		customElements.get(is || cache_key.toLowerCase())
	) {
		setters_cache.set(cache_key, setters);
	}

	var descriptors;
	var proto = element; // In the case of custom elements there might be setters on the instance
	var element_proto = Element.prototype;

	// Stop at Element, from there on there's only unnecessary (and dangerous, like innerHTML) setters we're not interested in
	// Do not use constructor.name here as that's unreliable in some browser environments
	while (element_proto !== proto) {
		descriptors = get_descriptors(proto);

		for (var key in descriptors) {
			if (
				descriptors[key].set &&
				// better safe than sorry, we don't want spread attributes to mess with HTML content
				key !== 'innerHTML' &&
				key !== 'textContent' &&
				key !== 'innerText'
			) {
				setters.add(key);
			}
		}

		proto = get_prototype_of(proto);
	}

	return setters;
}

/**
 * @param {any} element
 * @param {string} attribute
 * @param {string} value
 */
function check_src_in_dev_hydration(element, attribute, value) {
	if (!(/* inlined export ["default"] */false) || current_renderer != null) return;
	if (attribute === 'srcset' && srcset_url_equal(element, value)) return;
	if (src_url_equal(get_attribute(element, attribute) ?? '', value)) return;

	hydration_attribute_changed(
		attribute,
		element.outerHTML.replace(element.innerHTML, element.innerHTML && '...'),
		String(value)
	);
}

/**
 * @param {string} element_src
 * @param {string} url
 * @returns {boolean}
 */
function src_url_equal(element_src, url) {
	if (element_src === url || current_renderer != null) return true;
	return new URL(element_src, document.baseURI).href === new URL(url, document.baseURI).href;
}

/** @param {string} srcset */
function split_srcset(srcset) {
	return srcset.split(',').map((src) => src.trim().split(' ').filter(Boolean));
}

/**
 * @param {HTMLSourceElement | HTMLImageElement} element
 * @param {string} srcset
 * @returns {boolean}
 */
function srcset_url_equal(element, srcset) {
	if (current_renderer != null) return true;
	var element_urls = split_srcset(element.srcset);
	var urls = split_srcset(srcset);

	return (
		urls.length === element_urls.length &&
		urls.every(
			([url, width], i) =>
				width === element_urls[i][1] &&
				// We need to test both ways because Vite will create an a full URL with
				// `new URL(asset, import.meta.url).href` for the client when `base: './'`, and the
				// relative URLs inside srcset are not automatically resolved to absolute URLs by
				// browsers (in contrast to img.src). This means both SSR and DOM code could
				// contain relative or absolute URLs.
				(src_url_equal(element_urls[i][0], url) || src_url_equal(url, element_urls[i][0]))
		)
	);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/customizable-select.js
/* unused harmony import specifier */ var customizable_select_hydrating;
/* unused harmony import specifier */ var customizable_select_set_hydrating;
/* unused harmony import specifier */ var customizable_select_reset;
/* unused harmony import specifier */ var customizable_select_set_hydrate_node;
/* unused harmony import specifier */ var customizable_select_create_element;
/* unused harmony import specifier */ var customizable_select_create_comment;
/* unused harmony import specifier */ var customizable_select_create_trusted_html;
/* unused harmony import specifier */ var customizable_select_attach;





/** @type {boolean | null} */
let supported = null;

/**
 * Checks if the browser supports rich HTML content inside `<option>` elements.
 * Modern browsers preserve HTML elements inside options, while older browsers
 * strip them during parsing, leaving only text content.
 * @returns {boolean}
 */
function is_supported() {
	if (supported === null) {
		var select = customizable_select_create_element('select');
		select.innerHTML = customizable_select_create_trusted_html('<option><span>t</span></option>');
		supported = /** @type {Element} */ (select.firstChild)?.firstChild?.nodeType === 1;
	}

	return supported;
}

/**
 *
 * @param {HTMLElement} element
 * @param {(new_element: HTMLElement) => void} update_element
 */
function selectedcontent(element, update_element) {
	// if it's not supported no need for special logic
	if (!is_supported()) return;

	// we use the attach function directly just to make sure is executed when is mounted to the dom
	customizable_select_attach(element, () => () => {
		const select = element.closest('select');
		if (!select) return;

		const observer = new MutationObserver((entries) => {
			var selected = false;

			for (const entry of entries) {
				if (entry.target === element) {
					// the `<selectedcontent>` already changed, no need to replace it
					return;
				}

				// if the changes doesn't include the selected `<option>` we don't need to do anything
				selected ||= !!entry.target.parentElement?.closest('option')?.selected;
			}

			if (selected) {
				// replace the `<selectedcontent>` with a clone
				element.replaceWith((element = /** @type {HTMLElement} */ (element.cloneNode(true))));
				update_element(element);
			}
		});

		observer.observe(select, {
			childList: true,
			characterData: true,
			subtree: true
		});

		return () => {
			observer.disconnect();
		};
	});
}

/**
 * Handles rich HTML content inside `<option>`, `<optgroup>`, or `<select>` elements with browser-specific branching.
 * Modern browsers preserve HTML inside options, while older browsers strip it to text only.
 *
 * @param {HTMLOptionElement | HTMLOptGroupElement | HTMLSelectElement} element The element to process
 * @param {() => void} rich_fn Function to process rich HTML content (modern browsers)
 */
function customizable_select(element, rich_fn) {
	var was_hydrating = customizable_select_hydrating;

	if (!is_supported()) {
		customizable_select_set_hydrating(false);
		element.textContent = '';
		element.append(customizable_select_create_comment(''));
	}

	try {
		rich_fn();
	} finally {
		if (was_hydrating) {
			if (customizable_select_hydrating) {
				customizable_select_reset(element);
			} else {
				customizable_select_set_hydrating(true);
				customizable_select_set_hydrate_node(element);
			}
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/document.js
/* unused harmony import specifier */ var document_listen;
/* unused harmony import specifier */ var document_without_reactive_context;


/**
 * @param {(activeElement: Element | null) => void} update
 * @returns {void}
 */
function bind_active_element(update) {
	document_listen(document, ['focusin', 'focusout'], (event) => {
		if (event && event.type === 'focusout' && /** @type {FocusEvent} */ (event).relatedTarget) {
			// The tests still pass if we remove this, because of JSDOM limitations, but it is necessary
			// to avoid temporarily resetting to `document.body`
			return;
		}

		// Removing the focused element fires `focusout` while an effect is running
		document_without_reactive_context(() => update(document.activeElement));
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
/* unused harmony import specifier */ var input_render_effect;
/* unused harmony import specifier */ var input_teardown;
/* unused harmony import specifier */ var input_listen_to_event_and_reset_event;
/* unused harmony import specifier */ var input_e;
/* unused harmony import specifier */ var input_is;
/* unused harmony import specifier */ var input_queue_micro_task;
/* unused harmony import specifier */ var input_hydrating;
/* unused harmony import specifier */ var input_untrack;
/** @import { Batch } from '../../../reactivity/batch.js' */










/**
 * @param {HTMLInputElement} input
 * @param {() => unknown} get
 * @param {(value: unknown) => void} set
 * @returns {void}
 */
function bind_value(input, get, set = get) {
	var batches = new WeakSet();

	listen_to_event_and_reset_event(input, 'input', async (is_reset) => {
		if ((/* inlined export ["default"] */false) && input.type === 'checkbox') {
			// TODO should this happen in prod too?
			input_e.bind_invalid_checkbox_value();
		}

		/** @type {any} */
		var value = is_reset ? input.defaultValue : input.value;
		value = is_numberlike_input(input) ? to_number(value) : value;
		set(value);

		if (batch_current_batch !== null) {
			batches.add(batch_current_batch);
		}

		// Because `{#each ...}` blocks work by updating sources inside the flush,
		// we need to wait a tick before checking to see if we should forcibly
		// update the input and reset the selection state
		await tick();

		// Respect any validation in accessors
		if (value !== (value = get())) {
			var start = input.selectionStart;
			var end = input.selectionEnd;
			var length = input.value.length;

			// the value is coerced on assignment
			input.value = value ?? '';

			// Restore selection
			if (end !== null) {
				var new_length = input.value.length;
				// If cursor was at end and new input is longer, move cursor to new end
				if (start === end && end === length && new_length > length) {
					input.selectionStart = new_length;
					input.selectionEnd = new_length;
				} else {
					input.selectionStart = start;
					input.selectionEnd = Math.min(end, new_length);
				}
			}
		}
	});

	if (
		// If we are hydrating and the value has since changed,
		// then use the updated value from the input instead.
		(hydrating && input.defaultValue !== input.value) ||
		// If defaultValue is set, then value == defaultValue
		// TODO Svelte 6: remove input.value check and set to empty string?
		(runtime_untrack(get) == null && input.value)
	) {
		set(is_numberlike_input(input) ? to_number(input.value) : input.value);

		if (batch_current_batch !== null) {
			batches.add(batch_current_batch);
		}
	}

	render_effect(() => {
		if ((/* inlined export ["default"] */false) && input.type === 'checkbox') {
			// TODO should this happen in prod too?
			input_e.bind_invalid_checkbox_value();
		}

		var value = get();

		if (input === document.activeElement) {
			// Never rewrite the contents of a focused input. We can get here if, for example,
			// an update is deferred because of async work depending on the input:
			//
			// <input bind:value={query}>
			// <p>{await find(query)}</p>
			if (batches.has(/** @type {Batch} */ (batch_view_batch))) {
				return;
			}
		}

		if (is_numberlike_input(input) && value === to_number(input.value)) {
			// handles 0 vs 00 case (see https://github.com/sveltejs/svelte/issues/9959)
			return;
		}

		if (input.type === 'date' && !value && !input.value) {
			// Handles the case where a temporarily invalid date is set (while typing, for example with a leading 0 for the day)
			// and prevents this state from clearing the other parts of the date input (see https://github.com/sveltejs/svelte/issues/7897)
			return;
		}

		// don't set the value of the input if it's the same to allow
		// minlength to work properly
		if (value !== input.value) {
			// @ts-expect-error the value is coerced on assignment
			input.value = value ?? '';
		}
	});
}

/** @type {Set<HTMLInputElement[]>} */
const input_pending = new Set();

/**
 * @param {HTMLInputElement[]} inputs
 * @param {null | [number]} group_index
 * @param {HTMLInputElement} input
 * @param {() => unknown} get
 * @param {(value: unknown) => void} set
 * @returns {void}
 */
function bind_group(inputs, group_index, input, get, set = get) {
	var is_checkbox = input.getAttribute('type') === 'checkbox';
	var binding_group = inputs;

	// needs to be let or related code isn't treeshaken out if it's always false
	let hydration_mismatch = false;

	if (group_index !== null) {
		for (var index of group_index) {
			// @ts-expect-error
			binding_group = binding_group[index] ??= [];
		}
	}

	binding_group.push(input);

	input_listen_to_event_and_reset_event(
		input,
		'change',
		() => {
			// @ts-ignore
			var value = input.__value;

			if (is_checkbox) {
				value = get_binding_group_value(binding_group, value, input.checked);
			}

			set(value);
		},
		// TODO better default value handling
		() => set(is_checkbox ? [] : null)
	);

	input_render_effect(() => {
		var value = get();

		// If we are hydrating and the value has since changed, then use the update value
		// from the input instead.
		if (input_hydrating && input.defaultChecked !== input.checked) {
			hydration_mismatch = true;
			return;
		}

		if (is_checkbox) {
			value = value || [];
			// @ts-ignore
			input.checked = value.includes(input.__value);
		} else {
			// @ts-ignore
			input.checked = input_is(input.__value, value);
		}
	});

	input_teardown(() => {
		var index = binding_group.indexOf(input);

		if (index !== -1) {
			binding_group.splice(index, 1);
		}
	});

	if (!input_pending.has(binding_group)) {
		input_pending.add(binding_group);

		input_queue_micro_task(() => {
			// necessary to maintain binding group order in all insertion scenarios
			binding_group.sort((a, b) => (a.compareDocumentPosition(b) === 4 ? -1 : 1));
			input_pending.delete(binding_group);
		});
	}

	input_queue_micro_task(() => {
		if (hydration_mismatch) {
			var value;

			if (is_checkbox) {
				value = get_binding_group_value(binding_group, value, input.checked);
			} else {
				var hydration_input = binding_group.find((input) => input.checked);
				// @ts-ignore
				value = hydration_input?.__value;
			}

			set(value);
		}
	});
}

/**
 * @param {HTMLInputElement} input
 * @param {() => unknown} get
 * @param {(value: unknown) => void} set
 * @returns {void}
 */
function bind_checked(input, get, set = get) {
	input_listen_to_event_and_reset_event(input, 'change', (is_reset) => {
		var value = is_reset ? input.defaultChecked : input.checked;
		set(value);
	});

	if (
		// If we are hydrating and the value has since changed,
		// then use the update value from the input instead.
		(input_hydrating && input.defaultChecked !== input.checked) ||
		// If defaultChecked is set, then checked == defaultChecked
		input_untrack(get) == null
	) {
		set(input.checked);
	}

	input_render_effect(() => {
		var value = get();
		input.checked = Boolean(value);
	});
}

/**
 * @template V
 * @param {Array<HTMLInputElement>} group
 * @param {V} __value
 * @param {boolean} checked
 * @returns {V[]}
 */
function get_binding_group_value(group, __value, checked) {
	/** @type {Set<V>} */
	var value = new Set();

	for (var i = 0; i < group.length; i += 1) {
		if (group[i].checked) {
			// @ts-ignore
			value.add(group[i].__value);
		}
	}

	if (!checked) {
		value.delete(__value);
	}

	return Array.from(value);
}

/**
 * @param {HTMLInputElement} input
 */
function is_numberlike_input(input) {
	var type = input.type;
	return type === 'number' || type === 'range';
}

/**
 * @param {string} value
 */
function to_number(value) {
	return value === '' ? null : +value;
}

/**
 * @param {HTMLInputElement} input
 * @param {() => FileList | null} get
 * @param {(value: FileList | null) => void} set
 */
function bind_files(input, get, set = get) {
	input_listen_to_event_and_reset_event(
		input,
		'change',
		() => {
			set(input.files);
		},
		() => {
			// A form reset can empty the input's `FileList` in place, which is then the very
			// object the binding already holds and would not be seen as a change: give the
			// input a new, empty one instead
			if (typeof DataTransfer === 'function') {
				input.files = new DataTransfer().files;
			}

			set(input.files);
		}
	);

	if (
		// If we are hydrating and the value has since changed,
		// then use the updated value from the input instead.
		input_hydrating &&
		input.files
	) {
		set(input.files);
	}

	input_render_effect(() => {
		input.files = get();
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/media.js
/* unused harmony import specifier */ var media_render_effect;
/* unused harmony import specifier */ var media_teardown;
/* unused harmony import specifier */ var media_effect;
/* unused harmony import specifier */ var media_listen;



/** @param {TimeRanges} ranges */
function time_ranges_to_array(ranges) {
	var array = [];

	for (var i = 0; i < ranges.length; i += 1) {
		array.push({ start: ranges.start(i), end: ranges.end(i) });
	}

	return array;
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {() => number | undefined} get
 * @param {(value: number) => void} set
 * @returns {void}
 */
function bind_current_time(media, get, set = get) {
	/** @type {number} */
	var raf_id;
	/** @type {number} */
	var value;

	// Ideally, listening to timeupdate would be enough, but it fires too infrequently for the currentTime
	// binding, which is why we use a raf loop, too. We additionally still listen to timeupdate because
	// the user could be scrubbing through the video using the native controls when the media is paused.
	var callback = () => {
		cancelAnimationFrame(raf_id);

		if (!media.paused) {
			raf_id = requestAnimationFrame(callback);
		}

		var next_value = media.currentTime;
		if (value !== next_value) {
			set((value = next_value));
		}
	};

	raf_id = requestAnimationFrame(callback);
	media.addEventListener('timeupdate', callback);

	media_render_effect(() => {
		var next_value = Number(get());

		if (value !== next_value && !isNaN(/** @type {any} */ (next_value))) {
			media.currentTime = value = next_value;
		}
	});

	media_teardown(() => {
		cancelAnimationFrame(raf_id);
		media.removeEventListener('timeupdate', callback);
	});
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {(array: Array<{ start: number; end: number }>) => void} set
 */
function bind_buffered(media, set) {
	/** @type {{ start: number; end: number; }[]} */
	var current;

	// `buffered` can update without emitting any event, so we check it on various events.
	// By specs, `buffered` always returns a new object, so we have to compare deeply.
	media_listen(media, ['loadedmetadata', 'progress', 'timeupdate', 'seeking'], () => {
		var ranges = media.buffered;

		if (
			!current ||
			current.length !== ranges.length ||
			current.some((range, i) => ranges.start(i) !== range.start || ranges.end(i) !== range.end)
		) {
			current = time_ranges_to_array(ranges);
			set(current);
		}
	});
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {(array: Array<{ start: number; end: number }>) => void} set
 */
function bind_seekable(media, set) {
	media_listen(media, ['loadedmetadata'], () => set(time_ranges_to_array(media.seekable)));
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {(array: Array<{ start: number; end: number }>) => void} set
 */
function bind_played(media, set) {
	media_listen(media, ['timeupdate'], () => set(time_ranges_to_array(media.played)));
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {(seeking: boolean) => void} set
 */
function bind_seeking(media, set) {
	media_listen(media, ['seeking', 'seeked'], () => set(media.seeking));
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {(seeking: boolean) => void} set
 */
function bind_ended(media, set) {
	media_listen(media, ['timeupdate', 'ended'], () => set(media.ended));
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {(ready_state: number) => void} set
 */
function bind_ready_state(media, set) {
	media_listen(
		media,
		['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough', 'playing', 'waiting', 'emptied'],
		() => set(media.readyState)
	);
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {() => number | undefined} get
 * @param {(playback_rate: number) => void} set
 */
function bind_playback_rate(media, get, set = get) {
	// Needs to happen after element is inserted into the dom (which is guaranteed by using effect),
	// else playback will be set back to 1 by the browser
	media_effect(() => {
		var value = Number(get());

		if (value !== media.playbackRate && !isNaN(value)) {
			media.playbackRate = value;
		}
	});

	// Start listening to ratechange events after the element is inserted into the dom,
	// else playback will be set to 1 by the browser
	media_effect(() => {
		media_listen(media, ['ratechange'], () => {
			set(media.playbackRate);
		});
	});
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {() => boolean | undefined} get
 * @param {(paused: boolean) => void} set
 */
function bind_paused(media, get, set = get) {
	var paused = get();

	var update = () => {
		if (paused !== media.paused) {
			set((paused = media.paused));
		}
	};

	// If someone switches the src while media is playing, the player will pause.
	// Listen to the canplay event to get notified of this situation.
	media_listen(media, ['play', 'pause', 'canplay'], update, paused == null);

	// Needs to be an effect to ensure media element is mounted: else, if paused is `false` (i.e. should play right away)
	// a "The play() request was interrupted by a new load request" error would be thrown because the resource isn't loaded yet.
	media_effect(() => {
		if ((paused = !!get()) !== media.paused) {
			if (paused) {
				media.pause();
			} else {
				media.play().catch((error) => {
					set((paused = true));
					throw error;
				});
			}
		}
	});
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {() => number | undefined} get
 * @param {(volume: number) => void} set
 */
function bind_volume(media, get, set = get) {
	var callback = () => {
		set(media.volume);
	};

	if (get() == null) {
		callback();
	}

	media_listen(media, ['volumechange'], callback, false);

	media_render_effect(() => {
		var value = Number(get());

		if (value !== media.volume && !isNaN(value)) {
			media.volume = value;
		}
	});
}

/**
 * @param {HTMLVideoElement | HTMLAudioElement} media
 * @param {() => boolean | undefined} get
 * @param {(muted: boolean) => void} set
 */
function bind_muted(media, get, set = get) {
	var callback = () => {
		set(media.muted);
	};

	if (get() == null) {
		callback();
	}

	media_listen(media, ['volumechange'], callback, false);

	media_render_effect(() => {
		var value = !!get();

		if (media.muted !== value) media.muted = value;
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/navigator.js
/* unused harmony import specifier */ var navigator_listen;


/**
 * @param {(online: boolean) => void} update
 * @returns {void}
 */
function bind_online(update) {
	navigator_listen(window, ['online', 'offline'], () => {
		update(navigator.onLine);
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/props.js
/* unused harmony import specifier */ var props_teardown;
/* unused harmony import specifier */ var props_get_descriptor;



/**
 * Makes an `export`ed (non-prop) variable available on the `$$props` object
 * so that consumers can do `bind:x` on the component.
 * @template V
 * @param {Record<string, unknown>} props
 * @param {string} prop
 * @param {V} value
 * @returns {void}
 */
function bind_prop(props, prop, value) {
	var desc = props_get_descriptor(props, prop);

	if (desc && desc.set) {
		props[prop] = value;
		props_teardown(() => {
			props[prop] = null;
		});
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/size.js
/* unused harmony import specifier */ var size_teardown;
/* unused harmony import specifier */ var size_effect;
/* unused harmony import specifier */ var size_untrack;



/**
 * We create one listener for all elements
 * @see {@link https://groups.google.com/a/chromium.org/g/blink-dev/c/z6ienONUb5A/m/F5-VcUZtBAAJ Explanation}
 */
class ResizeObserverSingleton {
	/** */
	#listeners = new WeakMap();

	/** @type {ResizeObserver | undefined} */
	#observer;

	/** @type {ResizeObserverOptions} */
	#options;

	/** @static */
	static entries = new WeakMap();

	/** @param {ResizeObserverOptions} options */
	constructor(options) {
		this.#options = options;
	}

	/**
	 * @param {Element} element
	 * @param {(entry: ResizeObserverEntry) => any} listener
	 */
	observe(element, listener) {
		var listeners = this.#listeners.get(element) || new Set();
		listeners.add(listener);

		this.#listeners.set(element, listeners);
		this.#getObserver().observe(element, this.#options);

		return () => {
			var listeners = this.#listeners.get(element);
			listeners.delete(listener);

			if (listeners.size === 0) {
				this.#listeners.delete(element);
				/** @type {ResizeObserver} */ (this.#observer).unobserve(element);
			}
		};
	}

	#getObserver() {
		return (
			this.#observer ??
			(this.#observer = new ResizeObserver(
				/** @param {any} entries */ (entries) => {
					for (var entry of entries) {
						ResizeObserverSingleton.entries.set(entry.target, entry);
						for (var listener of this.#listeners.get(entry.target) || []) {
							listener(entry);
						}
					}
				}
			))
		);
	}
}

var resize_observer_content_box = /* @__PURE__ */ (/* unused pure expression or super */ null && (new ResizeObserverSingleton({
	box: 'content-box'
})));

var resize_observer_border_box = /* @__PURE__ */ (/* unused pure expression or super */ null && (new ResizeObserverSingleton({
	box: 'border-box'
})));

var resize_observer_device_pixel_content_box = /* @__PURE__ */ (/* unused pure expression or super */ null && (new ResizeObserverSingleton({
	box: 'device-pixel-content-box'
})));

/**
 * @param {Element} element
 * @param {'contentRect' | 'contentBoxSize' | 'borderBoxSize' | 'devicePixelContentBoxSize'} type
 * @param {(entry: keyof ResizeObserverEntry) => void} set
 */
function bind_resize_observer(element, type, set) {
	var observer =
		type === 'contentRect' || type === 'contentBoxSize'
			? resize_observer_content_box
			: type === 'borderBoxSize'
				? resize_observer_border_box
				: resize_observer_device_pixel_content_box;

	var unsub = observer.observe(element, /** @param {any} entry */ (entry) => set(entry[type]));
	size_teardown(unsub);
}

/**
 * @param {HTMLElement} element
 * @param {'clientWidth' | 'clientHeight' | 'offsetWidth' | 'offsetHeight'} type
 * @param {(size: number) => void} set
 */
function bind_element_size(element, type, set) {
	var unsub = resize_observer_border_box.observe(element, () => set(element[type]));

	size_effect(() => {
		// The update could contain reads which should be ignored
		size_untrack(() => set(element[type]));
		return unsub;
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
/** @import { ComponentContext, Effect } from '#client' */





/**
 * @param {any} bound_value
 * @param {Element} element_or_component
 * @returns {boolean}
 */
function is_bound_this(bound_value, element_or_component) {
	return (
		bound_value === element_or_component || bound_value?.[STATE_SYMBOL] === element_or_component
	);
}

/**
 * @param {any} element_or_component
 * @param {(value: unknown, ...parts: unknown[]) => void} update
 * @param {(...parts: unknown[]) => unknown} get_value
 * @param {() => unknown[]} [get_parts] Set if the this binding is used inside an each block,
 * 										returns all the parts of the each block context that are used in the expression
 * @returns {void}
 */
function bind_this(
	element_or_component = mark_as_component(),
	update,
	get_value,
	get_parts
) {
	var component_effect = /** @type {ComponentContext} */ (component_context).r;
	var parent = /** @type {Effect} */ (runtime_active_effect);

	effect(() => {
		/** @type {unknown[]} */
		var old_parts;

		/** @type {unknown[]} */
		var parts;

		render_effect(() => {
			old_parts = parts;
			// We only track changes to the parts, not the value itself to avoid unnecessary reruns.
			parts = get_parts?.() || [];

			runtime_untrack(() => {
				if (!is_bound_this(get_value(...parts), element_or_component)) {
					update(element_or_component, ...parts);
					// If this is an effect rerun (cause: each block context changes), then nullify the binding at
					// the previous position if it isn't already taken over by a different effect.
					if (old_parts && is_bound_this(get_value(...old_parts), element_or_component)) {
						update(null, ...old_parts);
					}
				}
			});
		});

		return () => {
			// When the bind:this effect is destroyed, we go up the effect parent chain until we find the last parent effect that is destroyed,
			// or the effect containing the component bind:this is in (whichever comes first). That way we can time the nulling of the binding
			// as close to user/developer expectation as possible.
			// TODO Svelte 6: Decide if we want to keep this logic or just always null the binding in the component effect's teardown
			// (which would be simpler, but less intuitive in some cases, and breaks the `ondestroy-before-cleanup` test)
			let p = parent;
			while (p !== component_effect && p.parent !== null && p.parent.f & DESTROYING) {
				p = p.parent;
			}
			const teardown = () => {
				if (parts && is_bound_this(get_value(...parts), element_or_component)) {
					update(null, ...parts);
				}
			};
			const original_teardown = p.teardown;
			p.teardown = () => {
				teardown();
				original_teardown?.();
			};
		};
	});

	return element_or_component;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/universal.js
/* unused harmony import specifier */ var universal_render_effect;
/* unused harmony import specifier */ var universal_teardown;
/* unused harmony import specifier */ var universal_listen;



/**
 * @param {'innerHTML' | 'textContent' | 'innerText'} property
 * @param {HTMLElement} element
 * @param {() => unknown} get
 * @param {(value: unknown) => void} set
 * @returns {void}
 */
function bind_content_editable(property, element, get, set = get) {
	element.addEventListener('input', () => {
		// @ts-ignore
		set(element[property]);
	});

	universal_render_effect(() => {
		var value = get();

		if (element[property] !== value) {
			if (value == null) {
				// @ts-ignore
				var non_null_value = element[property];
				set(non_null_value);
			} else {
				// @ts-ignore
				element[property] = value + '';
			}
		}
	});
}

/**
 * @param {string} property
 * @param {string} event_name
 * @param {Element} element
 * @param {(value: unknown) => void} set
 * @param {() => unknown} [get]
 * @returns {void}
 */
function bind_property(property, event_name, element, set, get) {
	var handler = () => {
		// @ts-ignore
		set(element[property]);
	};

	element.addEventListener(event_name, handler);

	if (get) {
		universal_render_effect(() => {
			// @ts-ignore
			element[property] = get();
		});
	} else {
		handler();
	}

	// @ts-ignore
	if (element === document.body || element === window || element === document) {
		universal_teardown(() => {
			element.removeEventListener(event_name, handler);
		});
	}
}

/**
 * @param {HTMLElement} element
 * @param {(value: unknown) => void} set
 * @returns {void}
 */
function bind_focused(element, set) {
	universal_listen(element, ['focus', 'blur'], () => {
		set(element === document.activeElement);
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/bindings/window.js
/* unused harmony import specifier */ var window_render_effect;
/* unused harmony import specifier */ var window_effect;
/* unused harmony import specifier */ var window_teardown;
/* unused harmony import specifier */ var window_without_reactive_context;
/* unused harmony import specifier */ var window_listen;



/**
 * @param {'x' | 'y'} type
 * @param {() => number} get
 * @param {(value: number) => void} set
 * @returns {void}
 */
function bind_window_scroll(type, get, set = get) {
	var is_scrolling_x = type === 'x';

	var target_handler = () =>
		window_without_reactive_context(() => {
			scrolling = true;
			clearTimeout(timeout);
			timeout = setTimeout(clear, 100); // TODO use scrollend event if supported (or when supported everywhere?)

			set(window[is_scrolling_x ? 'scrollX' : 'scrollY']);
		});

	addEventListener('scroll', target_handler, {
		passive: true
	});

	var scrolling = false;

	/** @type {ReturnType<typeof setTimeout>} */
	var timeout;
	var clear = () => {
		scrolling = false;
	};
	var first = true;

	window_render_effect(() => {
		var latest_value = get();
		// Don't scroll to the initial value for accessibility reasons
		if (first) {
			first = false;
		} else if (!scrolling && latest_value != null) {
			scrolling = true;
			clearTimeout(timeout);
			if (is_scrolling_x) {
				scrollTo(latest_value, window.scrollY);
			} else {
				scrollTo(window.scrollX, latest_value);
			}
			timeout = setTimeout(clear, 100);
		}
	});

	// Browsers don't fire the scroll event for the initial scroll position when scroll style isn't set to smooth
	window_effect(target_handler);

	window_teardown(() => {
		removeEventListener('scroll', target_handler);
	});
}

/**
 * @param {'innerWidth' | 'innerHeight' | 'outerWidth' | 'outerHeight'} type
 * @param {(size: number) => void} set
 */
function bind_window_size(type, set) {
	window_listen(window, ['resize'], () => window_without_reactive_context(() => set(window[type])));
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/legacy/event-modifiers.js
/* unused harmony import specifier */ var event_modifiers_noop;
/* unused harmony import specifier */ var event_modifiers_user_pre_effect;
/* unused harmony import specifier */ var event_modifiers_on;




/**
 * Substitute for the `trusted` event modifier
 * @deprecated
 * @param {(event: Event, ...args: Array<unknown>) => void} fn
 * @returns {(event: Event, ...args: unknown[]) => void}
 */
function trusted(fn) {
	return function (...args) {
		var event = /** @type {Event} */ (args[0]);
		if (event.isTrusted) {
			// @ts-ignore
			fn?.apply(this, args);
		}
	};
}

/**
 * Substitute for the `self` event modifier
 * @deprecated
 * @param {(event: Event, ...args: Array<unknown>) => void} fn
 * @returns {(event: Event, ...args: unknown[]) => void}
 */
function event_modifiers_self(fn) {
	return function (...args) {
		var event = /** @type {Event} */ (args[0]);
		// @ts-ignore
		if (event.target === this) {
			// @ts-ignore
			fn?.apply(this, args);
		}
	};
}

/**
 * Substitute for the `stopPropagation` event modifier
 * @deprecated
 * @param {(event: Event, ...args: Array<unknown>) => void} fn
 * @returns {(event: Event, ...args: unknown[]) => void}
 */
function stopPropagation(fn) {
	return function (...args) {
		var event = /** @type {Event} */ (args[0]);
		event.stopPropagation();
		// @ts-ignore
		return fn?.apply(this, args);
	};
}

/**
 * Substitute for the `once` event modifier
 * @deprecated
 * @param {(event: Event, ...args: Array<unknown>) => void} fn
 * @returns {(event: Event, ...args: unknown[]) => void}
 */
function once(fn) {
	var ran = false;

	return function (...args) {
		if (ran) return;
		ran = true;

		// @ts-ignore
		return fn?.apply(this, args);
	};
}

/**
 * Substitute for the `stopImmediatePropagation` event modifier
 * @deprecated
 * @param {(event: Event, ...args: Array<unknown>) => void} fn
 * @returns {(event: Event, ...args: unknown[]) => void}
 */
function stopImmediatePropagation(fn) {
	return function (...args) {
		var event = /** @type {Event} */ (args[0]);
		event.stopImmediatePropagation();
		// @ts-ignore
		return fn?.apply(this, args);
	};
}

/**
 * Substitute for the `preventDefault` event modifier
 * @deprecated
 * @param {(event: Event, ...args: Array<unknown>) => void} fn
 * @returns {(event: Event, ...args: unknown[]) => void}
 */
function preventDefault(fn) {
	return function (...args) {
		var event = /** @type {Event} */ (args[0]);
		event.preventDefault();
		// @ts-ignore
		return fn?.apply(this, args);
	};
}

/**
 * Substitute for the `passive` event modifier, implemented as an action
 * @deprecated
 * @param {HTMLElement} node
 * @param {[event: string, handler: () => EventListener]} options
 */
function passive(node, [event, handler]) {
	event_modifiers_user_pre_effect(() => {
		return event_modifiers_on(node, event, handler() ?? event_modifiers_noop, {
			passive: true
		});
	});
}

/**
 * Substitute for the `nonpassive` event modifier, implemented as an action
 * @deprecated
 * @param {HTMLElement} node
 * @param {[event: string, handler: () => EventListener]} options
 */
function nonpassive(node, [event, handler]) {
	event_modifiers_user_pre_effect(() => {
		return event_modifiers_on(node, event, handler() ?? event_modifiers_noop, {
			passive: false
		});
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/legacy/lifecycle.js
/** @import { ComponentContextLegacy } from '#client' */






/**
 * Legacy-mode only: Call `onMount` callbacks and set up `beforeUpdate`/`afterUpdate` effects
 * @param {boolean} [immutable]
 */
function init(immutable = false) {
	const context = /** @type {ComponentContextLegacy} */ (component_context);

	const callbacks = context.l.u;
	if (!callbacks) return;

	let props = () => deep_read_state(context.s);

	if (immutable) {
		let version = 0;
		let prev = /** @type {Record<string, any>} */ ({});

		// In legacy immutable mode, before/afterUpdate only fire if the object identity of a prop changes
		const d = derived(() => {
			let changed = false;
			const props = context.s;
			for (const key in props) {
				if (props[key] !== prev[key]) {
					prev[key] = props[key];
					changed = true;
				}
			}
			if (changed) version++;
			return version;
		});

		props = () => runtime_get(d);
	}

	// beforeUpdate
	if (callbacks.b.length) {
		user_pre_effect(() => {
			observe_all(context, props);
			run_all(callbacks.b);
		});
	}

	// onMount (must run before afterUpdate)
	user_effect(() => {
		const fns = runtime_untrack(() => callbacks.m.map(run));
		return () => {
			for (const fn of fns) {
				if (typeof fn === 'function') {
					fn();
				}
			}
		};
	});

	// afterUpdate
	if (callbacks.a.length) {
		user_effect(() => {
			observe_all(context, props);
			run_all(callbacks.a);
		});
	}
}

/**
 * Invoke the getter of all signals associated with a component
 * so they can be registered to the effect this function is called in.
 * @param {ComponentContextLegacy} context
 * @param {(() => void)} props
 */
function observe_all(context, props) {
	if (context.l.s) {
		for (const signal of context.l.s) runtime_get(signal);
	}

	props();
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/legacy/misc.js
/* unused harmony import specifier */ var misc_source;
/* unused harmony import specifier */ var misc_set;
/* unused harmony import specifier */ var misc_get;
/* unused harmony import specifier */ var misc_is_array;




/**
 * Under some circumstances, imports may be reactive in legacy mode. In that case,
 * they should be using `reactive_import` as part of the transformation
 * @param {() => any} fn
 */
function reactive_import(fn) {
	var s = misc_source(0);

	return function () {
		if (arguments.length === 1) {
			misc_set(s, misc_get(s) + 1);
			return arguments[0];
		} else {
			misc_get(s);
			return fn();
		}
	};
}

/**
 * @this {any}
 * @param {Record<string, unknown>} $$props
 * @param {Event} event
 * @returns {void}
 */
function bubble_event($$props, event) {
	var events = /** @type {Record<string, Function[] | Function>} */ ($$props.$$events)?.[
		event.type
	];

	var callbacks = misc_is_array(events) ? events.slice() : events == null ? [] : [events];

	for (var fn of callbacks) {
		// Preserve "this" context
		fn.call(this, event);
	}
}

/**
 * Used to simulate `$on` on a component instance when `compatibility.componentApi === 4`
 * @param {Record<string, any>} $$props
 * @param {string} event_name
 * @param {Function} event_callback
 */
function add_legacy_event_listener($$props, event_name, event_callback) {
	$$props.$$events ||= {};
	$$props.$$events[event_name] ||= [];
	$$props.$$events[event_name].push(event_callback);
}

/**
 * Used to simulate `$set` on a component instance when `compatibility.componentApi === 4`.
 * Needs component accessors so that it can call the setter of the prop. Therefore doesn't
 * work for updating props in `$$props` or `$$restProps`.
 * @this {Record<string, any>}
 * @param {Record<string, any>} $$new_props
 */
function update_legacy_props($$new_props) {
	for (var key in $$new_props) {
		if (key in this) {
			this[key] = $$new_props[key];
		}
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/store/utils.js
/* unused harmony import specifier */ var utils_untrack;
/* unused harmony import specifier */ var utils_noop;
/** @import { Readable } from './public' */



/**
 * @template T
 * @param {Readable<T> | null | undefined} store
 * @param {(value: T) => void} run
 * @param {(value: T) => void} [invalidate]
 * @returns {() => void}
 */
function subscribe_to_store(store, run, invalidate) {
	if (store == null) {
		// @ts-expect-error
		run(undefined);

		// @ts-expect-error
		if (invalidate) invalidate(undefined);

		return utils_noop;
	}

	// Svelte store takes a private second argument
	// StartStopNotifier could mutate state, and we want to silence the corresponding validation error
	const unsub = utils_untrack(() =>
		store.subscribe(
			run,
			// @ts-expect-error
			invalidate
		)
	);

	// Also support RxJS
	// @ts-expect-error TODO fix this in the types?
	return unsub.unsubscribe ? () => unsub.unsubscribe() : unsub;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/store/shared/index.js
/* unused harmony import specifier */ var shared_noop;
/* unused harmony import specifier */ var shared_run_all;
/* unused harmony import specifier */ var shared_safe_not_equal;
/* unused harmony import specifier */ var shared_subscribe_to_store;
/** @import { Readable, StartStopNotifier, Subscriber, Unsubscriber, Updater, Writable } from '../public.js' */
/** @import { Stores, StoresValues, SubscribeInvalidateTuple } from '../private.js' */




/**
 * @type {Array<SubscribeInvalidateTuple<any> | any>}
 */
const subscriber_queue = (/* unused pure expression or super */ null && ([]));

/**
 * Creates a `Readable` store that allows reading by subscription.
 *
 * @template T
 * @param {T} [value] initial value
 * @param {StartStopNotifier<T>} [start]
 * @returns {Readable<T>}
 */
function readable(value, start) {
	return {
		subscribe: writable(value, start).subscribe
	};
}

/**
 * Create a `Writable` store that allows both updating and reading by subscription.
 *
 * @template T
 * @param {T} [value] initial value
 * @param {StartStopNotifier<T>} [start]
 * @returns {Writable<T>}
 */
function writable(value, start = shared_noop) {
	/** @type {Unsubscriber | null} */
	let stop = null;

	/** @type {Set<SubscribeInvalidateTuple<T>>} */
	const subscribers = new Set();

	/**
	 * @param {T} new_value
	 * @returns {void}
	 */
	function set(new_value) {
		if (shared_safe_not_equal(value, new_value)) {
			value = new_value;
			if (stop) {
				// store is ready
				const run_queue = !subscriber_queue.length;
				for (const subscriber of subscribers) {
					subscriber[1]();
					subscriber_queue.push(subscriber, value);
				}
				if (run_queue) {
					for (let i = 0; i < subscriber_queue.length; i += 2) {
						subscriber_queue[i][0](subscriber_queue[i + 1]);
					}
					subscriber_queue.length = 0;
				}
			}
		}
	}

	/**
	 * @param {Updater<T>} fn
	 * @returns {void}
	 */
	function update(fn) {
		set(fn(/** @type {T} */ (value)));
	}

	/**
	 * @param {Subscriber<T>} run
	 * @param {() => void} [invalidate]
	 * @returns {Unsubscriber}
	 */
	function subscribe(run, invalidate = shared_noop) {
		/** @type {SubscribeInvalidateTuple<T>} */
		const subscriber = [run, invalidate];
		subscribers.add(subscriber);
		if (subscribers.size === 1) {
			stop = start(set, update) || shared_noop;
		}
		run(/** @type {T} */ (value));
		return () => {
			subscribers.delete(subscriber);
			if (subscribers.size === 0 && stop) {
				stop();
				stop = null;
			}
		};
	}
	return { set, update, subscribe };
}

/**
 * Derived value store by synchronizing one or more readable stores and
 * applying an aggregation function over its input values.
 *
 * @template {Stores} S
 * @template T
 * @overload
 * @param {S} stores
 * @param {(values: StoresValues<S>, set: (value: T) => void, update: (fn: Updater<T>) => void) => Unsubscriber | void} fn
 * @param {T} [initial_value]
 * @returns {Readable<T>}
 */
/**
 * Derived value store by synchronizing one or more readable stores and
 * applying an aggregation function over its input values.
 *
 * @template {Stores} S
 * @template T
 * @overload
 * @param {S} stores
 * @param {(values: StoresValues<S>) => T} fn
 * @param {T} [initial_value]
 * @returns {Readable<T>}
 */
/**
 * @template {Stores} S
 * @template T
 * @param {S} stores
 * @param {Function} fn
 * @param {T} [initial_value]
 * @returns {Readable<T>}
 */
function shared_derived(stores, fn, initial_value) {
	const single = !Array.isArray(stores);
	/** @type {Array<Readable<any>>} */
	const stores_array = single ? [stores] : stores;
	if (!stores_array.every(Boolean)) {
		throw new Error('derived() expects stores as input, got a falsy value');
	}
	const auto = fn.length < 2;
	return readable(initial_value, (set, update) => {
		let started = false;
		/** @type {T[]} */
		const values = [];
		let pending = 0;
		let cleanup = shared_noop;
		const sync = () => {
			if (pending) {
				return;
			}
			cleanup();
			const result = fn(single ? values[0] : values, set, update);
			if (auto) {
				set(result);
			} else {
				cleanup = typeof result === 'function' ? result : shared_noop;
			}
		};
		const unsubscribers = stores_array.map((store, i) =>
			shared_subscribe_to_store(
				store,
				(value) => {
					values[i] = value;
					pending &= ~(1 << i);
					if (started) {
						sync();
					}
				},
				() => {
					pending |= 1 << i;
				}
			)
		);
		started = true;
		sync();
		return function stop() {
			shared_run_all(unsubscribers);
			cleanup();
			// We need to set this to false because callbacks can still happen despite having unsubscribed:
			// Callbacks might already be placed in the queue which doesn't know it should no longer
			// invoke this derived store.
			started = false;
		};
	});
}

/**
 * Takes a store and returns a new one derived from the old one that is readable.
 *
 * @template T
 * @param {Readable<T>} store  - store to make readonly
 * @returns {Readable<T>}
 */
function readonly(store) {
	return {
		// @ts-expect-error TODO i suspect the bind is unnecessary
		subscribe: store.subscribe.bind(store)
	};
}

/**
 * Get the current value from a store by subscribing and immediately unsubscribing.
 *
 * @template T
 * @param {Readable<T>} store
 * @returns {T}
 */
function shared_get(store) {
	let value;
	shared_subscribe_to_store(store, (_) => (value = _))();
	// @ts-expect-error
	return value;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/store.js
/* unused harmony import specifier */ var store_subscribe_to_store;
/* unused harmony import specifier */ var get_store;
/* unused harmony import specifier */ var store_noop;
/* unused harmony import specifier */ var store_define_property;
/* unused harmony import specifier */ var store_get;
/* unused harmony import specifier */ var store_teardown;
/* unused harmony import specifier */ var store_mutable_source;
/* unused harmony import specifier */ var store_set;
/** @import { StoreReferencesContainer } from '#client' */
/** @import { Store } from '#shared' */








/**
 * We set this to `true` when updating a store so that we correctly
 * schedule effects if the update takes place inside a `$:` effect
 */
let legacy_is_updating_store = false;

/**
 * Whether or not the prop currently being read is a store binding, as in
 * `<Child bind:x={$y} />`. If it is, we treat the prop as mutable even in
 * runes mode, and skip `binding_property_non_reactive` validation
 */
let is_store_binding = false;

let IS_UNMOUNTED = Symbol('unmounted');

/**
 * Gets the current value of a store. If the store isn't subscribed to yet, it will create a proxy
 * signal that will be updated when the store is. The store references container is needed to
 * track reassignments to stores and to track the correct component context.
 * @template V
 * @param {Store<V> | null | undefined} store
 * @param {string} store_name
 * @param {StoreReferencesContainer} stores
 * @returns {V}
 */
function store_store_get(store, store_name, stores) {
	const entry = (stores[store_name] ??= {
		store: null,
		source: store_mutable_source(undefined),
		unsubscribe: store_noop
	});

	if ((/* inlined export ["default"] */false)) {
		entry.source.label = store_name;
	}

	// if the component that setup this is already unmounted we don't want to register a subscription
	if (entry.store !== store && !(IS_UNMOUNTED in stores)) {
		entry.unsubscribe();
		entry.store = store ?? null;

		if (store == null) {
			entry.source.v = undefined; // see synchronous callback comment below
			entry.unsubscribe = store_noop;
		} else {
			var is_synchronous_callback = true;

			entry.unsubscribe = store_subscribe_to_store(store, (v) => {
				if (is_synchronous_callback) {
					// If the first updates to the store value (possibly multiple of them) are synchronously
					// inside a derived, we will hit the `state_unsafe_mutation` error if we `set` the value
					entry.source.v = v;
				} else {
					store_set(entry.source, v);
				}
			});

			is_synchronous_callback = false;
		}
	}

	// if the component that setup this stores is already unmounted the source will be out of sync
	// so we just use the `get` for the stores, less performant but it avoids to create a memory leak
	// and it will keep the value consistent
	if (store && IS_UNMOUNTED in stores) {
		return get_store(store);
	}

	return store_get(entry.source);
}

/**
 * Unsubscribe from a store if it's not the same as the one in the store references container.
 * We need this in addition to `store_get` because someone could unsubscribe from a store but
 * then never subscribe to the new one (if any), causing the subscription to stay open wrongfully.
 * @param {Store<any> | null | undefined} store
 * @param {string} store_name
 * @param {StoreReferencesContainer} stores
 */
function store_unsub(store, store_name, stores) {
	/** @type {StoreReferencesContainer[''] | undefined} */
	let entry = stores[store_name];

	if (entry && entry.store !== store) {
		// Don't reset store yet, so that store_get above can resubscribe to new store if necessary
		entry.unsubscribe();
		entry.unsubscribe = store_noop;
	}

	return store;
}

/**
 * Sets the new value of a store and returns that value.
 * @template V
 * @param {Store<V>} store
 * @param {V} value
 * @returns {V}
 */
function store_store_set(store, value) {
	update_with_flag(store, value);
	return value;
}

/**
 * @param {StoreReferencesContainer} stores
 * @param {string} store_name
 */
function invalidate_store(stores, store_name) {
	var entry = stores[store_name];
	if (entry.store !== null) {
		store_store_set(entry.store, entry.source.v);
	}
}

/**
 * Unsubscribes from all auto-subscribed stores on destroy
 * @returns {[StoreReferencesContainer, ()=>void]}
 */
function setup_stores() {
	/** @type {StoreReferencesContainer} */
	const stores = {};

	function cleanup() {
		store_teardown(() => {
			for (var store_name in stores) {
				const ref = stores[store_name];
				ref.unsubscribe();
			}
			store_define_property(stores, IS_UNMOUNTED, {
				enumerable: false,
				value: true
			});
		});
	}

	return [stores, cleanup];
}

/**
 * @param {Store<V>} store
 * @param {V} value
 * @template V
 */
function update_with_flag(store, value) {
	legacy_is_updating_store = true;

	try {
		store.set(value);
	} finally {
		legacy_is_updating_store = false;
	}
}

/**
 * Updates a store with a new value.
 * @param {Store<V>} store  the store to update
 * @param {any} expression  the expression that mutates the store
 * @param {V} new_value  the new store value
 * @template V
 */
function store_mutate(store, expression, new_value) {
	update_with_flag(store, new_value);
	return expression;
}

/**
 * @param {Store<number>} store
 * @param {number} store_value
 * @param {1 | -1} [d]
 * @returns {number}
 */
function update_store(store, store_value, d = 1) {
	update_with_flag(store, store_value + d);
	return store_value;
}

/**
 * @param {Store<number>} store
 * @param {number} store_value
 * @param {1 | -1} [d]
 * @returns {number}
 */
function update_pre_store(store, store_value, d = 1) {
	const value = store_value + d;
	update_with_flag(store, value);
	return value;
}

/**
 * Called inside prop getters to communicate that the prop is a store binding
 */
function mark_store_binding() {
	is_store_binding = true;
}

/**
 * Returns a tuple that indicates whether `fn()` reads a prop that is a store binding.
 * Used to prevent `binding_property_non_reactive` validation false positives and
 * ensure that these props are treated as mutable even in runes mode
 * @template T
 * @param {() => T} fn
 * @returns {[T, boolean]}
 */
function capture_store_binding(fn) {
	var previous_is_store_binding = is_store_binding;

	try {
		is_store_binding = false;
		return [fn(), is_store_binding];
	} finally {
		is_store_binding = previous_is_store_binding;
	}
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/reactivity/props.js
/* unused harmony import specifier */ var props_is_function;
/* unused harmony import specifier */ var reactivity_props_get_descriptor;
/* unused harmony import specifier */ var props_e;
/* unused harmony import specifier */ var props_STATE_SYMBOL;
/* unused harmony import specifier */ var props_LEGACY_PROPS;
/** @import { Derived, Effect, Source } from './types.js' */












/**
 * @param {((value?: number) => number)} fn
 * @param {1 | -1} [d]
 * @returns {number}
 */
function update_prop(fn, d = 1) {
	const value = fn();
	fn(value + d);
	return value;
}

/**
 * @param {((value?: number) => number)} fn
 * @param {1 | -1} [d]
 * @returns {number}
 */
function update_pre_prop(fn, d = 1) {
	const value = fn() + d;
	fn(value);
	return value;
}

/**
 * The proxy handler for rest props (i.e. `const { x, ...rest } = $props()`).
 * Is passed the full `$$props` object and excludes the named props.
 * @type {ProxyHandler<{ props: Record<string | symbol, unknown>, exclude: Set<string | symbol>, name?: string }>}}
 */
const rest_props_handler = (/* unused pure expression or super */ null && ({
	get(target, key) {
		if (target.exclude.has(key)) return;
		return target.props[key];
	},
	set(target, key) {
		if ((/* inlined export ["default"] */false)) {
			// TODO should this happen in prod too?
			props_e.props_rest_readonly(`${target.name}.${String(key)}`);
		}

		return false;
	},
	getOwnPropertyDescriptor(target, key) {
		if (target.exclude.has(key)) return;
		if (key in target.props) {
			return {
				enumerable: true,
				configurable: true,
				value: target.props[key]
			};
		}
	},
	has(target, key) {
		if (target.exclude.has(key)) return false;
		return key in target.props;
	},
	ownKeys(target) {
		return Reflect.ownKeys(target.props).filter((key) => !target.exclude.has(key));
	}
}));

/**
 * @param {Record<string, unknown>} props
 * @param {Set<string>} exclude
 * @param {string} [name]
 * @returns {Record<string, unknown>}
 */
/*#__NO_SIDE_EFFECTS__*/
function rest_props(props, exclude, name) {
	return new Proxy((/* inlined export ["default"] */false) ? { props, exclude, name } : { props, exclude }, rest_props_handler);
}

/**
 * The proxy handler for legacy $$restProps and $$props
 * @type {ProxyHandler<{ props: Record<string | symbol, unknown>, exclude: Array<string | symbol>, special: Record<string | symbol, (v?: unknown) => unknown>, version: Source<number>, parent_effect: Effect }>}}
 */
const legacy_rest_props_handler = {
	get(target, key) {
		if (target.exclude.includes(key)) return;
		runtime_get(target.version);
		return key in target.special ? target.special[key]() : target.props[key];
	},
	set(target, key, value) {
		if (!(key in target.special)) {
			var previous_effect = runtime_active_effect;

			try {
				set_active_effect(target.parent_effect);

				// Handle props that can temporarily get out of sync with the parent
				/** @type {Record<string, (v?: unknown) => unknown>} */
				target.special[key] = prop(
					{
						get [key]() {
							return target.props[key];
						}
					},
					/** @type {string} */ (key),
					(/* inlined export .PROPS_IS_UPDATED */4)
				);
			} finally {
				set_active_effect(previous_effect);
			}
		}

		target.special[key](value);
		sources_update(target.version); // $$props is coarse-grained: when $$props.x is updated, usages of $$props.y etc are also rerun
		return true;
	},
	getOwnPropertyDescriptor(target, key) {
		if (target.exclude.includes(key)) return;
		if (key in target.props) {
			return {
				enumerable: true,
				configurable: true,
				value: target.props[key]
			};
		}
	},
	deleteProperty(target, key) {
		// Svelte 4 allowed for deletions on $$restProps
		if (target.exclude.includes(key)) return true;
		target.exclude.push(key);
		sources_update(target.version);
		return true;
	},
	has(target, key) {
		if (target.exclude.includes(key)) return false;
		return key in target.props;
	},
	ownKeys(target) {
		return Reflect.ownKeys(target.props).filter((key) => !target.exclude.includes(key));
	}
};

/**
 * @param {Record<string, unknown>} props
 * @param {string[]} exclude
 * @returns {Record<string, unknown>}
 */
function legacy_rest_props(props, exclude) {
	return new Proxy(
		{
			props,
			exclude,
			special: {},
			version: sources_source(0),
			// TODO this is only necessary because we need to track component
			// destruction inside `prop`, because of `bind:this`, but it
			// seems likely that we can simplify `bind:this` instead
			parent_effect: /** @type {Effect} */ (runtime_active_effect)
		},
		legacy_rest_props_handler
	);
}

/**
 * The proxy handler for spread props. Handles the incoming array of props
 * that looks like `() => { dynamic: props }, { static: prop }, ..` and wraps
 * them so that the whole thing is passed to the component as the `$$props` argument.
 * @type {ProxyHandler<{ props: Array<Record<string | symbol, unknown> | (() => Record<string | symbol, unknown>)> }>}}
 */
const spread_props_handler = (/* unused pure expression or super */ null && ({
	get(target, key) {
		let i = target.props.length;
		while (i--) {
			let p = target.props[i];
			if (props_is_function(p)) p = p();
			if (typeof p === 'object' && p !== null && key in p) return p[key];
		}
	},
	set(target, key, value) {
		let i = target.props.length;
		while (i--) {
			let p = target.props[i];
			if (props_is_function(p)) p = p();
			const desc = reactivity_props_get_descriptor(p, key);
			if (desc && desc.set) {
				desc.set(value);
				return true;
			}
		}
		return false;
	},
	getOwnPropertyDescriptor(target, key) {
		let i = target.props.length;
		while (i--) {
			let p = target.props[i];
			if (props_is_function(p)) p = p();
			if (typeof p === 'object' && p !== null && key in p) {
				const descriptor = reactivity_props_get_descriptor(p, key);
				if (descriptor && !descriptor.configurable) {
					// Prevent a "Non-configurability Report Error": The target is an array, it does
					// not actually contain this property. If it is now described as non-configurable,
					// the proxy throws a validation error. Setting it to true avoids that.
					descriptor.configurable = true;
				}
				return descriptor;
			}
		}
	},
	has(target, key) {
		// To prevent a false positive `is_entry_props` in the `prop` function
		if (key === props_STATE_SYMBOL || key === props_LEGACY_PROPS) return false;

		for (let p of target.props) {
			if (props_is_function(p)) p = p();
			if (p != null && key in p) return true;
		}

		return false;
	},
	ownKeys(target) {
		/** @type {Array<string | symbol>} */
		const keys = [];

		for (let p of target.props) {
			if (props_is_function(p)) p = p();
			if (!p) continue;

			for (const key in p) {
				if (!keys.includes(key)) keys.push(key);
			}

			for (const key of Object.getOwnPropertySymbols(p)) {
				if (!keys.includes(key)) keys.push(key);
			}
		}

		return keys;
	}
}));

/**
 * @param {Array<Record<string, unknown> | (() => Record<string, unknown>)>} props
 * @returns {any}
 */
function spread_props(...props) {
	return new Proxy({ props }, spread_props_handler);
}

/**
 * This function is responsible for synchronizing a possibly bound prop with the inner component state.
 * It is used whenever the compiler sees that the component writes to the prop, or when it has a default prop_value.
 * @template V
 * @param {Record<string, unknown>} props
 * @param {string} key
 * @param {number} flags
 * @param {V | (() => V)} [fallback]
 * @returns {(() => V | ((arg: V) => V) | ((arg: V, mutation: boolean) => V))}
 */
function prop(props, key, flags, fallback) {
	var runes = !legacy_mode_flag || (flags & (/* inlined export .PROPS_IS_RUNES */2)) !== 0;
	var bindable = (flags & (/* inlined export .PROPS_IS_BINDABLE */8)) !== 0;
	var lazy = (flags & (/* inlined export .PROPS_IS_LAZY_INITIAL */16)) !== 0;

	var fallback_value = /** @type {V} */ (fallback);
	var fallback_dirty = true;
	var fallback_signal = /** @type {Derived<V> | undefined} */ (undefined);

	var get_fallback = () => {
		if (lazy && runes) {
			fallback_signal ??= derived(/** @type {() => V} */ (fallback));
			return runtime_get(fallback_signal);
		}

		if (fallback_dirty) {
			fallback_dirty = false;

			fallback_value = lazy
				? runtime_untrack(/** @type {() => V} */ (fallback))
				: /** @type {V} */ (fallback);
		}

		return fallback_value;
	};

	/** @type {((v: V) => void) | undefined} */
	let setter;

	if (bindable) {
		// Can be the case when someone does `mount(Component, props)` with `let props = $state({...})`
		// or `createClassComponent(Component, props)`
		var is_entry_props = STATE_SYMBOL in props || LEGACY_PROPS in props;

		setter =
			get_descriptor(props, key)?.set ??
			(is_entry_props && key in props ? (v) => (props[key] = v) : undefined);
	}

	/** @type {V} */
	var initial_value;
	var is_store_sub = false;

	if (bindable) {
		[initial_value, is_store_sub] = capture_store_binding(() => /** @type {V} */ (props[key]));
	} else {
		initial_value = /** @type {V} */ (props[key]);
	}

	if (initial_value === undefined && fallback !== undefined) {
		initial_value = get_fallback();

		if (setter) {
			if (runes) props_invalid_value(key);
			setter(initial_value);
		}
	}

	/** @type {() => V} */
	var getter;

	if (runes) {
		getter = () => {
			var value = /** @type {V} */ (props[key]);
			if (value === undefined) return get_fallback();
			fallback_dirty = true;
			return value;
		};
	} else {
		getter = () => {
			var value = /** @type {V} */ (props[key]);

			if (value !== undefined) {
				// in legacy mode, we don't revert to the fallback value
				// if the prop goes from defined to undefined. The easiest
				// way to model this is to make the fallback undefined
				// as soon as the prop has a value
				fallback_value = /** @type {V} */ (undefined);
			}

			return value === undefined ? fallback_value : value;
		};
	}

	// prop is never written to — we only need a getter
	if (runes && (flags & (/* inlined export .PROPS_IS_UPDATED */4)) === 0) {
		return getter;
	}

	// prop is written to, but the parent component had `bind:foo` which
	// means we can just call `$$props.foo = value` directly
	if (setter) {
		var legacy_parent = props.$$legacy;
		return /** @type {() => V} */ (
			function (/** @type {V} */ value, /** @type {boolean} */ mutation) {
				if (arguments.length > 0) {
					// We don't want to notify if the value was mutated and the parent is in runes mode.
					// In that case the state proxy (if it exists) should take care of the notification.
					// If the parent is not in runes mode, we need to notify on mutation, too, that the prop
					// has changed because the parent will not be able to detect the change otherwise.
					if (!runes || !mutation || legacy_parent || is_store_sub) {
						/** @type {Function} */ (setter)(mutation ? getter() : value);
					}

					return value;
				}

				return getter();
			}
		);
	}

	// Either prop is written to, but there's no binding, which means we
	// create a derived that we can write to locally.
	// Or we are in legacy mode where we always create a derived to replicate that
	// Svelte 4 did not trigger updates when a primitive value was updated to the same value.
	var overridden = false;

	var d = ((flags & (/* inlined export .PROPS_IS_IMMUTABLE */1)) !== 0 ? derived : derived_safe_equal)(() => {
		overridden = false;
		return getter();
	});

	if ((/* inlined export ["default"] */false)) {
		d.label = key;
	}

	// Capture the initial value if it's bindable
	if (bindable) runtime_get(d);

	var parent_effect = /** @type {Effect} */ (runtime_active_effect);

	return /** @type {() => V} */ (
		function (/** @type {any} */ value, /** @type {boolean} */ mutation) {
			if (arguments.length > 0) {
				const new_value = mutation ? runtime_get(d) : runes && bindable ? proxy(value) : value;

				set(d, new_value);
				overridden = true;

				if (fallback_value !== undefined) {
					fallback_value = new_value;
				}

				return value;
			}

			// special case — avoid recalculating the derived if we're in a
			// teardown function and the prop was overridden locally, or the
			// component was already destroyed (people could access props in a timeout)
			if ((is_destroying_effect && overridden) || (parent_effect.f & (/* inlined export .DESTROYED */16384)) !== 0) {
				return d.v;
			}

			return runtime_get(d);
		}
	);
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/validate.js
/* unused harmony import specifier */ var validate_dev_current_component_function;
/* unused harmony import specifier */ var validate_FILENAME;
/* unused harmony import specifier */ var validate_render_effect;
/* unused harmony import specifier */ var client_validate_w;
/* unused harmony import specifier */ var validate_capture_store_binding;
/* unused harmony import specifier */ var validate_run_after_blockers;
/** @import { Blocker } from './reactivity/async.js' */







/**
 * @param {string} binding
 * @param {Blocker[]} blockers
 * @param {() => Record<string, any>} get_object
 * @param {() => string} get_property
 * @param {number} line
 * @param {number} column
 */
function validate_binding(binding, blockers, get_object, get_property, line, column) {
	validate_run_after_blockers(blockers, () => {
		var warned = false;

		var filename = validate_dev_current_component_function?.[validate_FILENAME];

		validate_render_effect(() => {
			if (warned) return;

			var [object, is_store_sub] = validate_capture_store_binding(get_object);

			if (is_store_sub) return;

			var property = get_property();

			var ran = false;

			// by making the (possibly false, but it would be an extreme edge case) assumption
			// that a getter has a corresponding setter, we can determine if a property is
			// reactive by seeing if this effect has dependencies
			var effect = validate_render_effect(() => {
				if (ran) return;

				// eslint-disable-next-line @typescript-eslint/no-unused-expressions
				object[property];
			});

			ran = true;

			if (effect.edges === null) {
				var location = `${filename}:${line}:${column}`;
				client_validate_w.binding_property_non_reactive(binding, location);

				warned = true;
			}
		});
	});
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/legacy/legacy-client.js
/* unused harmony import specifier */ var legacy_client_user_pre_effect;
/* unused harmony import specifier */ var legacy_client_active_effect;
/* unused harmony import specifier */ var legacy_client_is_array;
/* unused harmony import specifier */ var legacy_client_e;
/* unused harmony import specifier */ var legacy_client_w;
/* unused harmony import specifier */ var legacy_client_FILENAME;
/* unused harmony import specifier */ var legacy_client_dev_current_component_function;
/* unused harmony import specifier */ var legacy_client_component_context;
/* unused harmony import specifier */ var legacy_client_set_signal_status;
/** @import { ComponentConstructorOptions, ComponentType, SvelteComponent, Component } from 'svelte' */















/**
 * Takes the same options as a Svelte 4 component and the component function and returns a Svelte 4 compatible component.
 *
 * @deprecated Use this only as a temporary solution to migrate your imperative component code to Svelte 5.
 *
 * @template {Record<string, any>} Props
 * @template {Record<string, any>} Exports
 * @template {Record<string, any>} Events
 * @template {Record<string, any>} Slots
 *
 * @param {ComponentConstructorOptions<Props> & {
 * 	component: ComponentType<SvelteComponent<Props, Events, Slots>> | Component<Props>;
 * }} options
 * @returns {SvelteComponent<Props, Events, Slots> & Exports}
 */
function createClassComponent(options) {
	// @ts-expect-error $$prop_def etc are not actually defined
	return new Svelte4Component(options);
}

/**
 * Takes the component function and returns a Svelte 4 compatible component constructor.
 *
 * @deprecated Use this only as a temporary solution to migrate your imperative component code to Svelte 5.
 *
 * @template {Record<string, any>} Props
 * @template {Record<string, any>} Exports
 * @template {Record<string, any>} Events
 * @template {Record<string, any>} Slots
 *
 * @param {SvelteComponent<Props, Events, Slots> | Component<Props>} component
 * @returns {ComponentType<SvelteComponent<Props, Events, Slots> & Exports>}
 */
function asClassComponent(component) {
	// @ts-expect-error $$prop_def etc are not actually defined
	return class extends Svelte4Component {
		/** @param {any} options */
		constructor(options) {
			super({
				component,
				...options
			});
		}
	};
}

/**
 * Support using the component as both a class and function during the transition period
 * @typedef  {{new (o: ComponentConstructorOptions): SvelteComponent;(...args: Parameters<Component<Record<string, any>>>): ReturnType<Component<Record<string, any>, Record<string, any>>>;}} LegacyComponentType
 */

class Svelte4Component {
	/** @type {any} */
	#events;

	/** @type {Record<string, any>} */
	#instance;

	/**
	 * @param {ComponentConstructorOptions & {
	 *  component: any;
	 * }} options
	 */
	constructor(options) {
		var sources = new Map();

		/**
		 * @param {string | symbol} key
		 * @param {unknown} value
		 */
		var add_source = (key, value) => {
			var s = mutable_source(value, false, false);
			sources.set(key, s);
			return s;
		};

		// Replicate coarse-grained props through a proxy that has a version source for
		// each property, which is incremented on updates to the property itself. Do not
		// use our $state proxy because that one has fine-grained reactivity.
		const props = new Proxy(
			{ ...(options.props || {}), $$events: {} },
			{
				get(target, prop) {
					return runtime_get(sources.get(prop) ?? add_source(prop, Reflect.get(target, prop)));
				},
				has(target, prop) {
					// Necessary to not throw "invalid binding" validation errors on the component side
					if (prop === LEGACY_PROPS) return true;

					runtime_get(sources.get(prop) ?? add_source(prop, Reflect.get(target, prop)));
					return Reflect.has(target, prop);
				},
				set(target, prop, value) {
					set(sources.get(prop) ?? add_source(prop, value), value);
					return Reflect.set(target, prop, value);
				}
			}
		);

		const render_options = {
			target: options.target,
			anchor: options.anchor,
			props,
			context: options.context,
			intro: options.intro ?? false,
			recover: options.recover,
			transformError: options.transformError
		};

		this.#instance = options.hydrate
			? hydrate(options.component, render_options)
			: mount(options.component, render_options);

		// We don't flushSync for custom element wrappers or if the user doesn't want it,
		// or if we're in async mode since `flushSync()` will fail
		if (!async_mode_flag && (!options?.props?.$$host || options.sync === false)) {
			flushSync();
		}

		this.#events = props.$$events;

		for (const key of Object.keys(this.#instance)) {
			if (key === '$set' || key === '$destroy' || key === '$on') continue;
			define_property(this, key, {
				get() {
					return this.#instance[key];
				},
				/** @param {any} value */
				set(value) {
					this.#instance[key] = value;
				},
				enumerable: true
			});
		}

		this.#instance.$set = /** @param {Record<string, any>} next */ (next) => {
			Object.assign(props, next);
		};

		this.#instance.$destroy = () => {
			unmount(this.#instance);
		};
	}

	/** @param {Record<string, any>} props */
	$set(props) {
		this.#instance.$set(props);
	}

	/**
	 * @param {string} event
	 * @param {(...args: any[]) => any} callback
	 * @returns {any}
	 */
	$on(event, callback) {
		this.#events[event] = this.#events[event] || [];

		/** @param {any[]} args */
		const cb = (...args) => callback.call(this, ...args);
		this.#events[event].push(cb);
		return () => {
			this.#events[event] = this.#events[event].filter(/** @param {any} fn */ (fn) => fn !== cb);
		};
	}

	$destroy() {
		this.#instance.$destroy();
	}
}

/**
 * Runs the given function once immediately on the server, and works like `$effect.pre` on the client.
 *
 * @deprecated Use this only as a temporary solution to migrate your component code to Svelte 5.
 * @param {() => void | (() => void)} fn
 * @returns {void}
 */
function legacy_client_run(fn) {
	legacy_client_user_pre_effect(() => {
		fn();
		var effect = /** @type {import('#client').Effect} */ (legacy_client_active_effect);
		// If the effect is immediately made dirty again, mark it as maybe dirty to emulate legacy behaviour
		if ((effect.f & (/* inlined export .DIRTY */2048)) !== 0) {
			let filename = "a file (we can't know which one)";
			if ((/* inlined export ["default"] */false)) {
				// @ts-ignore
				filename = legacy_client_dev_current_component_function?.[legacy_client_FILENAME] ?? filename;
			}
			legacy_client_w.legacy_recursive_reactive_block(filename);
			legacy_client_set_signal_status(effect, (/* inlined export .MAYBE_DIRTY */4096));
		}
	});
}

/**
 * Function to mimic the multiple listeners available in svelte 4
 * @deprecated
 * @param {EventListener[]} handlers
 * @returns {EventListener}
 */
function handlers(...handlers) {
	return function (event) {
		const { stopImmediatePropagation } = event;
		let stopped = false;

		event.stopImmediatePropagation = () => {
			stopped = true;
			stopImmediatePropagation.call(event);
		};

		const errors = [];

		for (const handler of handlers) {
			try {
				// @ts-expect-error `this` is not typed
				handler?.call(this, event);
			} catch (e) {
				errors.push(e);
			}

			if (stopped) {
				break;
			}
		}

		for (let error of errors) {
			queueMicrotask(() => {
				throw error;
			});
		}
	};
}

/**
 * Function to create a `bubble` function that mimic the behavior of `on:click` without handler available in svelte 4.
 * @deprecated Use this only as a temporary solution to migrate your automatically delegated events in Svelte 5.
 */
function createBubbler() {
	const active_component_context = legacy_client_component_context;
	if (active_component_context === null) {
		legacy_client_e.lifecycle_outside_component('createBubbler');
	}

	return (/**@type {string}*/ type) => (/**@type {Event}*/ event) => {
		const events = /** @type {Record<string, Function | Function[]>} */ (
			active_component_context.s.$$events
		)?.[/** @type {any} */ (type)];

		if (events) {
			const callbacks = legacy_client_is_array(events) ? events.slice() : [events];
			for (const fn of callbacks) {
				fn.call(active_component_context.x, event);
			}
			return !event.defaultPrevented;
		}
		return true;
	};
}

;

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dom/elements/custom-element.js
/* unused harmony import specifier */ var custom_element_object_keys;
/* unused harmony import specifier */ var custom_element_define_property;
/* unused harmony import specifier */ var custom_element_get_descriptor;






/**
 * @typedef {Object} CustomElementPropDefinition
 * @property {string} [attribute]
 * @property {boolean} [reflect]
 * @property {'String'|'Boolean'|'Number'|'Array'|'Object'} [type]
 */

/** @type {any} */
let SvelteElement;

if (typeof HTMLElement === 'function') {
	SvelteElement = class extends HTMLElement {
		/** The Svelte component constructor */
		$$ctor;
		/** Slots */
		$$s;
		/** @type {any} The Svelte component instance */
		$$c;
		/** Whether or not the custom element is connected */
		$$cn = false;
		/** @type {Record<string, any>} Component props data */
		$$d = {};
		/** `true` if currently in the process of reflecting component props back to attributes */
		$$r = false;
		/** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
		$$p_d = {};
		/** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
		$$l = {};
		/** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
		$$l_u = new Map();
		/** @type {any} The managed render effect for reflecting attributes */
		$$me;
		/** @type {ShadowRoot | null} The ShadowRoot of the custom element */
		$$shadowRoot = null;

		/**
		 * @param {*} $$componentCtor
		 * @param {*} $$slots
		 * @param {ShadowRootInit | undefined} shadow_root_init
		 */
		constructor($$componentCtor, $$slots, shadow_root_init) {
			super();
			this.$$ctor = $$componentCtor;
			this.$$s = $$slots;

			if (shadow_root_init) {
				// We need to store the reference to shadow root, because `closed` shadow root cannot be
				// accessed with `this.shadowRoot`.
				this.$$shadowRoot = this.attachShadow(shadow_root_init);
			}
		}

		/**
		 * @param {string} type
		 * @param {EventListenerOrEventListenerObject} listener
		 * @param {boolean | AddEventListenerOptions} [options]
		 */
		addEventListener(type, listener, options) {
			// We can't determine upfront if the event is a custom event or not, so we have to
			// listen to both. If someone uses a custom event with the same name as a regular
			// browser event, this fires twice - we can't avoid that.
			this.$$l[type] = this.$$l[type] || [];
			this.$$l[type].push(listener);
			if (this.$$c) {
				const unsub = this.$$c.$on(type, listener);
				this.$$l_u.set(listener, unsub);
			}
			super.addEventListener(type, listener, options);
		}

		/**
		 * @param {string} type
		 * @param {EventListenerOrEventListenerObject} listener
		 * @param {boolean | AddEventListenerOptions} [options]
		 */
		removeEventListener(type, listener, options) {
			super.removeEventListener(type, listener, options);
			if (this.$$c) {
				const unsub = this.$$l_u.get(listener);
				if (unsub) {
					unsub();
					this.$$l_u.delete(listener);
				}
			}
		}

		async connectedCallback() {
			this.$$cn = true;
			if (!this.$$c) {
				// We wait one tick to let possible child slot elements be created/mounted
				await Promise.resolve();
				if (!this.$$cn || this.$$c) {
					return;
				}
				/** @param {string} name */
				function create_slot(name) {
					/**
					 * @param {Element} anchor
					 */
					return (anchor) => {
						const slot = create_element('slot');
						if (name !== 'default') slot.name = name;

						append(anchor, slot);
					};
				}
				/** @type {Record<string, any>} */
				const $$slots = {};
				const existing_slots = get_custom_elements_slots(this);
				for (const name of this.$$s) {
					if (name in existing_slots) {
						if (name === 'default' && !this.$$d.children) {
							this.$$d.children = create_slot(name);
							$$slots.default = true;
						} else {
							$$slots[name] = create_slot(name);
						}
					}
				}
				for (const attribute of this.attributes) {
					// this.$$data takes precedence over this.attributes
					const name = this.$$g_p(attribute.name);
					if (!(name in this.$$d)) {
						this.$$d[name] = get_custom_element_value(name, attribute.value, this.$$p_d, 'toProp');
					}
				}
				// Port over props that were set programmatically before ce was initialized
				for (const key in this.$$p_d) {
					// @ts-expect-error
					if (!(key in this.$$d) && this[key] !== undefined) {
						// @ts-expect-error
						this.$$d[key] = this[key]; // don't transform, these were set through JavaScript
						// @ts-expect-error
						delete this[key]; // remove the property that shadows the getter/setter
					}
				}
				this.$$c = createClassComponent({
					component: this.$$ctor,
					target: this.$$shadowRoot || this,
					props: {
						...this.$$d,
						$$slots,
						$$host: this
					}
				});

				// Reflect component props as attributes
				this.$$me = effect_root(() => {
					render_effect(() => {
						this.$$r = true;
						for (const key of object_keys(this.$$c)) {
							if (!this.$$p_d[key]?.reflect) continue;
							this.$$d[key] = this.$$c[key];
							const attribute_value = get_custom_element_value(
								key,
								this.$$d[key],
								this.$$p_d,
								'toAttribute'
							);
							if (attribute_value == null) {
								this.removeAttribute(this.$$p_d[key].attribute || key);
							} else {
								this.setAttribute(this.$$p_d[key].attribute || key, attribute_value);
							}
						}
						this.$$r = false;
					});
				});

				for (const type in this.$$l) {
					for (const listener of this.$$l[type]) {
						const unsub = this.$$c.$on(type, listener);
						this.$$l_u.set(listener, unsub);
					}
				}
				this.$$l = {};
			}
		}

		// We don't need this when working within Svelte code, but for compatibility of people using this outside of Svelte
		// and setting attributes through setAttribute etc, this is helpful

		/**
		 * @param {string} attr
		 * @param {string} _oldValue
		 * @param {string} newValue
		 */
		attributeChangedCallback(attr, _oldValue, newValue) {
			if (this.$$r) return;
			attr = this.$$g_p(attr);
			this.$$d[attr] = get_custom_element_value(attr, newValue, this.$$p_d, 'toProp');
			this.$$c?.$set({ [attr]: this.$$d[attr] });
		}

		disconnectedCallback() {
			this.$$cn = false;
			// In a microtask, because this could be a move within the DOM
			Promise.resolve().then(() => {
				if (!this.$$cn && this.$$c) {
					this.$$c.$destroy();
					this.$$me();
					this.$$c = undefined;
				}
			});
		}

		/**
		 * @param {string} attribute_name
		 */
		$$g_p(attribute_name) {
			return (
				object_keys(this.$$p_d).find(
					(key) =>
						this.$$p_d[key].attribute === attribute_name ||
						(!this.$$p_d[key].attribute && key.toLowerCase() === attribute_name)
				) || attribute_name
			);
		}
	};
}

/**
 * @param {string} prop
 * @param {any} value
 * @param {Record<string, CustomElementPropDefinition>} props_definition
 * @param {'toAttribute' | 'toProp'} [transform]
 */
function get_custom_element_value(prop, value, props_definition, transform) {
	const type = props_definition[prop]?.type;
	value = type === 'Boolean' && typeof value !== 'boolean' ? value != null : value;
	if (!transform || !props_definition[prop]) {
		return value;
	} else if (transform === 'toAttribute') {
		switch (type) {
			case 'Object':
			case 'Array':
				return value == null ? null : JSON.stringify(value);
			case 'Boolean':
				return value ? '' : null;
			case 'Number':
				return value == null ? null : value;
			default:
				return value;
		}
	} else {
		switch (type) {
			case 'Object':
			case 'Array':
				return value && JSON.parse(value);
			case 'Boolean':
				return value; // conversion already handled above
			case 'Number':
				return value != null ? +value : value;
			default:
				return value;
		}
	}
}

/**
 * @param {HTMLElement} element
 */
function get_custom_elements_slots(element) {
	/** @type {Record<string, true>} */
	const result = {};
	element.childNodes.forEach((node) => {
		result[/** @type {Element} node */ (node).slot || 'default'] = true;
	});
	return result;
}

/**
 * @internal
 *
 * Turn a Svelte component into a custom element.
 * @param {any} Component  A Svelte component function
 * @param {Record<string, CustomElementPropDefinition>} props_definition  The props to observe
 * @param {string[]} slots  The slots to create
 * @param {string[]} exports  Explicitly exported values, other than props
 * @param {ShadowRootInit | undefined} shadow_root_init  Options passed to shadow DOM constructor
 * @param {(ce: new () => HTMLElement) => new () => HTMLElement} [extend]
 */
function create_custom_element(
	Component,
	props_definition,
	slots,
	exports,
	shadow_root_init,
	extend
) {
	let Class = class extends SvelteElement {
		constructor() {
			super(Component, slots, shadow_root_init);
			this.$$p_d = props_definition;
		}
		static get observedAttributes() {
			return custom_element_object_keys(props_definition).map((key) =>
				(props_definition[key].attribute || key).toLowerCase()
			);
		}
	};
	custom_element_object_keys(props_definition).forEach((prop) => {
		custom_element_define_property(Class.prototype, prop, {
			get() {
				return this.$$c && prop in this.$$c ? this.$$c[prop] : this.$$d[prop];
			},
			set(value) {
				value = get_custom_element_value(prop, value, props_definition);
				this.$$d[prop] = value;
				var component = this.$$c;

				if (component) {
					// // If the instance has an accessor, use that instead
					var setter = custom_element_get_descriptor(component, prop)?.get;

					if (setter) {
						component[prop] = value;
					} else {
						component.$set({ [prop]: value });
					}
				}
			}
		});
	});
	exports.forEach((property) => {
		custom_element_define_property(Class.prototype, property, {
			get() {
				return this.$$c?.[property];
			}
		});
	});
	if (extend) {
		// @ts-expect-error - assigning here is fine
		Class = extend(Class);
	}
	Component.element = /** @type {any} */ Class;
	return Class;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/dev/console-log.js
/* unused harmony import specifier */ var console_log_STATE_SYMBOL;
/* unused harmony import specifier */ var console_log_snapshot;
/* unused harmony import specifier */ var console_log_w;
/* unused harmony import specifier */ var console_log_untrack;





/**
 * @param {string} method
 * @param  {...any} objects
 */
function log_if_contains_state(method, ...objects) {
	console_log_untrack(() => {
		try {
			let has_state = false;
			const transformed = [];

			for (const obj of objects) {
				if (obj && typeof obj === 'object' && console_log_STATE_SYMBOL in obj) {
					transformed.push(console_log_snapshot(obj, true));
					has_state = true;
				} else {
					transformed.push(obj);
				}
			}

			if (has_state) {
				console_log_w.console_log_state(method);

				// eslint-disable-next-line no-console
				console.log('%c[snapshot]', 'color: grey', ...transformed);
			}
		} catch {
			// Errors can occur when trying to snapshot objects with getters that throw or non-enumerable properties.
		}
	});

	return objects;
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/index.js










































































;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/client/hydratable.js
/* unused harmony import specifier */ var hydratable_async_mode_flag;
/* unused harmony import specifier */ var hydratable_hydrating;
/* unused harmony import specifier */ var hydratable_w;
/* unused harmony import specifier */ var hydratable_e;






/**
 * @template T
 * @param {string} key
 * @param {() => T} fn
 * @returns {T}
 */
function hydratable(key, fn) {
	if (!hydratable_async_mode_flag) {
		hydratable_e.experimental_async_required('hydratable');
	}

	if (hydratable_hydrating) {
		const store = window.__svelte?.h;

		if (store?.has(key)) {
			return /** @type {T} */ (store.get(key));
		}

		if ((/* inlined export ["default"] */false)) {
			hydratable_e.hydratable_missing_but_required(key);
		} else {
			hydratable_w.hydratable_missing_but_expected(key);
		}
	}

	return fn();
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/index-client.js
/* unused harmony import specifier */ var index_client_active_reaction;
/* unused harmony import specifier */ var index_client_get_abort_signal;
/* unused harmony import specifier */ var index_client_e;
/* unused harmony import specifier */ var index_client_component_context;
/** @import { ComponentContext, ComponentContextLegacy } from '#client' */
/** @import { EventDispatcher } from './index.js' */
/** @import { NotFunction } from './internal/types.js' */








if ((/* inlined export ["default"] */false)) {
	/**
	 * @param {string} rune
	 */
	function throw_rune_error(rune) {
		if (!(rune in globalThis)) {
			// TODO if people start adjusting the "this can contain runes" config through v-p-s more, adjust this message
			/** @type {any} */
			let value; // let's hope no one modifies this global, but belts and braces
			Object.defineProperty(globalThis, rune, {
				configurable: true,
				// eslint-disable-next-line getter-return
				get: () => {
					if (value !== undefined) {
						return value;
					}

					index_client_e.rune_outside_svelte(rune);
				},
				set: (v) => {
					value = v;
				}
			});
		}
	}

	throw_rune_error('$state');
	throw_rune_error('$effect');
	throw_rune_error('$derived');
	throw_rune_error('$inspect');
	throw_rune_error('$props');
	throw_rune_error('$bindable');
}

/**
 * Returns an [`AbortSignal`](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) that aborts when the current [derived](https://svelte.dev/docs/svelte/$derived) or [effect](https://svelte.dev/docs/svelte/$effect) re-runs or is destroyed.
 *
 * Must be called while a derived or effect is running, before anything is awaited.
 *
 * ```svelte
 * <script>
 * 	import { getAbortSignal } from 'svelte';
 *
 * 	let { id } = $props();
 *
 * 	async function getData(id) {
 * 		const response = await fetch(`/items/${id}`, {
 * 			signal: getAbortSignal()
 * 		});
 *
 * 		return await response.json();
 * 	}
 *
 * 	const data = $derived(await getData(id));
 * </script>
 * ```
 */
function getAbortSignal() {
	if (index_client_active_reaction === null) {
		index_client_e.get_abort_signal_outside_reaction();
	}

	return index_client_get_abort_signal(index_client_active_reaction);
}

/**
 * `onMount`, like [`$effect`](https://svelte.dev/docs/svelte/$effect), schedules a function to run as soon as the component has been mounted to the DOM.
 * Unlike `$effect`, the provided function only runs once.
 *
 * It must be called during the component's initialisation (but doesn't need to live _inside_ the component;
 * it can be called from an external module). If a function is returned _synchronously_ from `onMount`,
 * it will be called when the component is unmounted.
 *
 * `onMount` functions do not run during [server-side rendering](https://svelte.dev/docs/svelte/svelte-server#render).
 *
 * @template T
 * @param {() => NotFunction<T> | Promise<NotFunction<T>> | (() => any)} fn
 * @returns {void}
 */
function onMount(fn) {
	if (component_context === null) {
		lifecycle_outside_component('onMount');
	}

	if (legacy_mode_flag && component_context.l !== null) {
		init_update_callbacks(component_context).m.push(fn);
	} else {
		user_effect(() => {
			const cleanup = runtime_untrack(fn);
			if (typeof cleanup === 'function') return /** @type {() => void} */ (cleanup);
		});
	}
}

/**
 * Schedules a callback to run immediately before the component is unmounted.
 *
 * Out of `onMount`, `beforeUpdate`, `afterUpdate` and `onDestroy`, this is the
 * only one that runs inside a server-side component.
 *
 * @param {() => any} fn
 * @returns {void}
 */
function onDestroy(fn) {
	if (component_context === null) {
		lifecycle_outside_component('onDestroy');
	}

	onMount(() => () => runtime_untrack(fn));
}

/**
 * @template [T=any]
 * @param {string} type
 * @param {T} [detail]
 * @param {any}params_0
 * @returns {CustomEvent<T>}
 */
function create_custom_event(type, detail, { bubbles = false, cancelable = false } = {}) {
	return new CustomEvent(type, { detail, bubbles, cancelable });
}

/**
 * Creates an event dispatcher that can be used to dispatch [component events](https://svelte.dev/docs/svelte/legacy-on#Component-events).
 * Event dispatchers are functions that can take two arguments: `name` and `detail`.
 *
 * Component events created with `createEventDispatcher` create a
 * [CustomEvent](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent).
 * These events do not [bubble](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Events#Event_bubbling_and_capture).
 * The `detail` argument corresponds to the [CustomEvent.detail](https://developer.mozilla.org/en-US/docs/Web/API/CustomEvent/detail)
 * property and can contain any type of data.
 *
 * The event dispatcher can be typed to narrow the allowed event names and the type of the `detail` argument:
 * ```ts
 * const dispatch = createEventDispatcher<{
 *  loaded: null; // does not take a detail argument
 *  change: string; // takes a detail argument of type string, which is required
 *  optional: number | null; // takes an optional detail argument of type number
 * }>();
 * ```
 *
 * @deprecated Use callback props and/or the `$host()` rune instead — see [migration guide](https://svelte.dev/docs/svelte/v5-migration-guide#Event-changes-Component-events)
 * @template {Record<string, any>} [EventMap = any]
 * @returns {EventDispatcher<EventMap>}
 */
function createEventDispatcher() {
	const active_component_context = component_context;
	if (active_component_context === null) {
		lifecycle_outside_component('createEventDispatcher');
	}

	/**
	 * @param [detail]
	 * @param [options]
	 */
	return (type, detail, options) => {
		const events = /** @type {Record<string, Function | Function[]>} */ (
			active_component_context.s.$$events
		)?.[/** @type {string} */ (type)];

		if (events) {
			const callbacks = is_array(events) ? events.slice() : [events];
			// TODO are there situations where events could be dispatched
			// in a server (non-DOM) environment?
			const event = create_custom_event(/** @type {string} */ (type), detail, options);
			for (const fn of callbacks) {
				fn.call(active_component_context.x, event);
			}
			return !event.defaultPrevented;
		}

		return true;
	};
}

// TODO mark beforeUpdate and afterUpdate as deprecated in Svelte 6

/**
 * Schedules a callback to run immediately before the component is updated after any state change.
 *
 * The first time the callback runs will be before the initial `onMount`.
 *
 * In runes mode use `$effect.pre` instead.
 *
 * @deprecated Use [`$effect.pre`](https://svelte.dev/docs/svelte/$effect#$effect.pre) instead
 * @param {() => void} fn
 * @returns {void}
 */
function beforeUpdate(fn) {
	if (index_client_component_context === null) {
		index_client_e.lifecycle_outside_component('beforeUpdate');
	}

	if (index_client_component_context.l === null) {
		index_client_e.lifecycle_legacy_only('beforeUpdate');
	}

	init_update_callbacks(index_client_component_context).b.push(fn);
}

/**
 * Schedules a callback to run immediately after the component has been updated.
 *
 * The first time the callback runs will be after the initial `onMount`.
 *
 * In runes mode use `$effect` instead.
 *
 * @deprecated Use [`$effect`](https://svelte.dev/docs/svelte/$effect) instead
 * @param {() => void} fn
 * @returns {void}
 */
function afterUpdate(fn) {
	if (index_client_component_context === null) {
		index_client_e.lifecycle_outside_component('afterUpdate');
	}

	if (index_client_component_context.l === null) {
		index_client_e.lifecycle_legacy_only('afterUpdate');
	}

	init_update_callbacks(index_client_component_context).a.push(fn);
}

/**
 * Legacy-mode: Init callbacks object for onMount/beforeUpdate/afterUpdate
 * @param {ComponentContext} context
 */
function init_update_callbacks(context) {
	var l = /** @type {ComponentContextLegacy} */ (context).l;
	return (l.u ??= { a: [], b: [], m: [] });
}

;
;
;
;
;
;

;// ../../packages/framework/assets/src/lib/util.js
let selectWooInit = false;
jQuery(document.body).one('wc-enhanced-select-init', () => {
  selectWooInit = true;
});
function initSelectWoo(onlyIfInit) {
  if (!onlyIfInit || selectWooInit) {
    jQuery(document.body).trigger('wc-enhanced-select-init');
  }
}
function initTooltips(selector) {
  jQuery(selector).tipTip({
    fadeIn: 50,
    fadeOut: 50,
    delay: 200
  });
}
function detectFieldChanges(container, namePrefix, fn) {
  const form = container.closest('form');

  // if not in a form then assume values have changed
  if (!form) {
    fn(true);
    return;
  }
  setTimeout(() => {
    const valueString = getFormValueString(form, namePrefix);
    form.addEventListener('submit', () => {
      const changed = getFormValueString(form, namePrefix) !== valueString;
      fn(changed);
    });
  }, 300);
}
function getFormValueString(form, namePrefix) {
  const formData = new FormData(form);
  const values = [];
  for (const field of formData.entries()) {
    if (field[0].startsWith(namePrefix)) {
      values.push(field[0], field[1]);
    }
  }
  return JSON.stringify(values);
}
;// ./admin/stock-edit/ui/form-fields.js

const $ = jQuery;
function load() {
  $('#post').on('submit', onSubmit);
  $('#mewz_wcas_internal').on('change', onInternalChange);
  onInternalChange();
  setTimeout(initSelectWoo);
}
function onSubmit() {
  const $statusBox = $('#mewz-wcas-stock-status');
  $statusBox.find('.spinner').addClass('is-active');
  $statusBox.find('#submit').prop('disabled', true);
}
function onInternalChange() {
  const $this = $('#mewz_wcas_internal');
  const internal = $this.prop('checked') || $this.prop('disabled');
  $('#mewz_wcas_backorders').prop('disabled', internal);
  $('#mewz_wcas_product_sku').prop('disabled', internal);
  $('#mewz_wcas_product_image').prop('disabled', internal);
}
;// ./admin/stock-edit/ui/header-actions.js
const header_actions_$ = jQuery;
const headerActions = window.mewzWcas && mewzWcas.headerActions || {};
function header_actions_load() {
  if (headerActions.html) {
    const $actions = header_actions_$(headerActions.html);
    $actions.insertAfter('.wrap > .page-title-action');
  }
}
;// ./admin/stock-edit/ui/tab-indicators.js
const tab_indicators_$ = jQuery;
let tab_indicators_form;
function tab_indicators_load() {
  tab_indicators_form = document.getElementById('post');
  mewzWcas.setTabIndicator = setTabIndicator;
  monitorPanelIndicator('settings');
  monitorPanelIndicator('filters');
}
function setTabIndicator(tab, value) {
  const tabEl = tab_indicators_form.querySelector(`.wc-tabs > .${tab}_tab a`);
  if (!tabEl) return;
  if (value) {
    tabEl.dataset.indicator = value;
  } else {
    delete tabEl.dataset.indicator;
  }
}
function monitorPanelIndicator(tab) {
  const panel = tab_indicators_$(`#${tab}_panel`);
  panel.on('change input', () => {
    updatePanelIndicator(tab, panel);
  });
  updatePanelIndicator(tab, panel);
}
function updatePanelIndicator(tab, panel) {
  const fields = panel.find(':input:not(:disabled, .select2-search__field)');
  let indicator = 0;
  fields.each(function () {
    const field = tab_indicators_$(this);
    const value = field.attr('type') === 'checkbox' ? field.prop('checked') : field.val();
    if (Array.isArray(value)) {
      indicator += value.length;
    } else if (value) {
      indicator++;
    }
  });
  setTabIndicator(tab, indicator);
}
;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/init-operations.js


init_operations();

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/disclose-version.js


if (typeof window !== 'undefined') {
	// @ts-expect-error
	((globalThis.__svelte ??= {}).v ??= new Set()).add((/* inlined export .PUBLIC_VERSION */"5"));
}

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/internal/flags/legacy.js


enable_legacy_mode_flag();

;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/easing/index.js
/*
Adapted from https://github.com/mattdesl
Distributed under MIT License https://github.com/mattdesl/eases/blob/master/LICENSE.md
*/

/**
 * Returns value as is.
 *
 * @param {number} t
 * @returns {number}
 */
function easing_linear(t) {
	return t;
}

/**
 * Rebound effect on start and end of value range.
 *
 * @param {number} t
 * @returns {number}
 */
function backInOut(t) {
	const s = 1.70158 * 1.525;
	if ((t *= 2) < 1) return 0.5 * (t * t * ((s + 1) * t - s));
	return 0.5 * ((t -= 2) * t * ((s + 1) * t + s) + 2);
}

/**
 * Rebound effect on start.
 *
 * @param {number} t
 * @returns {number}
 */
function backIn(t) {
	const s = 1.70158;
	return t * t * ((s + 1) * t - s);
}

/**
 * Rebound effect on end.
 *
 * @param {number} t
 * @returns {number}
 */
function backOut(t) {
	const s = 1.70158;
	return --t * t * ((s + 1) * t + s) + 1;
}

/**
 * Bounce effect on end.
 *
 * @param {number} t
 * @returns {number}
 */
function bounceOut(t) {
	const a = 4.0 / 11.0;
	const b = 8.0 / 11.0;
	const c = 9.0 / 10.0;
	const ca = 4356.0 / 361.0;
	const cb = 35442.0 / 1805.0;
	const cc = 16061.0 / 1805.0;
	const t2 = t * t;
	return t < a
		? 7.5625 * t2
		: t < b
			? 9.075 * t2 - 9.9 * t + 3.4
			: t < c
				? ca * t2 - cb * t + cc
				: 10.8 * t * t - 20.52 * t + 10.72;
}

/**
 * Bounce effect on start and end.
 *
 * @param {number} t
 * @returns {number}
 */
function bounceInOut(t) {
	return t < 0.5 ? 0.5 * (1.0 - bounceOut(1.0 - t * 2.0)) : 0.5 * bounceOut(t * 2.0 - 1.0) + 0.5;
}

/**
 * Bounce effect on start.
 *
 * @param {number} t
 * @returns {number}
 */
function bounceIn(t) {
	return 1.0 - bounceOut(1.0 - t);
}

/**
 * Circular effect, accelerate on start, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function circInOut(t) {
	if ((t *= 2) < 1) return -0.5 * (Math.sqrt(1 - t * t) - 1);
	return 0.5 * (Math.sqrt(1 - (t -= 2) * t) + 1);
}

/**
 * Circular effect, accelerate on start.
 *
 * @param {number} t
 * @returns {number}
 */
function circIn(t) {
	return 1.0 - Math.sqrt(1.0 - t * t);
}

/**
 * Circular effect, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function circOut(t) {
	return Math.sqrt(1 - --t * t);
}

/**
 * Cubic scaling, accelerate on start, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function cubicInOut(t) {
	return t < 0.5 ? 4.0 * t * t * t : 0.5 * Math.pow(2.0 * t - 2.0, 3.0) + 1.0;
}

/**
 * Cubic scaling, accelerate on start
 *
 * @param {number} t
 * @returns {number}
 */
function cubicIn(t) {
	return t * t * t;
}

/**
 * Cubic scaling, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function cubicOut(t) {
	const f = t - 1.0;
	return f * f * f + 1.0;
}

/**
 * Elastic effect on start and end.
 *
 * @param {number} t
 * @returns {number}
 */
function elasticInOut(t) {
	return t < 0.5
		? 0.5 * Math.sin(((+13.0 * Math.PI) / 2) * 2.0 * t) * Math.pow(2.0, 10.0 * (2.0 * t - 1.0))
		: 0.5 *
				Math.sin(((-13.0 * Math.PI) / 2) * (2.0 * t - 1.0 + 1.0)) *
				Math.pow(2.0, -10.0 * (2.0 * t - 1.0)) +
				1.0;
}

/**
 * Elastic effect on start.
 *
 * @param {number} t
 * @returns {number}
 */
function elasticIn(t) {
	return Math.sin((13.0 * t * Math.PI) / 2) * Math.pow(2.0, 10.0 * (t - 1.0));
}

/**
 * Elastic effect on end.
 *
 * @param {number} t
 * @returns {number}
 */
function elasticOut(t) {
	return Math.sin((-13.0 * (t + 1.0) * Math.PI) / 2) * Math.pow(2.0, -10.0 * t) + 1.0;
}

/**
 * Exponential effect on start and end.
 *
 * @param {number} t
 * @returns {number}
 */
function expoInOut(t) {
	return t === 0.0 || t === 1.0
		? t
		: t < 0.5
			? +0.5 * Math.pow(2.0, 20.0 * t - 10.0)
			: -0.5 * Math.pow(2.0, 10.0 - t * 20.0) + 1.0;
}

/**
 * Exponential effect on start.
 *
 * @param {number} t
 * @returns {number}
 */
function expoIn(t) {
	return t === 0.0 ? t : Math.pow(2.0, 10.0 * (t - 1.0));
}

/**
 * Exponential effect on end.
 *
 * @param {number} t
 * @returns {number}
 */
function expoOut(t) {
	return t === 1.0 ? t : 1.0 - Math.pow(2.0, -10.0 * t);
}

/**
 * Quadratic scaling, accelerate on start, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function quadInOut(t) {
	t /= 0.5;
	if (t < 1) return 0.5 * t * t;
	t--;
	return -0.5 * (t * (t - 2) - 1);
}

/**
 * Quadratic scaling, accelerate on start.
 *
 * @param {number} t
 * @returns {number}
 */
function quadIn(t) {
	return t * t;
}

/**
 * Quadratic scaling, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function quadOut(t) {
	return -t * (t - 2.0);
}

/**
 * Quartic scaling, accelerate on start, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function quartInOut(t) {
	return t < 0.5 ? +8.0 * Math.pow(t, 4.0) : -8.0 * Math.pow(t - 1.0, 4.0) + 1.0;
}

/**
 * Quartic scaling, accelerate on start.
 *
 * @param {number} t
 * @returns {number}
 */
function quartIn(t) {
	return Math.pow(t, 4.0);
}

/**
 * Quartic scaling, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function quartOut(t) {
	return Math.pow(t - 1.0, 3.0) * (1.0 - t) + 1.0;
}

/**
 * Quintic scaling, accelerate on start, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function quintInOut(t) {
	if ((t *= 2) < 1) return 0.5 * t * t * t * t * t;
	return 0.5 * ((t -= 2) * t * t * t * t + 2);
}

/**
 * Quintic scaling, accelerate on start.
 *
 * @param {number} t
 * @returns {number}
 */
function quintIn(t) {
	return t * t * t * t * t;
}

/**
 * Quintic scaling, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function quintOut(t) {
	return --t * t * t * t * t + 1;
}

/**
 * Sinusoidal effect, accelerate on start, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function sineInOut(t) {
	return -0.5 * (Math.cos(Math.PI * t) - 1);
}

/**
 * Sinusoidal effect, accelerate on start.
 *
 * @param {number} t
 * @returns {number}
 */
function sineIn(t) {
	const v = Math.cos(t * Math.PI * 0.5);
	if (Math.abs(v) < 1e-14) return 1;
	else return 1 - v;
}

/**
 * Sinusoidal effect, decelerate towards end.
 *
 * @param {number} t
 * @returns {number}
 */
function sineOut(t) {
	return Math.sin((t * Math.PI) / 2);
}

;// ../../packages/framework/assets/src/lib/transitions.js

function shift(node, {
  delay = 0,
  duration = 200,
  easing = cubicOut,
  side = 'bottom',
  zIndex = 0
}) {
  if (duration <= 0) {
    return false;
  }
  const style = getComputedStyle(node);
  const height = node.offsetHeight;
  if (height <= 0) {
    return false;
  }
  let margins;
  switch (side) {
    case 'top':
      margins = [style.marginTop, style.marginBottom];
      break;
    case 'bottom':
      margins = [style.marginBottom, style.marginTop];
      break;
    case 'left':
      margins = [style.marginLeft, style.marginRight];
      break;
    case 'right':
      margins = [style.marginRight, style.marginLeft];
      break;
    default:
      return false;
  }
  margins[0] = parseFloat(margins[0]) || 0;
  margins[1] = parseFloat(margins[1]) || 0;
  const total = height + margins[0] + margins[1];
  zIndex = typeof zIndex === 'number' ? `z-index: ${zIndex};` : '';
  function css(t, u) {
    const m = margins[0] - total * u;
    return `margin-${side}: ${m}px; opacity: ${t}; ${zIndex}`;
  }
  return {
    delay,
    duration,
    easing,
    css
  };
}
;// ../../packages/framework/assets/src/lib/Select2.svelte







var Select2_svelte_root = from_html(`<select></select>`);

function Select2($$anchor, $$props) {
	const $$sanitized_props = legacy_rest_props($$props, ['children', '$$slots', '$$events', '$$legacy']);

	const $$restProps = legacy_rest_props($$sanitized_props, [
		'handler',
		'name',
		'data',
		'multiple',
		'disabled',
		'placeholder',
		'options'
	]);

	push($$props, false);

	let handler = prop($$props, 'handler', 13);
	let name = prop($$props, 'name', 9, null);
	let data = prop($$props, 'data', 25, () => []);
	let multiple = prop($$props, 'multiple', 9, false);
	let disabled = prop($$props, 'disabled', 9, false);
	let placeholder = prop($$props, 'placeholder', 9, null);
	let options = prop($$props, 'options', 25, () => ({}));
	const dispatch = createEventDispatcher();
	let select = mutable_source(void 0, true);
	let mounted = false;

	onMount(() => {
		handler(jQuery(runtime_get(select)));
		handler().addClass($$restProps.class ? $$restProps.class : 'wc-enhanced-select');
		handler().data('data', data());
		handler().data('placeholder', placeholder());
		handler().data('width', 'resolve');

		if (options().focus) {
			options(options().ready = true, true);

			handler().one('select2:ready', () => {
				const focus = typeof options().focus === 'function' ? options().focus(handler()) : options().focus;

				if (focus) {
					if (focus === 'open') {
						handler().selectWoo('open');
					} else {
						handler().focus();
					}
				}
			});
		}

		if (options().optionLabel) {
			options(options().ready = true, true);
			options(options().templateResult = options().optionLabel, true);

			handler().on('select2:ready select2:updated', () => {
				updateSelectionLabel(handler().selectWoo('data')[0]);
			});

			handler().on('select2:select', (e) => {
				updateSelectionLabel(e.params.data);
			});
		}

		if (options().ready) {
			jQuery(document.body).one('wc-enhanced-select-init', () => {
				const poll = setInterval(
					() => {
						if (handler().data('select2')) {
							clearInterval(poll);
							handler().trigger('select2:ready');
						}
					},
					10
				);
			});
		}

		if (options()) {
			handler().data(options());
		}

		handler().on('change', (event) => {
			dispatch('change', { handler: handler(), event });
		});

		handler().on('select2:close', () => {
			handler().data('select2').$container.removeClass('select2-container--above');
			handler().data('select2').$dropdown.find('> .select2-dropdown').removeClass('select2-dropdown--above');
		});

		if (!multiple()) {
			handler().on('select2:open', () => {
				const searchField = handler().data('select2').$dropdown.find('.select2-search__field');

				searchField.one('blur', () => {
					setTimeout(() => searchField.focus(), 10);
				});
			});
		}

		if (options().action) {
			handler().on('select2:close', () => {
				handler().data('select2').results.clear();
			});
		}

		if (options().fixPosition) {
			let reopening = false;

			handler().on('select2:open', () => {
				if (reopening) return;

				handler().selectWoo('close');
				reopening = true;
				handler().selectWoo('open');
				reopening = false;
			});
		}

		if (options().init !== false) {
			initSelectWoo(options().init !== true);
		}

		setTimeout(() => {
			mounted = true;
		});
	});

	onDestroy(() => {
		handler().selectWoo('destroy');
		handler().remove();
	});

	function updateData(newData) {
		if (!mounted || options().action) {
			return;
		}

		if (options().replaceData || !newData || !handler().data('data') || newData.length !== handler().data('data').length || newData.length && newData[0].id !== handler().data('data')[0].id) {
			handler().empty().trigger('change.select2');
			handler().data('data', newData);
			handler().selectWoo();
			handler().trigger('select2:updated');

			return;
		}

		let changed = false;

		handler().find('option, optgroup').each((i, el) => {
			if (!newData[i]) {
				return false;
			}

			if (el.tagName === 'OPTGROUP') {
				return;
			}

			const opt = jQuery(el);
			const selected = newData[i].selected === true;
			const disabled = newData[i].disabled === true;

			if (opt.prop('selected') !== selected) {
				opt.prop('selected', selected);
				changed = true;
			}

			if (opt.prop('disabled') !== disabled) {
				opt.prop('disabled', disabled);
				changed = true;
			}
		});

		if (changed) {
			handler().trigger('change.select2');
			handler().selectWoo();
			handler().trigger('select2:updated');
		}
	}

	function updatePlaceholder(text) {
		if (!mounted) return;

		handler().data('placeholder', text);
		handler().selectWoo();
	}

	function updateOptions(options) {
		if (!mounted) return;

		if (options) {
			handler().data(options);
			handler().selectWoo();
		}
	}

	function updateSelectionLabel(selectionData) {
		let selection = handler().data('select2').$selection.find('> .select2-selection__rendered');
		const output = options().optionLabel(selectionData, selection, true);

		if (output === false) {
			return;
		}

		if (output.jquery) {
			selection.html(output);
		} else {
			selection.text(output);
		}
	}

	legacy_pre_effect(() => (deep_read_state(data())), () => {
		updateData(data());
	});

	legacy_pre_effect(() => (deep_read_state(placeholder())), () => {
		updatePlaceholder(placeholder());
	});

	legacy_pre_effect(() => (deep_read_state(options())), () => {
		updateOptions(options());
	});

	legacy_pre_effect_reset();
	init(true);

	var select_1 = Select2_svelte_root();

	bind_this(select_1, ($$value) => set(select, $$value), () => runtime_get(select));

	template_effect(() => {
		attributes_set_attribute(select_1, 'name', name());
		select_1.multiple = multiple();
		select_1.disabled = disabled();
	});

	append($$anchor, select_1);
	pop();
}
;// ./admin/stock-edit/ui/ComponentsField.svelte








var ComponentsField_svelte_root = from_html(`<div class="component-image"></div>`);
var root_1 = from_html(`<div class="component-sku"> </div>`);
var root_2 = from_html(`<div class="component-status"><span class="component-disabled"></span></div>`);
var root_3 = from_html(`<div><!> <div class="component-title"> </div> <!> <!> <div class="component-quantity"><input type="number" step="any" min="0"/></div> <div class="component-actions"><button type="button" class="remove-component-button"></button></div></div>`);
var root_4 = from_html(`<p><label for=""> </label> <span class="woocommerce-help-tip"></span> <!></p> <div><div><div class="component-list-inner"></div></div></div>`, 1);

function ComponentsField($$anchor, $$props) {
	push($$props, false);

	const stockOptions = mutable_source();
	const componentList = mutable_source();
	let type = prop($$props, 'type', 8);
	let components = prop($$props, 'components', 12);
	const data = getContext('data');
	const { i18n } = data;
	const dispatch = createEventDispatcher();
	const quantityPlaceholder = (1).toLocaleString(data.locale, { minimumFractionDigits: 2 });
	let scrolling = false;

	// get sorted list of component stock
	// get sorted list of component stock
	function getStockOptions(components) {
		const options = [];

		for (const stock of data.stockList) {
			let text = stock.title;

			if (stock.sku) {
				text += ` [${stock.sku}]`;
			}

			if (!stock.enabled) {
				text = `🛇 ${text}`;
			}

			const opt = { id: stock.id, text };

			if (stock.id in components) {
				opt.disabled = true;
			}

			options.push(opt);
		}

		return options;
	}

	function onSelect(e) {
		const handler = e.detail.handler;
		const selected = handler.val();

		if (selected && selected.length) {
			addComponent(+selected[0]);
			setTimeout(() => handler.focus());
		}
	}

	function addComponent(id) {
		if (id in components()) return;

		components(components()[id] = ['', ''], true);
		dispatch('added', { type: type(), id });
	}

	function removeComponent(id) {
		delete components()[id];
		components(components());
	}

	function afterAddItemTransition(e) {
		e.target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
	}

	function onQuantityChange(e) {
		if (+e.target.value <= 0) {
			e.target.value = '';
		}
	}

	legacy_pre_effect(() => (deep_read_state(components())), () => {
		set(stockOptions, getStockOptions(components()));
	});

	legacy_pre_effect(() => (deep_read_state(components())), () => {
		set(componentList, data.stockList.filter((s) => s.id in components()));
	});

	legacy_pre_effect_reset();
	init();

	var fragment = root_4();
	var p = first_child(fragment);
	var label = child(p);
	var text_1 = only_child(label, true);
	var span = sibling(label, 2);
	var node = sibling(span, 2);

	Select2(node, {
		multiple: true,
		get data() {
			return runtime_get(stockOptions);
		},

		get placeholder() {
			return (
				deep_read_state(type()),
				runtime_untrack(() => i18n[type()].addPlaceholder)
			);
		},
		options: { width: 'auto' },
		$$events: { change: onSelect }
	});

	hydration_reset(p);

	var div = sibling(p, 2);
	let classes;
	var div_1 = child(div);
	var div_2 = child(div_1);

	each(div_2, 7, () => runtime_get(componentList), (comp) => comp.id, ($$anchor, comp) => {
		var div_3 = root_3();
		let classes_1;
		var node_1 = child(div_3);

		{
			var consequent = ($$anchor) => {
				var div_4 = ComponentsField_svelte_root();

				html(div_4, () => (runtime_get(comp), runtime_untrack(() => runtime_get(comp).image)), true);
				hydration_reset(div_4);
				append($$anchor, div_4);
			};

			if_block(node_1, ($$render) => {
				if ((runtime_get(comp), runtime_untrack(() => runtime_get(comp).image))) $$render(consequent);
			});
		}

		var div_5 = sibling(node_1, 2);
		var text_2 = only_child(div_5, true);
		var node_2 = sibling(div_5, 2);

		{
			var consequent_1 = ($$anchor) => {
				var div_6 = root_1();
				var text_3 = only_child(div_6, true);

				template_effect(() => set_text(text_3, (runtime_get(comp), runtime_untrack(() => runtime_get(comp).sku))));
				append($$anchor, div_6);
			};

			if_block(node_2, ($$render) => {
				if ((runtime_get(comp), runtime_untrack(() => runtime_get(comp).sku))) $$render(consequent_1);
			});
		}

		var node_3 = sibling(node_2, 2);

		{
			var consequent_2 = ($$anchor) => {
				var div_7 = root_2();
				var span_1 = only_child(div_7);

				template_effect(() => attributes_set_attribute(span_1, 'title', (runtime_untrack(() => i18n.disabled))));
				append($$anchor, div_7);
			};

			if_block(node_3, ($$render) => {
				if ((runtime_get(comp), runtime_untrack(() => !runtime_get(comp).enabled))) $$render(consequent_2);
			});
		}

		var div_8 = sibling(node_3, 2);
		var input = child(div_8);

		remove_input_defaults(input);
		hydration_reset(div_8);

		var div_9 = sibling(div_8, 2);
		var button = only_child(div_9);

		hydration_reset(div_3);

		template_effect(() => {
			classes_1 = set_class(div_3, 1, 'component-item', null, classes_1, { disabled: !runtime_get(comp).enabled });
			set_text(text_2, (runtime_get(comp), runtime_untrack(() => runtime_get(comp).title)));
			attributes_set_attribute(input, 'name', `${(runtime_untrack(() => data.name)) ?? ''}[${type() ?? ''}][${(runtime_get(comp), runtime_untrack(() => runtime_get(comp).id)) ?? ''}]`);

			set_value(input, (
				deep_read_state(components()),
				runtime_get(comp),
				runtime_untrack(() => components()[runtime_get(comp).id])
			));

			attributes_set_attribute(input, 'placeholder', quantityPlaceholder);

			attributes_set_attribute(input, 'title', (
				deep_read_state(type()),
				runtime_untrack(() => i18n[type()].quantityTip)
			));

			attributes_set_attribute(button, 'title', (runtime_untrack(() => i18n.remove)));
		});

		events_event('change', input, onQuantityChange);
		events_event('click', button, () => removeComponent(runtime_get(comp).id));
		transition(3, div_3, () => shift, () => ({ duration: 170 }));
		events_event('introend', div_3, afterAddItemTransition);
		append($$anchor, div_3);
	});

	hydration_reset(div_2);
	hydration_reset(div_1);
	hydration_reset(div);

	template_effect(() => {
		set_class(p, 1, `form-field mewz_wcas_${type() ?? ''}_components_field`);

		set_text(text_1, (
			deep_read_state(type()),
			runtime_untrack(() => i18n[type()].label)
		));

		attributes_set_attribute(span, 'title', (
			deep_read_state(type()),
			runtime_untrack(() => i18n[type()].fieldTip)
		));

		classes = set_class(div, 1, 'mewz-wcas-components-section', null, classes, { empty: !runtime_get(componentList).length });
		set_class(div_1, 1, `component-list ${type() ?? ''}-component-list`);
	});

	append($$anchor, fragment);
	pop();
}
;// ./admin/stock-edit/ui/Components.svelte








var Components_svelte_root = from_html(`<input type="hidden" name="mewz_wcas_noupdate[components]" value="1"/>`);
var Components_svelte_root_1 = from_html(`<!> <div class="options_group"><!></div> <div class="options_group"><!></div>`, 1);

function Components($$anchor, $$props) {
	const $$sanitized_props = legacy_rest_props($$props, ['children', '$$slots', '$$events', '$$legacy']);

	push($$props, false);

	const data = $$sanitized_props.data;
	const components = mutable_source(data.components);

	setContext('data', data);

	let changed = mutable_source(false);

	data.stockItems = {};

	for (const stock of data.stockList) {
		data.stockItems[stock.id] = stock;
	}

	onMount(() => {
		setTimeout(() => {
			initTooltips('#components_panel .woocommerce-help-tip');

			const container = document.getElementById('components_panel');

			detectFieldChanges(container, data.name + '[', (v) => set(changed, v));
		});
	});

	function onAddedComponent(e) {
		const { type, id } = e.detail;
		const otherType = type === 'parent' ? 'child' : 'parent';

		delete runtime_get(components)[otherType][id];
	}

	legacy_pre_effect(() => (runtime_get(components)), () => {
		mewzWcas.setTabIndicator('components', Object.values(runtime_get(components).child).length);
	});

	legacy_pre_effect_reset();
	init();

	var fragment = Components_svelte_root_1();
	var node = first_child(fragment);

	{
		var consequent = ($$anchor) => {
			var input = Components_svelte_root();

			append($$anchor, input);
		};

		if_block(node, ($$render) => {
			if (!runtime_get(changed)) $$render(consequent);
		});
	}

	var div = sibling(node, 2);
	var node_1 = child(div);

	ComponentsField(node_1, {
		type: 'parent',
		get components() {
			return runtime_get(components).parent;
		},

		set components($$value) {
			mutate(components, runtime_get(components).parent = $$value);
		},
		$$events: { added: onAddedComponent },
		$$legacy: true
	});

	hydration_reset(div);

	var div_1 = sibling(div, 2);
	var node_2 = child(div_1);

	ComponentsField(node_2, {
		type: 'child',
		get components() {
			return runtime_get(components).child;
		},

		set components($$value) {
			mutate(components, runtime_get(components).child = $$value);
		},
		$$events: { added: onAddedComponent },
		$$legacy: true
	});

	hydration_reset(div_1);
	append($$anchor, fragment);
	pop();
}
;// ../../node_modules/.pnpm/svelte@5.59.2/node_modules/svelte/src/transition/index.js
/* unused harmony import specifier */ var transition_w;
/** @import { BlurParams, CrossfadeParams, DrawParams, FadeParams, FlyParams, ScaleParams, SlideParams, TransitionConfig } from './public' */




/** @param {number} x */
const transition_linear = (x) => x;

/** @param {number} t */
function cubic_out(t) {
	const f = t - 1.0;
	return f * f * f + 1.0;
}

/**
 * @param {number} t
 * @returns {number}
 */
function cubic_in_out(t) {
	return t < 0.5 ? 4.0 * t * t * t : 0.5 * Math.pow(2.0 * t - 2.0, 3.0) + 1.0;
}

/** @param {number | string} value
 * @returns {[number, string]}
 */
function split_css_unit(value) {
	const split = typeof value === 'string' && value.match(/^\s*(-?[\d.]+)([^\s]*)\s*$/);
	return split ? [parseFloat(split[1]), split[2] || 'px'] : [/** @type {number} */ (value), 'px'];
}

/**
 * Omits unresolved dimensions rather than passing invalid values to Web Animations.
 *
 * @param {string} property
 * @param {number} value
 * @param {number} t
 */
function css_dimension(property, value, t) {
	return Number.isNaN(value) ? '' : `${property}: ${t * value}px;`;
}

/**
 * Animates a `blur` filter alongside an element's opacity.
 *
 * @param {Element} node
 * @param {BlurParams} [params]
 * @returns {TransitionConfig}
 */
function transition_blur(
	node,
	{ delay = 0, duration = 400, easing = cubic_in_out, amount = 5, opacity = 0 } = {}
) {
	const style = getComputedStyle(node);
	const target_opacity = +style.opacity;
	const f = style.filter === 'none' ? '' : style.filter;
	const od = target_opacity * (1 - opacity);
	const [value, unit] = split_css_unit(amount);
	return {
		delay,
		duration,
		easing,
		css: (_t, u) => `opacity: ${target_opacity - od * u}; filter: ${f} blur(${u * value}${unit});`
	};
}

/**
 * Animates the opacity of an element from 0 to the current opacity for `in` transitions and from the current opacity to 0 for `out` transitions.
 *
 * @param {Element} node
 * @param {FadeParams} [params]
 * @returns {TransitionConfig}
 */
function fade(node, { delay = 0, duration = 400, easing = transition_linear } = {}) {
	const o = +getComputedStyle(node).opacity;
	return {
		delay,
		duration,
		easing,
		css: (t) => `opacity: ${t * o}`
	};
}

/**
 * Animates the x and y positions and the opacity of an element. `in` transitions animate from the provided values, passed as parameters to the element's default values. `out` transitions animate from the element's default values to the provided values.
 *
 * @param {Element} node
 * @param {FlyParams} [params]
 * @returns {TransitionConfig}
 */
function fly(
	node,
	{ delay = 0, duration = 400, easing = cubic_out, x = 0, y = 0, opacity = 0 } = {}
) {
	const style = getComputedStyle(node);
	const target_opacity = +style.opacity;
	const transform = style.transform === 'none' ? '' : style.transform;
	const od = target_opacity * (1 - opacity);
	const [x_value, x_unit] = split_css_unit(x);
	const [y_value, y_unit] = split_css_unit(y);
	return {
		delay,
		duration,
		easing,
		css: (t, u) => `
			transform: ${transform} translate(${(1 - t) * x_value}${x_unit}, ${(1 - t) * y_value}${y_unit});
			opacity: ${target_opacity - od * u}`
	};
}

var slide_warning = false;

/**
 * Slides an element in and out.
 *
 * @param {Element} node
 * @param {SlideParams} [params]
 * @returns {TransitionConfig}
 */
function slide(node, { delay = 0, duration = 400, easing = cubic_out, axis = 'y' } = {}) {
	const style = getComputedStyle(node);

	if ((/* inlined export ["default"] */false) && !slide_warning && /(contents|inline|table)/.test(style.display)) {
		slide_warning = true;
		Promise.resolve().then(() => (slide_warning = false));
		transition_w.transition_slide_display(style.display);
	}

	const opacity = +style.opacity;
	const primary_property = axis === 'y' ? 'height' : 'width';
	const primary_property_value = parseFloat(style[primary_property]);
	const secondary_properties = axis === 'y' ? ['top', 'bottom'] : ['left', 'right'];
	const capitalized_secondary_properties = secondary_properties.map(
		(e) => /** @type {'Left' | 'Right' | 'Top' | 'Bottom'} */ (`${e[0].toUpperCase()}${e.slice(1)}`)
	);
	const padding_start_value = parseFloat(style[`padding${capitalized_secondary_properties[0]}`]);
	const padding_end_value = parseFloat(style[`padding${capitalized_secondary_properties[1]}`]);
	const margin_start_value = parseFloat(style[`margin${capitalized_secondary_properties[0]}`]);
	const margin_end_value = parseFloat(style[`margin${capitalized_secondary_properties[1]}`]);
	const border_width_start_value = parseFloat(
		style[`border${capitalized_secondary_properties[0]}Width`]
	);
	const border_width_end_value = parseFloat(
		style[`border${capitalized_secondary_properties[1]}Width`]
	);
	return {
		delay,
		duration,
		easing,
		css: (t) =>
			'overflow: hidden;' +
			`opacity: ${Math.min(t * 20, 1) * opacity};` +
			css_dimension(primary_property, primary_property_value, t) +
			css_dimension(`padding-${secondary_properties[0]}`, padding_start_value, t) +
			css_dimension(`padding-${secondary_properties[1]}`, padding_end_value, t) +
			css_dimension(`margin-${secondary_properties[0]}`, margin_start_value, t) +
			css_dimension(`margin-${secondary_properties[1]}`, margin_end_value, t) +
			css_dimension(`border-${secondary_properties[0]}-width`, border_width_start_value, t) +
			css_dimension(`border-${secondary_properties[1]}-width`, border_width_end_value, t) +
			`min-${primary_property}: 0`
	};
}

/**
 * Animates the opacity and scale of an element. `in` transitions animate from the provided values, passed as parameters, to an element's current (default) values. `out` transitions animate from an element's default values to the provided values.
 *
 * @param {Element} node
 * @param {ScaleParams} [params]
 * @returns {TransitionConfig}
 */
function scale(
	node,
	{ delay = 0, duration = 400, easing = cubic_out, start = 0, opacity = 0 } = {}
) {
	const style = getComputedStyle(node);
	const target_opacity = +style.opacity;
	const transform = style.transform === 'none' ? '' : style.transform;
	const sd = 1 - start;
	const od = target_opacity * (1 - opacity);
	return {
		delay,
		duration,
		easing,
		css: (_t, u) => `
			transform: ${transform} scale(${1 - sd * u});
			opacity: ${target_opacity - od * u}
		`
	};
}

/**
 * Animates the stroke of an SVG element, like a snake in a tube. `in` transitions begin with the path invisible and draw the path to the screen over time. `out` transitions start in a visible state and gradually erase the path. `draw` only works with elements that have a `getTotalLength` method, like `<path>` and `<polyline>`.
 *
 * @param {SVGElement & { getTotalLength(): number }} node
 * @param {DrawParams} [params]
 * @returns {TransitionConfig}
 */
function draw(node, { delay = 0, speed, duration, easing = cubic_in_out } = {}) {
	let len = node.getTotalLength();
	const style = getComputedStyle(node);
	if (style.strokeLinecap !== 'butt') {
		len += parseInt(style.strokeWidth);
	}
	if (duration === undefined) {
		if (speed === undefined) {
			duration = 800;
		} else {
			duration = len / speed;
		}
	} else if (typeof duration === 'function') {
		duration = duration(len);
	}
	return {
		delay,
		duration,
		easing,
		css: (_, u) => `
			stroke-dasharray: ${len};
			stroke-dashoffset: ${u * len};
		`
	};
}

/**
 * @template T
 * @template S
 * @param {T} tar
 * @param {S} src
 * @returns {T & S}
 */
function transition_assign(tar, src) {
	// @ts-ignore
	for (const k in src) tar[k] = src[k];
	return /** @type {T & S} */ (tar);
}

/**
 * The `crossfade` function creates a pair of [transitions](https://svelte.dev/docs/svelte/transition) called `send` and `receive`. When an element is 'sent', it looks for a corresponding element being 'received', and generates a transition that transforms the element to its counterpart's position and fades it out. When an element is 'received', the reverse happens. If there is no counterpart, the `fallback` transition is used.
 *
 * @param {CrossfadeParams & {
 * 	fallback?: (node: Element, params: CrossfadeParams, intro: boolean) => TransitionConfig;
 * }} params
 * @returns {[(node: any, params: CrossfadeParams & { key: any; }) => () => TransitionConfig, (node: any, params: CrossfadeParams & { key: any; }) => () => TransitionConfig]}
 */
function crossfade({ fallback, ...defaults }) {
	/** @type {Map<any, Element>} */
	const to_receive = new Map();
	/** @type {Map<any, Element>} */
	const to_send = new Map();

	/**
	 * @param {Element} from_node
	 * @param {Element} node
	 * @param {CrossfadeParams} params
	 * @returns {TransitionConfig}
	 */
	function crossfade(from_node, node, params) {
		const {
			delay = 0,
			duration = /** @param {number} d */ (d) => Math.sqrt(d) * 30,
			easing = cubic_out
		} = transition_assign(transition_assign({}, defaults), params);
		const from = from_node.getBoundingClientRect();
		const to = node.getBoundingClientRect();
		const dx = from.left - to.left;
		const dy = from.top - to.top;
		const dw = from.width / to.width;
		const dh = from.height / to.height;
		const d = Math.sqrt(dx * dx + dy * dy);
		const style = getComputedStyle(node);
		const transform = style.transform === 'none' ? '' : style.transform;
		const opacity = +style.opacity;
		return {
			delay,
			duration: typeof duration === 'function' ? duration(d) : duration,
			easing,
			css: (t, u) => `
			   opacity: ${t * opacity};
			   transform-origin: top left;
			   transform: ${transform} translate(${u * dx}px,${u * dy}px) scale(${t + (1 - t) * dw}, ${
						t + (1 - t) * dh
					});
		   `
		};
	}

	/**
	 * @param {Map<any, Element>} items
	 * @param {Map<any, Element>} counterparts
	 * @param {boolean} intro
	 * @returns {(node: any, params: CrossfadeParams & { key: any; }) => () => TransitionConfig}
	 */
	function transition(items, counterparts, intro) {
		// @ts-expect-error TODO improve typings (are the public types wrong?)
		return (node, params) => {
			items.set(params.key, node);
			return () => {
				if (counterparts.has(params.key)) {
					const other_node = counterparts.get(params.key);
					counterparts.delete(params.key);
					return crossfade(/** @type {Element} */ (other_node), node, params);
				}
				// if the node is disappearing altogether
				// (i.e. wasn't claimed by the other list)
				// then we need to supply an outro
				items.delete(params.key);
				return fallback && fallback(node, params, intro);
			};
		};
	}
	return [transition(to_send, to_receive, false), transition(to_receive, to_send, true)];
}

;// ../../node_modules/.pnpm/svelte-collapse@0.1.4/node_modules/svelte-collapse/src/collapse.js

function collapse (node, params) {

    const defaultParams = {
        open: true,
        duration: 0.2,
        easing: 'ease'
    }

    params = Object.assign(defaultParams, params)

    const noop = () => {}
    let transitionEndResolve = noop
    let transitionEndReject = noop

    const listener = () => {
        transitionEndResolve();
        transitionEndResolve = noop;
        transitionEndReject = noop;
    };

    node.addEventListener('transitionend', listener);

    // convenience functions
    async function asyncTransitionEnd () {
        return new Promise((resolve, reject) => {
            transitionEndResolve = resolve
            transitionEndReject = reject
        })
    }

    async function nextFrame () {
        return new Promise(requestAnimationFrame)
    }

    function transition () {
        return `height ${params.duration}s ${params.easing}`
    }

    // set initial styles
    node.style.transition = transition()
    node.style.height = params.open ? 'auto' : '0px'

    if (params.open) {
        node.style.overflow = 'visible'
    }
    else {
        node.style.overflow = 'hidden'
    }

    async function enter () {

        // height is already in pixels
        // start the transition
        node.style.height = node.scrollHeight + 'px'

        // wait for transition to end,
        // then switch back to height auto
        try {
            await asyncTransitionEnd()
            node.style.height = 'auto'
            node.style.overflow = 'visible'
        } catch(err) {
            // interrupted by a leave transition
        }

    }

    async function leave () {

        if (node.style.height === 'auto') {

            // temporarily turn transitions off
            node.style.transition = 'none'
            await nextFrame()

            // set height to pixels, and turn transition back on
            node.style.height = node.scrollHeight + 'px'
            node.style.transition = transition()
            await nextFrame()

            // start the transition
            node.style.overflow = 'hidden'
            node.style.height = '0px'

        }
        else {

            // we are interrupting an enter transition
            transitionEndReject()
            node.style.overflow = 'hidden'
            node.style.height = '0px'

        }

    }

    function update (newParams) {
        params = Object.assign(params, newParams)
        params.open ? enter() : leave()
    }

    function destroy () {
        node.removeEventListener('transitionend', listener)
    }

    return { update, destroy }

}

;// ../../packages/framework/assets/src/lib/drag-action.js
/**
 * @param {HTMLElement} node
 * @param {Function} dragStart
 * @param {Function} dragMove
 * @param {Function} dragEnd
 * @param {string} exclude Selector to exclude
 * @param {boolean} enabled
 */
function drag(node, {
  dragStart,
  dragMove,
  dragEnd,
  exclude,
  enabled = true
}) {
  node.addEventListener('mousedown', onStart);
  node.addEventListener('touchstart', onStart, {
    passive: false
  });
  function onStart(event) {
    if (!enabled || exclude && event.target.closest(exclude)) {
      return;
    }
    const pointer = getPointer(event);
    if (!pointer) return;
    event.preventDefault();
    startDrag(event, pointer, {
      dragStart,
      dragMove,
      dragEnd
    });
  }
  return {
    update(newParams) {
      exclude = newParams.exclude;
      enabled = newParams.enabled;
    },
    destroy() {
      node.removeEventListener('mousedown', onStart);
      node.removeEventListener('touchstart', onStart);
    }
  };
}
function startDrag(event, pointer, {
  dragStart,
  dragMove,
  dragEnd
}) {
  let lastEvent = event;
  let touchId;
  let x = pointer.clientX;
  let y = pointer.clientY;
  let startX = x + window.scrollX;
  let startY = y + window.scrollY;
  let moveX = 0;
  let moveY = 0;
  if (event.type === 'mousedown') {
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);
  } else {
    touchId = pointer.identifier;
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onEnd);
  }
  window.addEventListener('scroll', onScroll);
  if (dragStart) {
    dragStart({
      event,
      pointer,
      x,
      y: top,
      startX,
      startY
    });
  }

  /**
   * @param {MouseEvent|TouchEvent} event
   */
  function onMove(event) {
    const pointer = getPointer(event);
    if (!pointer) return;
    lastEvent = event;
    x = pointer.clientX;
    y = pointer.clientY;
    moveX = x + window.scrollX - startX;
    moveY = y + window.scrollY - startY;
    if (dragMove) {
      dragMove({
        event,
        pointer,
        x,
        y: top,
        startX,
        startY,
        moveX,
        moveY
      });
    }
  }

  /**
   * @param {MouseEvent|TouchEvent} event
   */
  function onEnd(event) {
    const pointer = getPointer(event, touchId);
    if (!pointer) return;
    lastEvent = event;
    if (event.type === 'mouseup') {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onEnd);
    } else {
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
    }
    window.removeEventListener('scroll', onScroll);
    if (dragEnd) {
      dragEnd({
        event,
        pointer,
        x,
        y: top,
        startX,
        startY,
        moveX,
        moveY
      });
    }
  }
  function onScroll() {
    moveX = x + window.scrollX - startX;
    moveY = y + window.scrollY - startY;
    dragMove({
      event: lastEvent,
      pointer,
      x,
      y: top,
      startX,
      startY,
      moveX,
      moveY
    });
  }
}

/**
 * @param {MouseEvent|TouchEvent} event
 * @param {int} touchId
 *
 * @return {MouseEvent|Touch}
 */
function getPointer(event, touchId) {
  if (event instanceof MouseEvent) {
    // primary mouse button only
    return event.button === 0 ? event : null;
  } else if (typeof touchId === 'undefined') {
    // first touch only
    return event.touches.length === 1 ? event.touches[0] : null;
  } else {
    return getFromTouchList(event.changedTouches, touchId);
  }
}

/**
 * @param {TouchList} touchList
 * @param {int} identifier
 *
 * @return {Touch}
 */
function getFromTouchList(touchList, identifier) {
  for (const touch of touchList) {
    if (touch.identifier === identifier) {
      return touch;
    }
  }
  return null;
}
;// ./admin/stock-edit/ui/MatchRule.svelte












var MatchRule_svelte_root = from_html(`<span class="toolbar-label toolbar-label-title"> </span> <span class="sep">&mdash;</span>`, 1);
var MatchRule_svelte_root_1 = from_html(`<span class="name"> </span>`);
var MatchRule_svelte_root_2 = from_html(`<span><!> <span class="value"> </span></span>`);
var MatchRule_svelte_root_3 = from_html(`<input type="hidden" value=""/> <!>`, 1);
var MatchRule_svelte_root_4 = from_html(`<div class="condition-row"><div class="condition-row-inner"><div class="select-condition"><!></div> <div><!></div> <div class="condition-row-actions"><button type="button" class="icon-button row-remove-button"></button></div></div></div>`);
var root_5 = from_html(`<div class="condition-list-actions"><button type="button" class="row-add-button"> </button></div>`);
var root_6 = from_html(`<div><div class="match-rule-toolbar"><div class="toolbar-labels"><!> <!></div> <span class="match-rule-toolbar-actions"><span class="toolbar-action icon-button expand-button"></span> <button type="button" class="toolbar-action icon-button drag-button"></button> <button type="button" class="toolbar-action icon-button duplicate-button"></button> <button type="button" class="toolbar-action icon-button remove-button"></button></span></div> <div class="match-rule-body"><div class="match-rule-body-inner"><div class="condition-list"><div class="condition-rows"></div> <!></div> <div class="match-rule-options"><div class="option option-multiplier"><label> <span class="woocommerce-help-tip"></span></label> <input type="number" step="any" min="-1"/></div></div></div></div></div>`);

function MatchRule($$anchor, $$props) {
	push($$props, false);

	const selectedConditions = mutable_source();
	let index = prop($$props, 'index', 8);
	let conditions = prop($$props, 'conditions', 12);
	let multiplier = prop($$props, 'multiplier', 12, '');
	let mounted = prop($$props, 'mounted', 8, false);
	let open = prop($$props, 'open', 12, true);
	let draggable = prop($$props, 'draggable', 8, true);
	let ruleCount = prop($$props, 'ruleCount', 8, 1);
	const data = mutable_source(getContext('data'));
	const i18n = runtime_get(data).i18n;
	const maxConditions = Object.keys(runtime_get(data).attributes).length + 1;
	const dispatch = createEventDispatcher();
	const onePlaceholder = formatNumber(1, true);
	let ruleEl = mutable_source();
	let dragging = mutable_source(false);
	let focusSelect = mutable_source(false);
	let selectedProductLabels = mutable_source(getProductLabels());

	onMount(() => {
		initTooltips('.mewz-wcas-match-rule .woocommerce-help-tip');
	});

	// always keep one condition row
	function getSelectedConditions(conditions) {
		const selected = {};

		for (const cond of conditions) {
			if (cond[0] >= 0) {
				selected[cond[0]] = true;
			}
		}

		return selected;
	}

	function getProductLabels(productIds) {
		const labels = [];

		if (productIds === undefined) {
			for (const cond of conditions()) {
				if (cond[0] === 0) {
					productIds = cond[1];

					break;
				}
			}
		}

		if (productIds && productIds.length) {
			for (const productId of productIds) {
				const label = runtime_get(data).products[productId]
					? runtime_get(data).products[productId].replace(/\s*\([^)]*\)$/g, '')
					: `#${productId}`;

				labels.push(label);
			}

			if (labels.length > 1) {
				labels.sort((a, b) => a.localeCompare(b));
			}
		}

		return labels;
	}

	function onProductsSelected(e) {
		const productIds = [];

		for (const selected of e.detail.handler.selectWoo('data')) {
			const productId = +selected.id;

			productIds.push(productId);

			if (!runtime_get(data).products[productId]) {
				mutate(data, runtime_get(data).products[productId] = selected.text);
			}
		}

		set(selectedProductLabels, getProductLabels(productIds));
	}

	function getConditionTypeOptions(cond) {
		const options = [{ id: '', text: '' }, { id: 0, text: i18n.products }];

		if (cond[0] === 0) {
			options[1].selected = true;
		} else if (runtime_get(selectedConditions)[0]) {
			options[1].disabled = true;
		}

		for (const [id, text] of runtime_get(data).attributeOptions) {
			const opt = { id, text };

			if (id === cond[0]) {
				opt.selected = true;
			} else if (runtime_get(selectedConditions)[id]) {
				opt.disabled = true;
			}

			options.push(opt);
		}

		return options;
	}

	function getConditionValueOptions(cond) {
		if (cond[0] === '') {
			return [];
		}

		const options = [];

		if (cond[0] === 0) {
			for (const valueId of cond[1]) {
				if (runtime_get(data).products[valueId]) {
					options.push({
						id: valueId,
						text: runtime_get(data).products[valueId],
						selected: true
					});
				}
			}

			options.sort((a, b) => a.text.localeCompare(b.text));
		} else {
			const selected = {};

			for (const valueId of cond[1]) {
				selected[valueId] = true;
			}

			for (const [id, text] of runtime_get(data).attributes[cond[0]].terms) {
				const opt = { id, text };

				if (selected[id]) {
					opt.selected = true;
				}

				options.push(opt);
			}
		}

		return options;
	}

	function modifyConditionTypeOptionLabel(state, element, isSelection) {
		if (isSelection && (!state.selected || state.id === '')) {
			return false;
		}

		let labelType = state.id === '0' ? 'products' : 'attribute';

		return jQuery(`<span class="condition-type-option-label condition-type-${labelType}">${state.text}</span>`);
	}

	function buildRuleLabels(conditions, multiplier, selectedProductLabels) {
		const labels = [];
		const productLabels = [];

		for (const [typeId, valueIds] of conditions) {
			if (typeId === '' || !valueIds) {
				continue;
			}

			if (typeId === 0 && selectedProductLabels.length) {
				for (const productLabel of selectedProductLabels) {
					productLabels.push({ type: 'product', value: productLabel });
				}
			} else if (typeId > 0) {
				const termLabels = [];

				if (valueIds.length) {
					for (const term of runtime_get(data).attributes[typeId].terms) {
						if (valueIds.includes(term[0])) {
							termLabels.push(term[1]);

							if (termLabels.length === valueIds.length) {
								break;
							}
						}
					}
				}

				labels.push({
					type: 'attribute',
					name: runtime_get(data).attributes[typeId].label,
					value: termLabels.length ? termLabels.join(', ') : i18n.any
				});
			}
		}

		if (!labels.length && !productLabels.length) {
			labels.push({ type: 'none', value: '...' });
		}

		if (multiplier != null && multiplier !== '' && +multiplier !== 1) {
			if (+multiplier < 0) {
				labels.push({ type: 'stop', title: i18n.stopRuleTip });
				setTimeout(() => initTooltips('.mewz-wcas-match-rule [rel="tiptip"]'));
			} else {
				labels.push({ type: 'multiplier', value: `×${formatNumber(+multiplier)}` });
			}
		} else if (+multiplier !== 1) {
			const multiplier = getAttributeMultiplier(conditions);

			if (multiplier != null) {
				let value;

				if (Array.isArray(multiplier)) {
					value = `×${formatNumber(multiplier[0])}–${formatNumber(multiplier[1])}`;
				} else {
					value = `×${formatNumber(multiplier)}`;
				}

				labels.push({
					type: 'multiplier',
					class: 'inherited',
					title: i18n.multiplierInherited,
					value
				});
			}
		}

		return productLabels.concat(labels);
	}

	function addCondition() {
		const row = ['', []];

		if (conditions()) {
			conditions().push(row);
			conditions(conditions());
		} else {
			conditions([row]);
		}

		if (mounted()) {
			setTimeout(
				() => {
					jQuery(runtime_get(ruleEl)).find('.condition-row:last-child .select-condition select').selectWoo('open');
				},
				50
			);
		}
	}

	function removeCondition(condIndex) {
		if (conditions()[condIndex] && conditions()[condIndex][0] === 0) {
			set(selectedProductLabels, []);
		}

		if (condIndex === 0 && conditions().length === 1) {
			conditions(conditions()[0][0] = '', true);
			conditions(conditions()[0][1] = [], true);

			return;
		}

		conditions().splice(condIndex, 1);
		conditions(conditions());
	}

	function onToolbarClick(e) {
		if (runtime_get(dragging) || e && e.target.closest('button')) {
			return;
		}

		open(!open());
	}

	function dragStart(e) {
		if (runtime_get(dragging)) return;

		set(dragging, {
			height: runtime_get(ruleEl).offsetHeight,
			start: runtime_get(ruleEl).offsetTop,
			offset: 0,
			end: runtime_get(ruleEl).parentNode.offsetHeight,
			list: getDragList(),
			targetIndex: index(),
			animatedIndex: index(),
			released: false
		});

		dispatch('dragging', [index(), { released: false }]);
	}

	function dragMove(e) {
		if (!runtime_get(dragging) || runtime_get(dragging).released) {
			return;
		}

		mutate(dragging, runtime_get(dragging).offset = Math.max(-runtime_get(dragging).start, e.moveY));
		mutate(dragging, runtime_get(dragging).offset = Math.min(runtime_get(dragging).offset, runtime_get(dragging).end - runtime_get(dragging).start - runtime_get(dragging).height));
		mutate(dragging, runtime_get(dragging).targetIndex = calcDragTargetIndex());
		updateDragListOffsets();
	}

	function dragEnd() {
		if (!runtime_get(dragging) || runtime_get(dragging).released) {
			return;
		}

		const targetOffset = calcDragTargetOffset();

		if (runtime_get(dragging).offset === targetOffset) {
			if (runtime_get(dragging).targetIndex === index()) {
				dispatch('dragging', [index(), false]);
				set(dragging, false);
			} else {
				let animating = runtime_get(dragging).list.some((r) => r.animating === true);

				if (animating) {
					setTimeout(dragEndPropagate, 200);
					dispatch('dragging', [index(), { released: true }]);
				} else {
					dragEndPropagate();
				}
			}
		} else {
			runtime_get(ruleEl).addEventListener('transitionend', dragEndPropagate);
			mutate(dragging, runtime_get(dragging).offset = targetOffset);
			mutate(dragging, runtime_get(dragging).released = true);
			dispatch('dragging', [index(), { released: true }]);
		}
	}

	function dragEndPropagate(e) {
		if (e && e.target !== runtime_get(ruleEl)) {
			return;
		}

		if (runtime_get(dragging).released) {
			runtime_get(ruleEl).removeEventListener('transitionend', dragEndPropagate);
		}

		for (const rule of runtime_get(dragging).list) {
			rule.el.style.transform = '';
		}

		dispatch('dragging', [index(), false]);

		if (runtime_get(dragging).targetIndex !== index()) {
			dispatch('action', ['shift', index(), runtime_get(dragging).targetIndex]);
		}

		set(dragging, false);
	}

	function getDragList() {
		const ruleEls = runtime_get(ruleEl).parentNode.querySelectorAll('.mewz-wcas-match-rule');
		const list = [];
		let top = 0;

		for (const el of ruleEls) {
			const height = el.offsetHeight;

			list.push({ el, height, mid: top + Math.round(height / 2), offset: 0 });
			top += height;
		}

		return list;
	}

	function calcDragTargetIndex() {
		let target = index();
		const top = runtime_get(dragging).start + runtime_get(dragging).offset;

		for (let i = 0; i < runtime_get(dragging).list.length; i++) {
			const m = runtime_get(dragging).list[i].mid;

			if (i < index()) {
				if (top < m) {
					return i;
				}
			} else if (i > index()) {
				if (top + runtime_get(dragging).height > m) {
					target = i;
				}
			}
		}

		return target;
	}

	function updateDragListOffsets() {
		if (runtime_get(dragging).targetIndex === runtime_get(dragging).animatedIndex) {
			return;
		}

		const t = runtime_get(dragging).targetIndex;

		for (let i = 0; i < runtime_get(dragging).list.length; i++) {
			const rule = runtime_get(dragging).list[i];
			let offset = 0;

			if (t < index()) {
				if (i >= t && i < index()) {
					offset = runtime_get(dragging).height;
				}
			} else if (t > index()) {
				if (i <= t && i > index()) {
					offset = -runtime_get(dragging).height;
				}
			}

			if (rule.offset !== offset) {
				rule.el.style.transform = `translateY(${offset}px)`;
				rule.offset = offset;

				if (rule.animating == null) {
					rule.el.addEventListener('transitionend', () => {
						rule.animating = false;
					});
				}

				rule.animating = true;
			}
		}

		mutate(dragging, runtime_get(dragging).animatedIndex = t);
	}

	function calcDragTargetOffset() {
		const t = runtime_get(dragging).targetIndex;
		let offset = 0;

		if (t < index()) {
			for (let i = t; i < index(); i++) {
				offset -= runtime_get(dragging).list[i].height;
			}
		} else if (t > index()) {
			for (let i = t; i > index(); i--) {
				offset += runtime_get(dragging).list[i].height;
			}
		}

		return offset;
	}

	function getAttributeMultiplier(conditions) {
		const attrTermIds = {};

		for (const cond of conditions) {
			if (cond[0] > 0) {
				attrTermIds[cond[0]] = cond[1];
			}
		}

		for (const [attrId] of runtime_get(data).attributeOptions) {
			const termIds = attrTermIds[attrId];

			if (!termIds) continue;

			const attribute = runtime_get(data).attributes[attrId];

			if (termIds.length === 1) {
				for (const term of attribute.terms) {
					if (term[0] === termIds[0] && term[2] != null) {
						return +term[2];
					}
				}
			} else {
				let range = [Infinity, 0];
				let hasNull = false;

				for (const term of attribute.terms) {
					if (termIds.length && !termIds.includes(term[0])) {
						continue;
					}

					if (term[2] == null) {
						hasNull = true;

						continue;
					}

					const value = +term[2];

					if (value < range[0]) range[0] = value;
					if (value > range[1]) range[1] = value;
				}

				if (range[0] !== Infinity) {
					if (hasNull && range[0] > 1) {
						range[0] = 1;
					}

					return range[0] === range[1] ? range[0] : range;
				}
			}
		}

		return null;
	}

	function getMultiplierPlaceholder(conditions) {
		const multiplier = getAttributeMultiplier(conditions);

		if (multiplier == null) {
			return onePlaceholder;
		} else if (Array.isArray(multiplier)) {
			return formatNumber(multiplier[0]) + ' – ' + formatNumber(multiplier[1]);
		} else {
			return formatNumber(multiplier, true);
		}
	}

	function formatNumber(number, singleDigitDecimal) {
		const formatOpts = singleDigitDecimal && number < 10
			? { minimumFractionDigits: 2 }
			: { maximumSignificantDigits: 20, maximumFractionDigits: 20 };

		return number.toLocaleString(runtime_get(data).locale, formatOpts);
	}

	function css(dragging) {
		if (dragging) {
			return `transform: translateY(${dragging.offset}px);`;
		}
	}

	function focusSelectInput(handler) {
		if (!runtime_get(focusSelect)) return;

		set(focusSelect, false);

		const value = handler.val();

		if (value === '' || Array.isArray(value) && !value.length) {
			return 'open';
		}
	}

	legacy_pre_effect(() => (deep_read_state(conditions())), () => {
		if (!conditions().length) {
			addCondition();
		}
	});

	legacy_pre_effect(() => (deep_read_state(conditions())), () => {
		set(selectedConditions, getSelectedConditions(conditions()));
	});

	legacy_pre_effect_reset();
	init();

	var div = root_6();
	let classes;
	var div_1 = child(div);
	var div_2 = child(div_1);
	var node = child(div_2);

	{
		var consequent = ($$anchor) => {
			var fragment = MatchRule_svelte_root();
			var span = first_child(fragment);
			var text_1 = only_child(span, true);

			next(2);

			template_effect(($0) => set_text(text_1, $0), [
				() => (
					deep_read_state(index()),
					runtime_untrack(() => i18n.ruleTitle.replace('%s', index() + 1))
				)
			]);

			append($$anchor, fragment);
		};

		if_block(node, ($$render) => {
			if (ruleCount() > 1) $$render(consequent);
		});
	}

	var node_1 = sibling(node, 2);

	each(
		node_1,
		3,
		() => (
			deep_read_state(conditions()),
			deep_read_state(multiplier()),
			runtime_get(selectedProductLabels),
			runtime_untrack(() => buildRuleLabels(conditions(), multiplier(), runtime_get(selectedProductLabels)))
		),
		(label, i) => i + label.type,
		($$anchor, label) => {
			var span_1 = MatchRule_svelte_root_2();
			var node_2 = child(span_1);

			{
				var consequent_1 = ($$anchor) => {
					var span_2 = MatchRule_svelte_root_1();
					var text_2 = only_child(span_2, true);

					template_effect(() => set_text(text_2, (runtime_get(label), runtime_untrack(() => runtime_get(label).name))));
					append($$anchor, span_2);
				};

				if_block(node_2, ($$render) => {
					if ((runtime_get(label), runtime_untrack(() => runtime_get(label).name))) $$render(consequent_1);
				});
			}

			var span_3 = sibling(node_2, 2);
			var text_3 = only_child(span_3, true);

			hydration_reset(span_1);

			template_effect(() => {
				set_class(span_1, 1, `toolbar-label toolbar-label-${(runtime_get(label), runtime_untrack(() => runtime_get(label).type)) ?? ''}${(
					runtime_get(label),
					runtime_untrack(() => runtime_get(label).class ? ' ' + runtime_get(label).class : '')
				) ?? ''}`);

				attributes_set_attribute(span_1, 'title', (runtime_get(label), runtime_untrack(() => runtime_get(label).title)));

				attributes_set_attribute(span_1, 'rel', (
					runtime_get(label),
					runtime_untrack(() => runtime_get(label).title ? 'tiptip' : null)
				));

				set_text(text_3, (runtime_get(label), runtime_untrack(() => runtime_get(label).value || '')));
			});

			append($$anchor, span_1);
		}
	);

	hydration_reset(div_2);

	var span_4 = sibling(div_2, 2);
	var button = sibling(child(span_4), 2);

	action(button, ($$node, $$action_arg) => drag?.($$node, $$action_arg), () => ({ dragStart, dragMove, dragEnd, enabled: draggable() }));

	var button_1 = sibling(button, 2);
	var button_2 = sibling(button_1, 2);

	hydration_reset(span_4);
	hydration_reset(div_1);

	var div_3 = sibling(div_1, 2);
	var div_4 = child(div_3);
	var div_5 = child(div_4);
	var div_6 = child(div_5);

	each(div_6, 7, conditions, (cond) => cond, ($$anchor, cond, condIndex) => {
		const typeId = derived_safe_equal(() => (runtime_get(cond), runtime_untrack(() => runtime_get(cond)[0])));

		const name = derived_safe_equal(() => (
			runtime_get(data),
			deep_read_state(index()),
			deep_read_state(runtime_get(typeId)),
			runtime_untrack(() => `${runtime_get(data).name}[${index()}][conditions][${runtime_get(typeId)}]`)
		));

		var div_7 = MatchRule_svelte_root_4();
		var div_8 = child(div_7);
		var div_9 = child(div_8);
		var node_3 = child(div_9);

		{
			let $0 = derived_safe_equal(() => (
				runtime_get(cond),
				runtime_untrack(() => getConditionTypeOptions(runtime_get(cond)))
			));

			let $1 = derived_safe_equal(() => (
				runtime_untrack(() => ({ id: '', text: i18n.conditionPlaceholder }))
			));

			Select2(node_3, {
				get data() {
					return runtime_get($0);
				},

				get placeholder() {
					return runtime_get($1);
				},

				options: {
					init: true,
					fixPosition: true,
					optionLabel: modifyConditionTypeOptionLabel
				},
				$$events: {
					change: (e) => {
						(
							runtime_get(cond)[0] = +e.detail.handler.val(),
							invalidate_inner_signals(() => (conditions()))
						);

						set(focusSelect, true);
					}
				}
			});
		}

		hydration_reset(div_9);

		var div_10 = sibling(div_9, 2);
		let classes_1;
		var node_4 = child(div_10);

		{
			var consequent_2 = ($$anchor) => {
				{
					let $0 = derived_safe_equal(() => (
						runtime_get(cond),
						runtime_untrack(() => getConditionValueOptions(runtime_get(cond)))
					));

					Select2($$anchor, {
						get name() {
							return `${runtime_get(name) ?? ''}[]`;
						},
						class: 'wc-product-search',
						multiple: true,
						get data() {
							return runtime_get($0);
						},

						get placeholder() {
							return (runtime_untrack(() => i18n.productPlaceholder));
						},

						options: {
							init: true,
							fixPosition: true,
							ready: true,
							width: 'auto',
							focus: focusSelectInput,
							action: 'woocommerce_json_search_products',
							exclude_type: 'grouped,external'
						},
						$$events: {
							change: (e) => {
								(
									runtime_get(cond)[1] = e.detail.handler.val().map(Number),
									invalidate_inner_signals(() => (conditions()))
								);

								onProductsSelected(e);
							}
						}
					});
				}
			};

			var consequent_3 = ($$anchor) => {
				var fragment_2 = MatchRule_svelte_root_3();
				var input = first_child(fragment_2);
				var node_5 = sibling(input, 2);

				key(node_5, () => runtime_get(typeId), ($$anchor) => {
					{
						let $0 = derived_safe_equal(() => (
							runtime_get(cond),
							runtime_untrack(() => getConditionValueOptions(runtime_get(cond)))
						));

						let $1 = derived_safe_equal(() => (
							runtime_get(data),
							deep_read_state(runtime_get(typeId)),
							runtime_untrack(() => i18n.anyOption.replace('%s', runtime_get(data).attributes[runtime_get(typeId)].label))
						));

						Select2($$anchor, {
							get name() {
								return `${runtime_get(name) ?? ''}[]`;
							},
							multiple: true,
							get data() {
								return runtime_get($0);
							},

							get placeholder() {
								return runtime_get($1);
							},

							options: {
								init: true,
								fixPosition: true,
								width: 'auto',
								focus: focusSelectInput
							},
							$$events: {
								change: (e) => (
									runtime_get(cond)[1] = e.detail.handler.val().map(Number),
									invalidate_inner_signals(() => (conditions()))
								)
							}
						});
					}
				});

				template_effect(() => attributes_set_attribute(input, 'name', runtime_get(name)));
				append($$anchor, fragment_2);
			};

			var alternate = ($$anchor) => {
				Select2($$anchor, {
					multiple: true,
					disabled: true,
					get placeholder() {
						return (runtime_untrack(() => i18n.valuePlaceholder));
					},
					options: { init: true, fixPosition: true, width: 'auto' }
				});
			};

			if_block(node_4, ($$render) => {
				if (runtime_get(typeId) === 0) $$render(consequent_2); else if (runtime_get(typeId) !== '') $$render(consequent_3, 1); else $$render(alternate, -1);
			});
		}

		hydration_reset(div_10);

		var div_11 = sibling(div_10, 2);
		var button_3 = only_child(div_11);

		hydration_reset(div_8);
		hydration_reset(div_7);

		template_effect(() => {
			classes_1 = set_class(div_10, 1, 'select-values', null, classes_1, { pending: runtime_get(typeId) === '' });
			attributes_set_attribute(button_3, 'title', (runtime_untrack(() => i18n.removeCondition)));
		});

		events_event('click', button_3, () => removeCondition(runtime_get(condIndex)));
		transition(3, div_7, () => shift, () => ({ duration: 130 }));
		events_event('introstart', div_7, (e) => e.target.classList.add('transition-in'));
		events_event('introend', div_7, (e) => e.target.classList.remove('transition-in'));
		append($$anchor, div_7);
	});

	hydration_reset(div_6);

	var node_6 = sibling(div_6, 2);

	{
		var consequent_4 = ($$anchor) => {
			var div_12 = root_5();
			var button_4 = child(div_12);
			var text_4 = only_child(button_4, true);

			hydration_reset(div_12);
			template_effect(() => set_text(text_4, (runtime_untrack(() => i18n.addCondition))));
			events_event('click', button_4, () => addCondition());
			transition(3, div_12, () => slide, () => ({ duration: 100 }));
			append($$anchor, div_12);
		};

		if_block(node_6, ($$render) => {
			if ((
				deep_read_state(conditions()),
				runtime_untrack(() => conditions().length < maxConditions)
			)) $$render(consequent_4);
		});
	}

	hydration_reset(div_5);

	var div_13 = sibling(div_5, 2);
	var div_14 = child(div_13);
	var label_1 = child(div_14);
	var text_5 = child(label_1);
	var span_5 = sibling(text_5);

	hydration_reset(label_1);

	var input_1 = sibling(label_1, 2);

	remove_input_defaults(input_1);
	hydration_reset(div_14);
	hydration_reset(div_13);
	hydration_reset(div_4);
	hydration_reset(div_3);
	action(div_3, ($$node, $$action_arg) => collapse?.($$node, $$action_arg), () => ({ open: open(), duration: .17 }));
	hydration_reset(div);
	bind_this(div, ($$value) => set(ruleEl, $$value), () => runtime_get(ruleEl));

	template_effect(
		($0, $1) => {
			classes = set_class(div, 1, 'mewz-wcas-match-rule', null, classes, {
				'zero-multiplier': multiplier() != null && multiplier() !== '' && +multiplier() === 0,
				'stop-rule': +multiplier() < 0,
				open: open(),
				dragging: runtime_get(dragging),
				released: runtime_get(dragging) && runtime_get(dragging).released
			});

			set_style(div, $0);
			attributes_set_attribute(button, 'title', (runtime_untrack(() => i18n.dragTip)));
			attributes_set_attribute(button_1, 'title', (runtime_untrack(() => i18n.duplicateRule)));
			attributes_set_attribute(button_2, 'title', (runtime_untrack(() => i18n.removeRule)));
			set_text(text_5, `${(runtime_untrack(() => i18n.multiplierLabel)) ?? ''} `);
			attributes_set_attribute(span_5, 'title', (runtime_untrack(() => i18n.multiplierTip)));
			attributes_set_attribute(input_1, 'name', `${(runtime_get(data), runtime_untrack(() => runtime_get(data).name)) ?? ''}[${index() ?? ''}][multiplier]`);
			attributes_set_attribute(input_1, 'placeholder', $1);
			attributes_set_attribute(input_1, 'lang', (runtime_get(data), runtime_untrack(() => runtime_get(data).locale)));
		},
		[
			() => (runtime_get(dragging), runtime_untrack(() => css(runtime_get(dragging)))),
			() => (
				deep_read_state(conditions()),
				runtime_untrack(() => getMultiplierPlaceholder(conditions()))
			)
		]
	);

	events_event('click', button_1, () => dispatch('action', ['duplicate', index()]));
	events_event('click', button_2, () => dispatch('action', ['remove', index()]));
	events_event('click', div_1, onToolbarClick);
	bind_value(input_1, multiplier);
	transition(1, div, () => shift, () => ({ duration: 170 }));
	transition(2, div, () => shift, () => ({ duration: 170 }));
	append($$anchor, div);
	pop();
}
;// ./admin/stock-edit/ui/MatchRules.svelte








var MatchRules_svelte_root = from_html(`<button type="button" class="button restore-button"></button>`);
var MatchRules_svelte_root_1 = from_html(`<input type="hidden" name="mewz_wcas_noupdate[rules]" value="1"/>`);
var MatchRules_svelte_root_2 = from_html(`<div><div class="main-toolbar"><div class="toolbar-left"><button type="button" class="button add-button"> </button> <span class="woocommerce-help-tip"></span></div> <div class="toolbar-right"><!> <button type="button"> </button></div></div> <div class="match-rules-list"></div> <!></div>`);

function MatchRules($$anchor, $$props) {
	const $$sanitized_props = legacy_rest_props($$props, ['children', '$$slots', '$$events', '$$legacy']);

	push($$props, false);

	const data = mutable_source($$sanitized_props.data);

	setContext('data', runtime_get(data));

	let container = mutable_source();
	let rulesListEl = mutable_source();
	let rules = mutable_source([]);
	let removedRules = mutable_source([]);
	let mounted = mutable_source(false);
	let dragging = mutable_source(false);
	let changed = mutable_source(false);

	// set initial match rule data
	const initialRules = runtime_get(data).rules;

	if (initialRules.length) {
		if (initialRules.length === 1) {
			initialRules[0].open = true;
		} else {
			for (let rule of initialRules) {
				rule.open = false;
			}
		}

		set(rules, initialRules);
	} else {
		newRule();
	}

	// compute attribute select options (sorted by label)
	const attrOptions = [];

	for (let attrId in runtime_get(data).attributes) {
		const attr = runtime_get(data).attributes[attrId];

		attrOptions.push([+attrId, attr.label]);
	}

	mutate(data, runtime_get(data).attributeOptions = attrOptions.sort((a, b) => a[1].localeCompare(b[1])));

	onMount(() => {
		initTooltips('.mewz-wcas-match-rules .main-toolbar .woocommerce-help-tip');
		detectFieldChanges(runtime_get(container), runtime_get(data).name + '[', (v) => set(changed, v));
		set(mounted, true);
	});

	function newRule() {
		const rule = { conditions: [], multiplier: '', open: true };

		runtime_get(rules).push(rule);
		set(rules, runtime_get(rules));

		return rule;
	}

	function onRuleDragging(e) {
		const [i, value] = e.detail;

		set(dragging, value);
	}

	function onRuleAction(e) {
		const [action, index, value] = e.detail;

		if (action === 'duplicate') {
			duplicateRule(index);
		} else if (action === 'remove') {
			removeRule(index);
		} else if (action === 'shift') {
			shiftRule(index, value);
		}
	}

	function duplicateRule(ruleIndex) {
		const copy = JSON.parse(JSON.stringify(runtime_get(rules)[ruleIndex]));

		copy.open = true;
		runtime_get(rules).splice(ruleIndex + 1, 0, copy);
		set(rules, runtime_get(rules));
	}

	function removeRule(ruleIndex) {
		const rule = runtime_get(rules).splice(ruleIndex, 1)[0];

		if (!rule) return;

		if (ruleHasData(rule)) {
			rule.lastIndex = ruleIndex;
			runtime_get(removedRules).push(rule);
			set(removedRules, runtime_get(removedRules));
		}

		if (!runtime_get(rules).length) {
			newRule();
		} else {
			set(rules, runtime_get(rules));
		}
	}

	function restoreRule() {
		const rule = runtime_get(removedRules).pop();

		if (rule) {
			if (runtime_get(rules).length === 1 && !ruleHasData(runtime_get(rules)[0])) {
				mutate(rules, runtime_get(rules)[0] = rule);
			} else {
				runtime_get(rules).splice(rule.lastIndex, 0, rule);
			}

			delete rule.lastIndex;
			set(removedRules, runtime_get(removedRules));
			set(rules, runtime_get(rules));
		}
	}

	function shiftRule(ruleIndex, targetIndex) {
		const rule = runtime_get(rules).splice(ruleIndex, 1)[0];

		runtime_get(rules).splice(targetIndex, 0, rule);
		set(rules, runtime_get(rules));
	}

	function toggleAllOpen() {
		const allOpen = isAllOpen(runtime_get(rules));

		runtime_get(rules).forEach((rule) => rule.open = !allOpen);
		set(rules, runtime_get(rules));
	}

	function isAllOpen(rules) {
		return rules.every((set) => set.open);
	}

	function ruleHasData(rule) {
		for (const cond of rule.conditions) {
			if (cond[0] > 0 || cond[0] === 0 && cond[1] && cond[1].length) {
				return true;
			}
		}

		return false;
	}

	legacy_pre_effect(() => (runtime_get(rules)), () => {
		mewzWcas.setTabIndicator('rules', runtime_get(rules).filter(ruleHasData).length);
	});

	legacy_pre_effect_reset();
	init();

	var div = MatchRules_svelte_root_2();
	let classes;
	var div_1 = child(div);
	var div_2 = child(div_1);
	var button = child(div_2);
	var text = only_child(button, true);
	var span = sibling(button, 2);

	hydration_reset(div_2);

	var div_3 = sibling(div_2, 2);
	var node = child(div_3);

	{
		var consequent = ($$anchor) => {
			var button_1 = MatchRules_svelte_root();

			template_effect(() => attributes_set_attribute(button_1, 'title', (runtime_get(data), runtime_untrack(() => runtime_get(data).i18n.restoreRule))));
			events_event('click', button_1, restoreRule);
			append($$anchor, button_1);
		};

		if_block(node, ($$render) => {
			if ((
				runtime_get(removedRules),
				runtime_untrack(() => runtime_get(removedRules).length)
			)) $$render(consequent);
		});
	}

	var button_2 = sibling(node, 2);
	var text_1 = only_child(button_2, true);

	hydration_reset(div_3);
	hydration_reset(div_1);

	var div_4 = sibling(div_1, 2);

	each(div_4, 7, () => runtime_get(rules), (rule) => rule, ($$anchor, rule, ruleIndex) => {
		{
			let $0 = derived_safe_equal(() => !runtime_get(dragging));

			MatchRule($$anchor, {
				get index() {
					return runtime_get(ruleIndex);
				},

				get draggable() {
					return runtime_get($0);
				},

				get ruleCount() {
					return (runtime_get(rules), runtime_untrack(() => runtime_get(rules).length));
				},

				get mounted() {
					return runtime_get(mounted);
				},

				set mounted($$value) {
					set(mounted, $$value);
				},

				get conditions() {
					return runtime_get(rule).conditions;
				},

				set conditions($$value) {
					(
						runtime_get(rule).conditions = $$value,
						invalidate_inner_signals(() => (runtime_get(rules)))
					);
				},

				get multiplier() {
					return runtime_get(rule).multiplier;
				},

				set multiplier($$value) {
					(
						runtime_get(rule).multiplier = $$value,
						invalidate_inner_signals(() => (runtime_get(rules)))
					);
				},

				get open() {
					return runtime_get(rule).open;
				},

				set open($$value) {
					(
						runtime_get(rule).open = $$value,
						invalidate_inner_signals(() => (runtime_get(rules)))
					);
				},
				$$events: { action: onRuleAction, dragging: onRuleDragging },
				$$legacy: true
			});
		}
	});

	hydration_reset(div_4);
	bind_this(div_4, ($$value) => set(rulesListEl, $$value), () => runtime_get(rulesListEl));

	var node_1 = sibling(div_4, 2);

	{
		var consequent_1 = ($$anchor) => {
			var input = MatchRules_svelte_root_1();

			append($$anchor, input);
		};

		if_block(node_1, ($$render) => {
			if (!runtime_get(changed)) $$render(consequent_1);
		});
	}

	hydration_reset(div);
	bind_this(div, ($$value) => set(container, $$value), () => runtime_get(container));

	template_effect(
		($0, $1) => {
			classes = set_class(div, 1, 'mewz-wcas-match-rules', null, classes, {
				dragging: runtime_get(dragging),
				released: runtime_get(dragging) && runtime_get(dragging).released
			});

			set_text(text, (runtime_get(data), runtime_untrack(() => runtime_get(data).i18n.newRule)));
			attributes_set_attribute(span, 'title', (runtime_get(data), runtime_untrack(() => runtime_get(data).i18n.newRuleTip)));
			set_class(button_2, 1, `button toggle-button ${$0 ?? ''}`);
			set_text(text_1, $1);
		},
		[
			() => (
				runtime_get(rules),
				runtime_untrack(() => isAllOpen(runtime_get(rules)) ? 'collapse' : 'expand')
			),

			() => (
				runtime_get(rules),
				runtime_get(data),
				runtime_untrack(() => isAllOpen(runtime_get(rules))
					? runtime_get(data).i18n.closeAll
					: runtime_get(data).i18n.expandAll)
			)
		]
	);

	events_event('click', button, () => newRule());
	events_event('click', button_2, toggleAllOpen);
	append($$anchor, div);
	pop();
}
;// ./admin/stock-edit/index.js






load();
header_actions_load();
tab_indicators_load();
mount(Components, {
  target: document.getElementById('components_panel'),
  props: {
    data: mewzWcas.components
  }
});
mount(MatchRules, {
  target: document.getElementById('rules_panel'),
  props: {
    data: mewzWcas.matchRules
  }
});
;
// extracted by mini-css-extract-plugin

/******/ })()
;