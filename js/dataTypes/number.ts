import { filterString, register } from '.';
import DataTable from '../dataTable';
import util from '../util';

var __thousands: string;
var __decimal: string;

function detectIntl() {
	let win = DataTable.use('win');

	// Based on locale, determine standard number formatting
	// Fallback for legacy browsers is US English
	__thousands = ',';
	__decimal = '.';

	if (win.Intl !== undefined) {
		try {
			var num = new Intl.NumberFormat().formatToParts(100000.1);

			for (var i = 0; i < num.length; i++) {
				if (num[i].type === 'group') {
					__thousands = num[i].value;
				}
				else if (num[i].type === 'decimal') {
					__decimal = num[i].value;
				}
			}
		} catch (e) {
			// noop
		}
	}
}

function numericReplace(
	d: string | number | null,
	decimalPlace: string,
	re1?: RegExp,
	re2?: RegExp
): number {
	if (d !== 0 && (!d || d === '-')) {
		return -Infinity;
	}

	if (typeof d === 'number' || typeof d === 'bigint') {
		return d;
	}

	// If a decimal place other than `.` is used, it needs to be given to the
	// function so we can detect it and replace with a `.` which is the only
	// decimal place JavaScript recognises - it is not locale aware.
	if (decimalPlace) {
		d = util.conv.numToDecimal(d, decimalPlace);
	}

	if (typeof d === 'string') {
		if (re1) {
			d = d.replace(re1, '');
		}

		if (re2) {
			d = d.replace(re2, '');
		}
	}

	return (d as any) * 1;
}

export type NumberRenderer = {
	display: (d: unknown) => unknown;
};

export function numberRender(
	thousands?: string | null,
	decimal?: string | null,
	precision?: number,
	prefix?: string,
	postfix?: string
): NumberRenderer {
	if (!__thousands && !__decimal) {
		detectIntl();
	}

	// Auto locale detection
	if (thousands === null || thousands === undefined) {
		thousands = __thousands;
	}

	if (decimal === null || decimal === undefined) {
		decimal = __decimal;
	}

	return {
		display: function (d: unknown) {
			if (typeof d !== 'number' && typeof d !== 'string') {
				return d;
			}

			if (d === '' || d === null) {
				return d;
			}

			var flo: any = typeof d === 'number' ? d : parseFloat(d);
			var negative = flo < 0 ? '-' : '';
			var abs = Math.abs(flo);

			// Scientific notation for large and small numbers
			if (abs >= 100000000000 || (abs < 0.0001 && abs !== 0)) {
				var exp = flo.toExponential(precision).split(/e\+?/);
				return exp[0] + ' x 10<sup>' + exp[1] + '</sup>';
			}

			// If NaN then there isn't much formatting that we can do - just
			// return immediately, escaping any HTML (this was supposed to
			// be a number after all)
			if (isNaN(flo)) {
				return util.escapeHtml(d);
			}

			flo = flo.toFixed(precision);

			var absPart = Math.abs(flo);
			var intPart = Math.abs(parseInt(flo, 10));
			var floatPart = precision
				? decimal + (absPart - intPart).toFixed(precision).substring(2)
				: '';

			// If zero, then can't have a negative prefix
			if (intPart === 0 && parseFloat(floatPart) === 0) {
				negative = '';
			}

			return (
				negative +
				(prefix || '') +
				intPart.toString().replace(/\B(?=(\d{3})+(?!\d))/g, thousands) +
				floatPart +
				(postfix || '')
			);
		}
	};
}

register('html-num-fmt', {
	className: 'dt-type-numeric',
	detect: {
		allOf: function (d, settings) {
			var decimal = settings.language.decimal;
			return util.is.htmlNum(d, decimal, true, true);
		},
		oneOf: function (d, settings) {
			// At least one data point must contain a numeric value
			var decimal = settings.language.decimal;
			return util.is.htmlNum(d, decimal, true, false);
		},
		priority: 20
	},
	order: {
		pre: function (d, s) {
			var dp = s.language.decimal;
			return numericReplace(
				d,
				dp,
				util.regex.reHtml,
				util.regex.reFormattedNumeric
			);
		}
	},
	search: filterString(true, true)
});

register('html-num', {
	className: 'dt-type-numeric',
	detect: {
		allOf: function (d, settings) {
			var decimal = settings.language.decimal;
			return util.is.htmlNum(d, decimal, false, true);
		},
		oneOf: function (d, settings) {
			// At least one data point must contain a numeric value
			var decimal = settings.language.decimal;
			return util.is.htmlNum(d, decimal, false, false);
		},
		priority: 21
	},
	order: {
		pre: function (d, s) {
			var dp = s.language.decimal;
			return numericReplace(d, dp, util.regex.reHtml);
		}
	},
	search: filterString(true, true)
});

register('num-fmt', {
	className: 'dt-type-numeric',
	detect: {
		allOf: function (d, settings) {
			var decimal = settings.language.decimal;
			return util.is.num(d, decimal, true, true);
		},
		oneOf: function (d, settings) {
			// At least one data point must contain a numeric value
			var decimal = settings.language.decimal;
			return util.is.num(d, decimal, true, false);
		},
		priority: 22
	},
	order: {
		pre: function (d, s) {
			var dp = s.language.decimal;
			return numericReplace(d, dp, util.regex.reFormattedNumeric);
		}
	}
});

register('num', {
	autoRender: numberRender,
	className: 'dt-type-numeric',
	detect: {
		allOf: function (d, settings) {
			var decimal = settings.language.decimal;
			return util.is.num(d, decimal, false, true);
		},
		oneOf: function (d, settings) {
			// At least one data point must contain a numeric value
			var decimal = settings.language.decimal;
			return util.is.num(d, decimal, false, false);
		},
		priority: 23
	},
	order: {
		pre: function (d, s) {
			var dp = s.language.decimal;
			return numericReplace(d, dp);
		}
	}
});
