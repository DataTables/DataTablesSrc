import { booleanRender } from './boolean';
import { dateRender, dateTimeRender, timeRender } from './datetime';
import { numberRender } from './number';
import { textRender } from './text';

/**
 * Data rendering methods.
 */
export default {
	boolean: booleanRender,
	date: dateRender,
	datetime: dateTimeRender,
	time: timeRender,
	number: numberRender,
	text: textRender
};
