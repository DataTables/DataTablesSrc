import { filterString, register } from '.';
import util from '../util';

export type TextRenderer = {
	display: (d: any) => string;
	filter: (d: any) => string;
};

var __diacriticSort = function (a: any, b: any) {
	a = a !== null && a !== undefined ? a.toString().toLowerCase() : '';
	b = b !== null && b !== undefined ? b.toString().toLowerCase() : '';

	// Checked for `navigator.languages` support in `oneOf` so this code can't execute in old
	// Safari and thus can disable this check
	// eslint-disable-next-line compat/compat
	return a.localeCompare(b, navigator.languages[0] || navigator.language, {
		numeric: true,
		ignorePunctuation: true
	});
};

var __diacriticHtmlSort = function (a: string, b: string) {
	a = util.stripHtml(a);
	b = util.stripHtml(b);

	return __diacriticSort(a, b);
};

export function textRender(): TextRenderer {
	return {
		display: util.escapeHtml,
		filter: util.escapeHtml
	};
}

register('string', {
	detect: {
		allOf: function () {
			return 'string';
		},
		priority: 1
	},
	order: {
		pre: function (a) {
			// This is a little complex, but faster than always calling toString,
			// http://jsperf.com/tostring-v-check
			return util.is.empty(a) && typeof a !== 'boolean'
				? ''
				: typeof a === 'string'
				? a.toLowerCase()
				: !a.toString
				? ''
				: a.toString();
		}
	},
	search: filterString(false, true)
});

register('string-utf8', {
	detect: {
		allOf: function () {
			return true;
		},
		oneOf: function (d) {
			// At least one data point must contain a non-ASCII character
			// This line will also check if navigator.languages is supported or not. If not (Safari 10.0-)
			// this data type won't be supported.
			// eslint-disable-next-line compat/compat
			return (
				!util.is.empty(d) &&
				navigator.languages &&
				typeof d === 'string' &&
				!!d.match(/[^\x00-\x7F]/)
			);
		},
		priority: 2
	},
	order: {
		asc: __diacriticSort,
		desc: function (a, b) {
			return __diacriticSort(a, b) * -1;
		}
	},
	search: filterString(false, true)
});

register('html', {
	detect: {
		allOf: function (d) {
			return (
				util.is.empty(d) ||
				(typeof d === 'string' && d.indexOf('<') !== -1)
			);
		},
		oneOf: function (d) {
			// At least one data point must contain a `<`
			return (
				!util.is.empty(d) &&
				typeof d === 'string' &&
				d.indexOf('<') !== -1
			);
		},
		priority: 5
	},
	order: {
		pre: function (a) {
			return util.is.empty(a)
				? ''
				: a.replace
				? util.stripHtml(a).trim().toLowerCase()
				: a + '';
		}
	},
	search: filterString(true, true)
});

register('html-utf8', {
	detect: {
		allOf: function (d) {
			return (
				util.is.empty(d) ||
				(typeof d === 'string' && d.indexOf('<') !== -1)
			);
		},
		oneOf: function (d) {
			// At least one data point must contain a `<` and a non-ASCII character
			// eslint-disable-next-line compat/compat
			return (
				navigator.languages &&
				!util.is.empty(d) &&
				typeof d === 'string' &&
				d.indexOf('<') !== -1 &&
				typeof d === 'string' &&
				!!d.match(/[^\x00-\x7F]/)
			);
		},
		priority: 6
	},
	order: {
		asc: __diacriticHtmlSort,
		desc: function (a, b) {
			return __diacriticHtmlSort(a, b) * -1;
		}
	},
	search: filterString(true, true)
});
