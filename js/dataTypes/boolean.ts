
import { register } from '.';
import { ColumnRenderFunction } from '../model/interface';

export type BooleanRenderer = ColumnRenderFunction;

export function booleanRender(
	t: string = '\u2713',
	f: string = '\u2717',
	n: string = ''
): BooleanRenderer {
	return (data: any) => {
		if (data === true || data === 't' || data === 'true' || data === '1') {
			return t;
		}
		else if (
			data === false ||
			data === 'f' ||
			data === 'false' ||
			data === '0'
		) {
			return f;
		}

		return n;
	};
}

register('bool', {
	autoRender: booleanRender(),
	className: 'dt-type-boolean',
	detect: {
		allOf: function (d, settings) {
			return d === true ||
				d === false ||
				d === 't' ||
				d === 'f' ||
				d === 'true' ||
				d === 'false' ||
				d === '1' ||
				d === '0' ||
				d === 1 ||
				d === 0 ||
				d === '' ||
				d === null
				? true
				: null;
		},
		priority: 40
	},
	order: {
		pre: d => {
			if (d === true || d === 't' || d === 'true' || d === '1') {
				return 1;
			}

			return 0;
		}
	}
});
