import { register } from '.';
import { ColumnRenderFunction } from '../model/interface';

export type BooleanRenderer = ColumnRenderFunction;

function isTruthy(d: any) {
	return d === true || d === 't' || d === 'true' || d === '1' || d === 1
		? true
		: false;
}

function isFalsy(d: any) {
	return d === false || d === 'f' || d === 'false' || d === '0'
		? true
		: false;
}

export function booleanRender(
	t: string = '\u2713',
	f: string = '\u2717',
	n: string = ''
): BooleanRenderer {
	return (data: any, type: string) => {
		if (type === 'display' || type === 'filter') {
			if (isTruthy(data)) {
				return t;
			}
			else if (isFalsy(data)) {
				return f;
			}

			return n;
		}

		return data;
	};
}

register('bool', {
	autoRender: booleanRender(),
	className: 'dt-type-boolean',
	detect: {
		allOf: function (d, settings) {
			return isTruthy(d) || isFalsy(d) || d === '' || d === null
				? true
				: null;
		},
		priority: 40
	},
	order: {
		pre: d => {
			if (d === null || d === '') {
				return 2;
			}
			else if (isTruthy(d)) {
				// true is given as 0 in the sorting order to have true values
				// at the top when asc ordering
				return 0;
			}

			return 1;
		}
	}
});
