import { register, store as typeStore } from '.';
import { ColumnRenderFunction } from '../model/interface';
import util from '../util';

export type DateTimeRenderer = (d: any, type?: string) => ColumnRenderFunction;

/*
 * Public helper functions. These aren't used internally by DataTables, or
 * called by any of the options passed into DataTables, but they can be used
 * externally by developers working with DataTables. They are helper functions
 * to make working with DataTables a little bit easier.
 */

/**
 * Common logic for moment, luxon or a date action.
 *
 * Happens after __mldObj, so don't need to call `resolveWindowsLibs` again
 */
function __mld(
	dtLib: any,
	momentFn: string,
	luxonFn: string,
	dateFn: string,
	arg1?: any
) {
	if (__moment) {
		return dtLib[momentFn](arg1);
	}
	else if (__luxon) {
		return dtLib[luxonFn](arg1);
	}

	try {
		return dateFn ? dtLib[dateFn](arg1) : dtLib;
	}
	catch (e) {
		// noop
	}

	return '';
}

var __mlWarning = false;
var __luxon: any;
var __moment: any;

/**
 *
 */
function resolveWindowLibs() {
	__luxon = util.external('luxon');
	__moment = util.external('moment');
}

function __mldObj(d: string, format?: string | null, locale?: string) {
	var dt;

	resolveWindowLibs();

	if (__moment) {
		dt = __moment(d, format, locale, true);

		if (!dt.isValid()) {
			return null;
		}
	}
	else if (__luxon) {
		dt =
			format && typeof d === 'string'
				? __luxon.DateTime.fromFormat(d, format)
				: __luxon.DateTime.fromISO(d);

		if (!dt.isValid) {
			return null;
		}

		dt = dt.setLocale(locale);
	}
	else if (!format) {
		// No format given, must be ISO
		dt = new Date(d);
	}
	else {
		if (!__mlWarning) {
			alert(
				'DataTables warning: Formatted date without Moment.js or Luxon - https://datatables.net/tn/17'
			);
		}

		__mlWarning = true;
	}

	return dt;
}

// Wrapper for date, datetime and time which all operate the same way with the
// exception of the output string for auto locale support
function __mlHelper(localeString: string) {
	return function (
		from?: string | null,
		to?: string | null,
		locale?: string,
		def?: string
	): DateTimeRenderer {
		// Luxon and Moment support
		// Argument shifting
		if (arguments.length === 0) {
			locale = 'en';
			to = null; // means toLocaleString
			from = null; // means iso8601
		}
		else if (arguments.length === 1) {
			locale = 'en';
			to = from;
			from = null;
		}
		else if (arguments.length === 2) {
			locale = to as string;
			to = from;
			from = null;
		}

		var typeName = 'datetime' + (to ? '-' + to : '');

		// Add type detection and sorting specific to this date format - we need
		// to be able to identify date type columns as such, rather than as
		// numbers in extensions. Hence the need for this.
		if (!typeStore.order[typeName + '-pre']) {
			register(typeName, {
				detect: {
					allOf: function (d) {
						// The renderer will give the value to type detect as the
						// type!
						return d === typeName ? typeName : false;
					},
					priority: 30
				},
				order: {
					pre: function (d) {
						// The renderer gives us Moment, Luxon or Date objects
						// for the sorting, all of which have a `valueOf` which
						// gives milliseconds epoch
						return d.valueOf();
					}
				}
			});
		}

		if (!typeStore.className[typeName]) {
			typeStore.className[typeName] = 'dt-right';
		}

		return function (d: any, type?: string) {
			// Allow for a default value
			if (d === null || d === undefined) {
				if (def === '--now') {
					// We treat everything as UTC further down, so no changes
					// are made, as such need to get the local date / time as if
					// it were UTC
					var local = new Date();
					d = new Date(
						Date.UTC(
							local.getFullYear(),
							local.getMonth(),
							local.getDate(),
							local.getHours(),
							local.getMinutes(),
							local.getSeconds()
						)
					);
				}
				else {
					d = '';
				}
			}

			if (type === 'type') {
				// Typing uses the type name for fast matching
				return typeName;
			}

			if (d === '') {
				return type !== 'sort'
					? ''
					: __mldObj('0000-01-01 00:00:00', null, locale);
			}

			// Shortcut. If `from` and `to` are the same, we are using the
			// renderer to format for ordering, not display - its already in the
			// display format.
			if (
				to !== null &&
				from === to &&
				type !== 'sort' &&
				type !== 'type' &&
				!(d instanceof Date)
			) {
				return util.escapeHtml(d);
			}

			// Determine if there is a timezone. If there is, we want to reuse
			// it for the output, so the timezone doesn't change between the
			// input and output.
			let options: Intl.DateTimeFormatOptions = {};
			let tzMatch =
				typeof d === 'string' ? d.match(util.regex.isoTimezone) : null;

			if (tzMatch) {
				options.timeZone = tzMatch[1] === 'Z' ? 'UTC' : tzMatch[1];
			}

			// Get a Date object (Luxon, moment or Date)
			var dt = __mldObj(d, from, locale);

			if (dt === null) {
				return util.escapeHtml(d);
			}

			if (type === 'sort') {
				return dt;
			}

			var formatted =
				to === null
					? __mld(dt, 'toDate', 'toJSDate', '')[localeString](
							navigator.language,
							options
					  )
					: __mld(dt, 'format', 'toFormat', 'toISOString', to);

			// XSS protection
			return type === 'display' ? util.escapeHtml(formatted) : formatted;
		};
	};
}

export const dateRender = __mlHelper('toLocaleDateString');
export const dateTimeRender = __mlHelper('toLocaleString');
export const timeRender = __mlHelper('toLocaleTimeString');

/**
 * Register a date / time format for DataTables to use.
 *
 * @param format The date / time format to detect data in. Please refer to the
 *   Moment.js or Luxon document for the full list of tokens, depending on which
 *   of the two libraries you are using.
 * @param locale The locale to pass to Moment.js / Luxon.
 */
export function datetime(format: string, locale?: string) {
	var typeName = 'datetime-' + format;

	if (!locale) {
		locale = 'en';
	}

	if (!typeStore.order[typeName]) {
		register(typeName, {
			detect: {
				allOf: function (d) {
					var dt = __mldObj(d, format, locale);
					return d === '' || dt ? typeName : false;
				},
				priority: 31
			},
			order: {
				pre: function (d) {
					return __mldObj(d, format, locale) || 0;
				}
			}
		});
	}

	if (!typeStore.className[typeName]) {
		typeStore.className[typeName] = 'dt-right';
	}
}


register('date', {
	autoRender: dateRender(),
	className: 'dt-type-date',
	detect: {
		allOf: function (d) {
			// V8 tries _very_ hard to make a string passed into `Date.parse()`
			// valid, so we need to use a regex to restrict date formats. Use a
			// plug-in for anything other than ISO8601 style strings
			if (d && !(d instanceof Date) && !util.regex.reDate.test(d)) {
				return null;
			}
			var parsed = Date.parse(d);
			return (parsed !== null && !isNaN(parsed)) || util.is.empty(d);
		},
		oneOf: function (d) {
			// At least one entry must be a date or a string with a date
			return (
				d instanceof Date ||
				(typeof d === 'string' && util.regex.reDate.test(d))
			);
		},
		priority: 10
	},
	order: {
		pre: function (d) {
			var ts = Date.parse(d);
			return isNaN(ts) ? -Infinity : ts;
		}
	}
});
