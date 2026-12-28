import { filterString, register } from '.';
import util from '../util';

export type NumberRenderer = {
	display: (d: unknown) => unknown;
};

export interface NumberRendererOptions {
	/**
	 * Display negative numbers with parentheses (i.e. accountancy style)
	 */
	brackets?: boolean;

	/**
	 * Decimal character. When `null` the auto-locale character will be used.
	 */
	decimal?: string | null;

	/**
	 * Allow scientific notation to be used for large and small numbers. If
	 * `false` exp will not be used, if `true` it will always be used. If an
	 * array, the first number is when the exp will be used, while the second is
	 * the highest before exp is used.
	 */
	exp?: boolean | [number, number];

	/**
	 * Precision of the number. Can be used for rounding.
	 */
	precision?: number;

	/**
	 * String to show before the number. This is often a currency character, but
	 * it can be any string.
	 */
	prefix?: string;

	/**
	 * String to show after the number.
	 */
	postfix?: string;

	/**
	 * Thousands separator. When `null` the auto-locale character will be used.
	 */
	thousands?: string | null;
}

var __thousands: string;
var __decimal: string;

function detectIntl() {
	let win = util.external('win');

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

export function numberRender(
	thousands?: string | null | NumberRendererOptions,
	decimal?: string | null,
	precision?: number,
	prefix?: string,
	postfix?: string
): NumberRenderer {
	if (!__thousands && !__decimal) {
		detectIntl();
	}

	let opts: NumberRendererOptions = {
		brackets: false,
		decimal: null,
		exp: [0.0001, 100000000000],
		precision: undefined,
		prefix: '',
		postfix: '',
		thousands: null
	};

	if (util.is.plainObject(thousands)) {
		// New style object based options
		util.object.assign(opts, thousands);
	}
	else {
		// Old style arguments, mapped to the new object
		if (thousands !== undefined) {
			opts.thousands = thousands;
		}

		if (decimal !== undefined) {
			opts.decimal = decimal;
		}

		if (precision !== undefined) {
			opts.precision = precision;
		}

		if (prefix !== undefined) {
			opts.prefix = prefix;
		}

		if (postfix !== undefined) {
			opts.postfix = postfix;
		}
	}

	// Auto locale detection
	if (opts.thousands === null || opts.thousands === undefined) {
		opts.thousands = __thousands;
	}

	if (opts.decimal === null || opts.decimal === undefined) {
		opts.decimal = __decimal;
	}

	return {
		display: function (d: unknown) {
			if (typeof d !== 'number' && typeof d !== 'string') {
				return util.escapeHtml(d);
			}

			if (d === '' || d === null || d === Infinity) {
				return d;
			}

			let flo: any = typeof d === 'number' ? d : parseFloat(d);
			let negative = flo < 0;
			let abs = Math.abs(flo);
			let display = '';

			// If NaN then there isn't much formatting that we can do - just
			// return immediately, escaping any HTML (this was supposed to
			// be a number after all)
			if (isNaN(flo)) {
				return util.escapeHtml(d);
			}

			// Scientific notation for large and small numbers
			if (
				opts.exp === true ||
				(util.is.arrayLike(opts.exp) &&
					(abs >= opts.exp[1] || (abs < opts.exp[0] && abs !== 0)))
			) {
				let exp = abs.toExponential(opts.precision).split(/e\+?/);

				display = exp[0] + ' x 10<sup>' + exp[1] + '</sup>';
			}
			else {
				flo = flo.toFixed(opts.precision);

				let absPart = Math.abs(flo);
				let intPart = Math.abs(parseInt(flo, 10));
				let floatPart = opts.precision
					? opts.decimal +
					  (absPart - intPart).toFixed(opts.precision).substring(2)
					: '';

				// If zero, then can't have a negative prefix
				if (intPart === 0 && parseFloat(floatPart) === 0) {
					negative = false;
				}

				display =
					intPart
						.toString()
						.replace(/\B(?=(\d{3})+(?!\d))/g, opts.thousands!) +
					floatPart;
			}

			display = (opts.prefix || '') + display + (opts.postfix || '');

			if (negative) {
				return opts.brackets ? '(' + display + ')' : '-' + display;
			}

			return display;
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
	autoRender: numberRender(),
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
