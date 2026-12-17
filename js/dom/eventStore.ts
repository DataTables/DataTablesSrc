import { WrappedHandler } from './interface';

/**
 * All wrapped event handlers are stored here, per element, so we can refer
 * back to them for removal. A `WeakMap` so that the handlers of an element
 * that is no longer referenced (e.g. removed from the document without `off()`)
 * can be garbage collected along with it, as they are with jQuery.
 */
const _eventStore = new WeakMap<EventTarget, WrappedHandler[]>();

/**
 * Get all event handlers that have been assigned to an element
 *
 * @param el Element
 * @returns Array of functions
 */
export function get(el: Element | Window | Document | EventTarget) {
	return _eventStore.get(el) || null;
}

/**
 * Store an event handler for an element (does not apply it)
 *
 * @param el Element
 * @param wrapper Function to set
 */
export function set(
	el: Element | Window | Document | EventTarget,
	wrapper: WrappedHandler
) {
	let store = _eventStore.get(el);

	if (store === undefined) {
		store = [];
		_eventStore.set(el, store);
	}

	store.push(wrapper);
}

/**
 * Remove an event handler from an element's store
 *
 * @param el Element
 * @param wrapper Function to set
 * @returns void
 */
export function remove(
	el: Element | Window | Document | EventTarget,
	wrapper: WrappedHandler
) {
	let store = get(el);

	if (!store) {
		return;
	}

	let idx = store.indexOf(wrapper);

	if (idx !== -1) {
		store.splice(idx, 1);
	}
}
