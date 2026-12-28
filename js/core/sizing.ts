import { callbackFire } from '../api/support';
import Dom from '../dom';
import ext from '../ext/index';
import { Context } from '../model/settings';
import util from '../util';
import { adjustColumnSizing, columnsSumWidth, getColumns } from './columns';
import { getDisplay } from './draw';

let _sizingTemplate: HTMLTemplateElement | null = null;

/**
 * Recalculate the column widths, if needed (by a column having been
 * invalidated)
 *
 * @param settings DataTables settings object
 */
export function columnWidths(settings: Context) {
	if (settings.columns.map(c => c.wideStrings).includes(null)) {
		calculateColumnWidths(settings);
	}
}

/**
 * Calculate the width of columns for the table
 *
 * @param settings DataTables settings object
 */
export function calculateColumnWidths(settings: Context) {
	// Not interested in doing column width calculation if auto-width is disabled
	if (!settings.features.autoWidth) {
		return;
	}

	var table = settings.table,
		columns = settings.columns,
		scroll = settings.scroll,
		scrollY = scroll.y,
		scrollX = scroll.x,
		visibleColumns = getColumns(settings, 'visible'),
		tableWidthAttr = table.getAttribute('width'), // from DOM element
		tableContainer = table.parentElement!,
		i,
		j,
		column,
		columnIdx;

	var styleWidth = table.style.width;
	var containerWidth = wrapperWidth(settings);

	// Don't re-run for the same width as the last time
	if (containerWidth === settings.containerWidth) {
		return false;
	}

	settings.containerWidth = containerWidth;

	// If there is no width applied as a CSS style or as an attribute, we assume that
	// the width is intended to be 100%, which is usually is in CSS, but it is very
	// difficult to correctly parse the rules to get the final result.
	if (!styleWidth && !tableWidthAttr) {
		table.style.width = '100%';
		styleWidth = '100%';
	}

	if (styleWidth && styleWidth.indexOf('%') !== -1) {
		tableWidthAttr = styleWidth;
	}

	// Let plug-ins know that we are doing a recalc, in case they have changed any of the
	// visible columns their own way (e.g. Responsive uses display:none).
	callbackFire(
		settings,
		null,
		'column-calc',
		[{ visible: visibleColumns }],
		false
	);

	// Construct a worst case table with the widest, assign any user defined
	// widths, then insert it into  the DOM and allow the browser to do all
	// the hard work of calculating table widths
	var tmpTable = Dom.s(table.cloneNode())
		.css('visibility', 'hidden')
		.css('margin', '0')
		.attrRemove('id');

	// Clean up the table body
	tmpTable.append(Dom.c('tbody'));

	// Clone the table header and footer - we can't use the header / footer
	// from the cloned table, since if scrolling is active, the table's
	// real header and footer are contained in different table tags
	tmpTable
		.append(settings.thead.cloneNode(true))
		.append(settings.tfoot.cloneNode(true));

	// Remove any assigned widths from the footer (from scrolling)
	tmpTable.find('tfoot th, tfoot td').css('width', '');

	// Apply custom sizing to the cloned header
	tmpTable.find('thead th, thead td').each(cell => {
		// Get the `width` from the header layout
		var width = columnsSumWidth(settings, cell, true, false);

		if (width) {
			cell.style.width = width;

			// For scrollX we need to force the column width otherwise the
			// browser will collapse it. If this width is smaller than the
			// width the column requires, then it will have no effect
			if (scrollX) {
				cell.style.minWidth = width;

				Dom.s(cell).append(
					Dom.c('div').css({
						width: width,
						margin: '0',
						padding: '0',
						border: '0',
						height: '1px'
					})
				);
			}
		}
		else {
			cell.style.width = '';
		}
	});

	// Get the widest strings for each of the visible columns and add them to
	// our table to create a "worst case"
	var longestData: string[][] = [];

	for (i = 0; i < visibleColumns.length; i++) {
		longestData.push(getWideStrings(settings, visibleColumns[i]));
	}

	if (longestData.length) {
		for (i = 0; i < longestData[0].length; i++) {
			var tr = Dom.c('tr').appendTo(tmpTable.children('tbody'));

			for (j = 0; j < visibleColumns.length; j++) {
				columnIdx = visibleColumns[j];
				column = columns[columnIdx];

				var longest = longestData[j][i] || '';
				var autoClass = ext.type.className[column.type!];
				var padding = column.contentPadding || (scrollX ? '-' : '');
				var text = longest + padding;

				var cell = Dom.c('td')
					.classAdd(autoClass)
					.classAdd(column.className)
					.appendTo(tr);

				if (
					longest.indexOf('<') === -1 &&
					longest.indexOf('&') === -1
				) {
					cell.text(text);
				}
				else {
					cell.html(text);
				}
			}
		}
	}

	// Tidy the temporary table - remove name attributes so there aren't
	// duplicated in the dom (radio elements for example)
	tmpTable.find('[name]').attrRemove('name');

	// Table has been built, attach to the document so we can work with it.
	// A holding element is used, positioned at the top of the container
	// with minimal height, so it has no effect on if the container scrolls
	// or not. Otherwise it might trigger scrolling when it actually isn't
	// needed
	var holder = Dom.c('div')
		.css(
			scrollX || scrollY
				? {
						position: 'absolute',
						top: '0',
						left: '0',
						height: '1px',
						right: '0',
						overflow: 'hidden'
				  }
				: {}
		)
		.append(tmpTable)
		.appendTo(tableContainer);

	// When scrolling (X or Y) we want to set the width of the table as
	// appropriate. However, when not scrolling leave the table width as it
	// is. This results in slightly different, but I think correct behaviour
	if (scrollX) {
		tmpTable.css('width', 'auto').attrRemove('width');

		// If there is no width attribute or style, then allow the table to
		// collapse
		if (tmpTable.width() < tableContainer.clientWidth && tableWidthAttr) {
			tmpTable.width(tableContainer.clientWidth);
		}
	}
	else if (scrollY) {
		tmpTable.width(tableContainer.clientWidth);
	}
	else if (tableWidthAttr) {
		tmpTable.width(tableWidthAttr);
	}

	// Get the width of each column in the constructed table
	var total = 0;
	var bodyCells = tmpTable.find('tbody tr').eq(0).children();

	for (i = 0; i < visibleColumns.length; i++) {
		// Use getBounding for sub-pixel accuracy, which we then want to round
		// up!
		var bounding = bodyCells.get(i).getBoundingClientRect().width;

		// Total is tracked to remove any sub-pixel errors as the outerWidth
		// of the table might not equal the total given here
		total += bounding;

		// Width for each column to use
		columns[visibleColumns[i]].width = stringToCss(bounding);
	}

	table.style.width = stringToCss(total);

	// Finished with the table - ditch it
	holder.remove();

	// If there is a width attr, we want to attach an event listener which
	// allows the table sizing to automatically adjust when the window is
	// resized. Use the width attr rather than CSS, since we can't know if the
	// CSS is a relative value or absolute - DOM read is always px.
	if (tableWidthAttr) {
		table.style.width = stringToCss(tableWidthAttr);
	}

	if ((tableWidthAttr || scrollX) && !settings.reszEvt) {
		var resize = util.throttle(function () {
			var newWidth = wrapperWidth(settings);

			// Don't do it if destroying or the container width is 0
			if (!settings.destroying && newWidth !== 0) {
				adjustColumnSizing(settings);
			}
		});

		// For browsers that support it (~2020 onwards for wide support) we can watch for the
		// container changing width.
		if (window.ResizeObserver) {
			// This is a tricky beast - if the element is visible when `.observe()` is called,
			// then the callback is immediately run. Which we don't want. If the element isn't
			// visible, then it isn't run, but we want it to run when it is then made visible.
			// This flag allows the above to be satisfied.
			var first = Dom.s(settings.tableWrapper).isVisible();

			// Use an empty div to attach the observer so it isn't impacted by height changes
			var resizer = Dom.c('div')
				.css({
					width: '100%',
					height: '0'
				})
				.classAdd('dt-autosize')
				.appendTo(settings.tableWrapper);

			settings.resizeObserver = new ResizeObserver(function (e) {
				if (first) {
					first = false;
				}
				else {
					resize();
				}
			});

			settings.resizeObserver.observe(resizer.get(0));
		}
		else {
			// For old browsers, the best we can do is listen for a window
			// resize
			window.addEventListener('resize', resize);
			settings.windowResizeCb = resize; // For removal in `destroy`
		}

		settings.reszEvt = true;
	}
}

/**
 * Get the width of the DataTables wrapper element
 *
 * @param settings DataTables settings object
 * @returns Width
 */
function wrapperWidth(settings: Context): number {
	let wrapper = Dom.s(settings.tableWrapper);

	return wrapper.isVisible() ? wrapper.width() : 0;
}

/**
 * Get the widest strings for each column.
 *
 * It is very difficult to determine what the widest string actually is due to variable character
 * width and kerning. Doing an exact calculation with the DOM or even Canvas would kill performance
 * and this is a critical point, so we use two techniques to determine a collection of the longest
 * strings from the column, which will likely contain the widest strings:
 *
 * 1) Get the top three longest strings from the column
 * 2) Get the top three widest words (i.e. an unbreakable phrase)
 *
 * @param settings DataTables settings object
 * @param colIdx column of interest
 * @returns Array of the longest strings
 */
function getWideStrings(settings: Context, colIdx: number) {
	var column = settings.columns[colIdx];

	// Do we need to recalculate (i.e. was invalidated), or just use the cached
	// data? Recalculate if display based for the column.
	if (!column.wideStrings || column.widthCalc === 'display') {
		var allStrings: string[] = [];
		var collection: Array<{ str: string; len: number }> = [];
		let rows = settings.displayMaster;

		if (column.widthCalc === 'display') {
			rows = settings.display.slice(
				settings.displayStart,
				settings.displayStart + settings.pageLength
			);
		}

		// Create an array with the string information for the column
		for (var i = 0, len = rows.length; i < len; i++) {
			var rowIdx = rows[i];
			var data = getDisplay(settings, rowIdx, colIdx);

			var cellString =
				data && typeof data === 'object' && data.nodeType
					? data.innerHTML
					: data + '';

			// Strip hidden tags only for length estimation — don't mutate
			// cellString with regexes
			var forLength = cellString
				.replace(/<script[\s\S]*?<\/script(?:\s[^>]*)?>/gi, ' ')
				.replace(/<dialog[\s\S]*?<\/dialog(?:\s[^>]*)?>/gi, ' ')
				.replace(/<template[\s\S]*?<\/template(?:\s[^>]*)?>/gi, ' ');

			var noHtml = util.string
				.stripHtml(forLength, ' ')
				.replace(/&nbsp;/g, ' ');

			collection.push({
				str: cellString,
				len: noHtml.length
			});

			allStrings.push(noHtml);
		}

		// Order and then cut down to the size we need
		collection
			.sort(function (a, b) {
				return b.len - a.len;
			})
			.splice(3);

		// Only the top 3 candidates go through DOM-based sanitisation
		column.wideStrings = collection.map(function (item) {
			return sanitizeForSizing(item.str);
		});

		// Longest unbroken string
		const parts = allStrings.join(' ').split(' ');

		parts.sort(function (a, b) {
			return b.length - a.length;
		});

		if (parts.length) {
			column.wideStrings.push(util.escapeHtml(parts[0]));
		}

		if (parts.length > 1) {
			column.wideStrings.push(util.escapeHtml(parts[1]));
		}

		if (parts.length > 2) {
			column.wideStrings.push(util.escapeHtml(parts[2]));
		}
	}

	return column.wideStrings;
}

/**
 * Clean up an HTML string for column sizing
 *
 * @param html The string to clean up
 * @returns Cleaned string
 */
function sanitizeForSizing(data: string | Node): string {
	// DOM-sourced cell: clone and strip BEFORE reading innerHTML to prevent
	// XSS on read
	if (data && typeof data === 'object' && (data as Node).nodeType) {
		const clone = (data as Element).cloneNode(true) as Element;
	
		stripSizingNodes(clone);

		return clone.innerHTML;
	}

	const html = data + '';

	// Fast path: plain text without tags needs no DOM parsing
	if (html.indexOf('<') === -1) {
		return html;
	}

	if (!_sizingTemplate) {
		_sizingTemplate = document.createElement('template');
	}

	_sizingTemplate.innerHTML = html;
	stripSizingNodes(_sizingTemplate.content);

	const result = _sizingTemplate.innerHTML;

	// Release references to detached nodes
	_sizingTemplate.innerHTML = '';

	return result;
}

/**
 * Remove non-rendering elements from an node, in preparation for the column
 * width calculation table.
 *
 * @param root Node from which the elements should be removed
 */
function stripSizingNodes(root: ParentNode): void {
	// Remove hidden elements and XSS-prone containers (e.g. <svg><style>,
	// <noscript>)
	const hidden = root.querySelectorAll(
		'script, dialog, template, noscript, style'
	);

	for (let i = 0; i < hidden.length; i++) {
		hidden[i].remove();
	}

	const identified = root.querySelectorAll('[id], [name]');

	for (let i = 0; i < identified.length; i++) {
		identified[i].removeAttribute('id');
		identified[i].removeAttribute('name');
	}
}

/**
 * Append a CSS unit (only if required) to a string
 *
 * @param s Value to css-ify
 * @returns Value with css unit
 */
export function stringToCss(s: number | null | string) {
	if (s === null) {
		return '0px';
	}

	if (typeof s == 'number') {
		return s < 0 ? '0px' : s + 'px';
	}

	// Check it has a unit character already
	return s.match(/\d$/) ? s + 'px' : s;
}

/**
 * Re-insert the `col` elements for current visibility
 *
 * @param settings DT settings
 */
export function colGroup(settings: Context) {
	var cols = settings.columns;

	settings.colgroup.empty();

	for (var i = 0; i < cols.length; i++) {
		if (cols[i].visible) {
			settings.colgroup.append(cols[i].colEl);
		}
	}
}
