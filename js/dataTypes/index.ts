import ColumnModel from '../model/columns/settings';
import { ColumnRender } from '../model/interface';
import { Context } from '../model/settings';
import util from '../util';

/**
 * DataTables has a number of built in data types that it can automatically
 * detect and work with. This file defines the public (and internal) interface
 * used to define those data types.
 * 
 * The data type detection runs in sequence in a priority order. The built in
 * data types, and their priorities are (higher number == higher priority):
 *
 * string				1
 * string-utf8			2
 * html					5
 * html-utf8			6
 * date					10
 * html-num-fmt			20
 * html-num				21
 * num-fmt				22
 * num					23
 * dates...				30
 * datetime calls... 	31
 * boolean				40
 */

type DataTypeDetectFn = (
	data: any,
	context: Context
) => boolean | string | null;

type DataTypeDetectInitFn = (
	context: Context,
	col: ColumnModel,
	index: number
) => boolean | string | null;

export type DataTypeDetectStore = {
	oneOf?: DataTypeDetectFn;
	allOf: DataTypeDetectFn;
	init?: DataTypeDetectInitFn;
	priority?: number;
	name?: string;
};

export type DataTypeDetect = DataTypeDetectFn | DataTypeDetectStore;

type DataTypeSortFn = (dataA: any, dataB: any) => number;
type DataTypeSortPreFn = (data: any, settings: Context) => any;
type DataTypeOrder = {
	asc?: DataTypeSortFn;
	desc?: DataTypeSortFn;
	pre?: DataTypeSortPreFn;
};

type DataTypeSearchFn = (input: any) => any;

export interface DataType {
	autoRender: ColumnRender | null;
	className: string;
	detect: DataTypeDetect;
	order: DataTypeOrder;
	render: ColumnRender;
	search: DataTypeSearchFn;
}

export interface TypeStore {
	/** Auto render functions */
	autoRender: Record<string, any>;

	/** Automatic column class assignment */
	className: Record<string, string>;

	/** Type detection functions. */
	detect: DataTypeDetectStore[];

	/** Automatic renderer assignment */
	render: Record<string, any>; // TODO

	/** Type based search formatting. */
	search: Record<string, DataTypeSearchFn>;

	/** Type based ordering. */
	order: Record<string, DataTypeSortFn | DataTypeSortPreFn | undefined>;
}

export const store = {
	autoRender: {},
	className: {},
	detect: [],
	render: {},
	search: {},
	order: {}
} as TypeStore;

// Common function to remove new lines, strip HTML and diacritic control
export function filterString(stripHtml: boolean, normalize: boolean) {
	return function (str: any) {
		if (util.is.empty(str) || typeof str !== 'string') {
			return str;
		}

		str = str.replace(util.regex.reNewLines, ' ');

		if (stripHtml) {
			str = util.stripHtml(str);
		}

		if (normalize) {
			str = util.diacritics(str, false);
		}

		return str;
	};
}

// Get / set type
export function register(name: string): DataType;
export function register(
	name: string,
	prop: 'autoRender',
	render: any
): void;
export function register(
	name: string,
	prop: 'className',
	className: string
): void;
export function register(
	name: string,
	prop: 'detect',
	detect: DataTypeDetect
): void;
export function register(
	name: string,
	prop: 'order',
	order: DataTypeOrder
): void;
export function register(name: string, prop: 'render', render: any): void;
export function register(
	name: string,
	prop: 'search',
	search: DataTypeSearchFn
): void;
export function register(name: string, type: Partial<DataType>): void;

export function register(
	name: string,
	prop?: string | Partial<DataType>,
	val?: any
): any {
	if (!prop) {
		return {
			autoRender: store.autoRender[name],
			className: store.className[name],
			detect: store.detect.find(function (fn: any) {
				return fn._name === name;
			}),
			order: {
				pre: store.order[name + '-pre'],
				asc: store.order[name + '-asc'],
				desc: store.order[name + '-desc']
			},
			render: store.render[name],
			search: store.search[name]
		};
	}

	var setProp = function (
		prop2: 'autoRender' | 'className' | 'render' | 'search' | 'order',
		propVal: any
	) {
		store[prop2][name] = propVal;
	};
	var setDetect = function (detect: DataTypeDetect) {
		let detectVal: DataTypeDetectStore;

		if (typeof detect === 'function') {
			detectVal = {
				allOf: detect,
				name: name,
				priority: 100
			};
		}
		else {
			detectVal = {
				name: name,
				priority: 100,
				...detect
			};
		}
		
		var idx = store.detect.findIndex(item => item.name === name);

		if (idx === -1) {
			store.detect.unshift(detectVal);
		}
		else {
			store.detect.splice(idx, 1, detectVal);
		}

		// Sort based on the priority for the new data
		store.detect.sort((a, b) => {
			let priA = a.priority || 100;
			let priB = b.priority || 100;

			return priB - priA;
		});
	};
	var setOrder = function (obj: DataTypeOrder) {
		store.order[name + '-pre'] = obj.pre; // can be undefined
		store.order[name + '-asc'] = obj.asc; // can be undefined
		store.order[name + '-desc'] = obj.desc; // can be undefined
	};

	// prop is optional
	if (val === undefined) {
		val = prop;
		prop = undefined;
	}

	if (prop === 'autoRender') {
		setProp('autoRender', val);
	}
	else if (prop === 'className') {
		setProp('className', val);
	}
	else if (prop === 'detect') {
		setDetect(val);
	}
	else if (prop === 'order') {
		setOrder(val);
	}
	else if (prop === 'render') {
		setProp('render', val);
	}
	else if (prop === 'search') {
		setProp('search', val);
	}
	else if (!prop) {
		if (val.autoRender) {
			setProp('autoRender', val.autoRender);
		}

		if (val.className) {
			setProp('className', val.className);
		}

		if (val.detect !== undefined) {
			setDetect(val.detect);
		}

		if (val.order) {
			setOrder(val.order);
		}

		if (val.render !== undefined) {
			setProp('render', val.render);
		}

		if (val.search !== undefined) {
			setProp('search', val.search);
		}
	}
}

// Get a list of types
export function types() {
	return store.detect.map(function (detect: any) {
		return detect._name;
	});
}
