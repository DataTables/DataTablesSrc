export interface DomEvent extends Event {
	namespace: string;
	currentTarget: Element;
	delegateTarget: Element;
	relatedTarget: Element;
	result: any;
	_propagationStopper?: EventTarget;
	_args: unknown[];
	_originalStopPropagation: () => void;
}

export interface WrappedHandler extends EventListener {
	(e: DomEvent): any;
	delegateSelector: string | null;
	original: EventListener;
	one: boolean;
	type: string;
	namespaces: string[];
}
