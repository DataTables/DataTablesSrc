describe('number rendering helper', function () {
	var numberRenderer;

	dt.libs({
		js: ['jquery', 'datatables'],
		css: ['datatables']
	});

	dt.html('basic');

	it('Number renderer exists', function () {
		numberRenderer = $.fn.dataTable.render.number;

		expect(typeof numberRenderer).toBe('function');
	});

	it('Number renderer returns an object with a display property', function () {
		expect(typeof numberRenderer().display).toBe('function');
	});

	it('Simple use case - 1 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(1)).toBe('1');
	});

	it('Simple use case - 10 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(10)).toBe('10');
	});

	it('Simple use case - 100 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(100)).toBe('100');
	});

	it('Simple use case - 1000 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(1000)).toBe('1,000');
	});

	it('Simple use case - 10000 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(10000)).toBe('10,000');
	});

	it('Simple use case - 100000 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(100000)).toBe('100,000');
	});

	it('Simple use case - 1000000 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(1000000)).toBe('1,000,000');
	});

	it('Simple use case - 10000000 (thousands - comma)', function () {
		expect(numberRenderer(',', '.', 0).display(10000000)).toBe(
			'10,000,000'
		);
	});

	it('Simple use case - 1 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(1)).toBe('1');
	});

	it('Simple use case - 10 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(10)).toBe('10');
	});

	it('Simple use case - 100 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(100)).toBe('100');
	});

	it('Simple use case - 1000 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(1000)).toBe("1'000");
	});

	it('Simple use case - 10000 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(10000)).toBe("10'000");
	});

	it('Simple use case - 100000 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(100000)).toBe("100'000");
	});

	it('Simple use case - 1000000 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(1000000)).toBe("1'000'000");
	});

	it('Simple use case - 10000000 (thousands - apos)', function () {
		expect(numberRenderer("'", '.', 0).display(10000000)).toBe(
			"10'000'000"
		);
	});

	it('Simple use case - 1 (decimal)', function () {
		expect(numberRenderer(',', '.', 0).display(1)).toBe('1');
	});

	it('Simple use case - 0.5 (decimal - float)', function () {
		expect(numberRenderer(',', '.', 1).display(0.5)).toBe('0.5');
	});

	it('Simple use case - 1000.5 (decimal + thous)', function () {
		expect(numberRenderer(',', '.', 1).display(1000.5)).toBe('1,000.5');
	});

	it('Simple use case - 1000 (decimal - no thous)', function () {
		expect(numberRenderer('', ',', 1).display(1000)).toBe('1000,0');
	});

	it('Simple use case - 1000 (decimal - euro)', function () {
		expect(numberRenderer('.', ',', 1).display(1000)).toBe('1.000,0');
	});

	it('Precision - 0 dp - round down', function () {
		expect(numberRenderer(',', '.', 0).display(3.141592)).toBe('3');
	});

	it('Precision - 0 dp - round up', function () {
		expect(numberRenderer(',', '.', 0).display(0.9998606)).toBe('1');
	});

	it('Precision - 1 dp - round down', function () {
		expect(numberRenderer(',', '.', 1).display(3.141592)).toBe('3.1');
	});

	it('Precision - 1 dp - round up', function () {
		expect(numberRenderer(',', '.', 1).display(0.9998606)).toBe('1.0');
	});

	it('Precision - 2 dp - round down', function () {
		expect(numberRenderer(',', '.', 2).display(3.141592)).toBe('3.14');
	});

	it('Precision - 2 dp - round up', function () {
		expect(numberRenderer(',', '.', 2).display(0.9998606)).toBe('1.00');
	});

	it('Precision - 3 dp - round down', function () {
		expect(numberRenderer(',', '.', 3).display(3.141111)).toBe('3.141');
	});

	it('Precision - 3 dp - round up', function () {
		expect(numberRenderer(',', '.', 3).display(0.9998606)).toBe('1.000');
	});

	it('Precision - 4 dp - round down', function () {
		expect(numberRenderer(',', '.', 4).display(3.141111)).toBe('3.1411');
	});

	it('Precision - 4 dp - round up', function () {
		expect(numberRenderer(',', '.', 4).display(0.9998606)).toBe('0.9999');
	});

	it('Precision - 4 dp - thous', function () {
		expect(numberRenderer(',', '.', 4).display(1003.141111)).toBe(
			'1,003.1411'
		);
	});

	it('Prefix - single char - 1', function () {
		expect(numberRenderer(',', '.', 0, '$').display(1)).toBe('$1');
	});

	it('Prefix - single char - 1050.5', function () {
		expect(numberRenderer(',', '.', 1, '$').display(1050.5)).toBe(
			'$1,050.5'
		);
	});

	it('Prefix - multi char - 1', function () {
		expect(numberRenderer(',', '.', 0, 'test').display(1)).toBe('test1');
	});

	it('Prefix - multi char - 1050.5', function () {
		expect(numberRenderer(',', '.', 1, 'bob').display(1050.5)).toBe(
			'bob1,050.5'
		);
	});

	it('Postfix - single char - 1', function () {
		expect(numberRenderer(',', '.', 0, '', 'c').display(1)).toBe('1c');
	});

	it('Postfix - single char - 1050.5', function () {
		expect(numberRenderer(',', '.', 1, '', 'c').display(1050.5)).toBe(
			'1,050.5c'
		);
	});

	it('Postfix - multi char - 1', function () {
		expect(numberRenderer(',', '.', 0, '', 'frank').display(1)).toBe(
			'1frank'
		);
	});

	it('Postfix - multi char - 1050.5', function () {
		expect(numberRenderer(',', '.', 1, '', 'fred').display(1050.5)).toBe(
			'1,050.5fred'
		);
	});

	it('Prefix and postfix - single char - 1', function () {
		expect(numberRenderer(',', '.', 0, '$', 'c').display(1)).toBe('$1c');
	});

	it('Prefix and postfix - single char - 1050.5', function () {
		expect(numberRenderer(',', '.', 1, '$', 'c').display(1050.5)).toBe(
			'$1,050.5c'
		);
	});

	it('Prefix and postfix - multi char - 1', function () {
		expect(numberRenderer(',', '.', 0, 'frances', 'fiona').display(1)).toBe(
			'frances1fiona'
		);
	});

	it('Prefix and postfix - multi char - 1050.5', function () {
		expect(
			numberRenderer(',', '.', 1, 'fabia', 'fable').display(1050.5)
		).toBe('fabia1,050.5fable');
	});

	it('Non-numeric data is not renderer', function () {
		expect(numberRenderer(',', '.', 1, 'a', 'b').display('fiona')).toBe(
			'fiona'
		);
	});

	it('Non-numeric HTML data is escaped', function () {
		expect(
			numberRenderer(',', '.', 1, 'a', 'b').display('<span>1</span>')
		).toBe('&lt;span&gt;1&lt;/span&gt;');
	});

	it('Positive number', function () {
		expect(numberRenderer(null, null, 2).display(123.4)).toBe('123.40');
	});

	it('Positive string', function () {
		expect(numberRenderer(null, null, 2).display('123.4')).toBe('123.40');
	});

	it('Negative number', function () {
		expect(numberRenderer(null, null, 2).display(-123.4)).toBe('-123.40');
	});

	it('Negative string', function () {
		expect(numberRenderer(null, null, 2).display('-123.4')).toBe('-123.40');
	});

	it('Negative string', function () {
		expect(numberRenderer(null, null, 2).display('-123.4')).toBe('-123.40');
	});

	it('Negative with decimal - number', function () {
		expect(numberRenderer(null, '>', 2).display(-123.4)).toBe('-123>40');
	});

	it('Negative with decimal - string', function () {
		expect(numberRenderer(null, '>', 2).display('-123.4')).toBe('-123>40');
	});
});

describe('Render - number - XSS', function () {
	dt.libs({
		js: ['jquery', 'datatables'],
		css: ['datatables']
	});

	const payload = '<img src="x" onerror="window.__dtXssTriggered = true">';
	const svgPayload = '<svg onload="window.__dtXssTriggered = true"></svg>';

	function createTable(cellValue, renderer) {
		return new DataTable('#example', {
			data: [[cellValue]],
			columns: [
				{
					title: 'Amount',
					render:
						renderer || DataTable.render.number(',', '.', 2, '$')
				}
			]
		});
	}

	function expectSafeCell() {
		const cell = document.querySelector('#example tbody td');
		expect(window.__dtXssTriggered).toBe(false);
		expect(cell.children.length).toBe(0);
	}

	beforeEach(function () {
		window.__dtXssTriggered = false;
	});

	afterEach(function () {
		delete window.__dtXssTriggered;
	});

	dt.html('empty_no_header');
	it('Escapes non-numeric string containing XSS payload', function () {
		createTable(payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes numeric string with trailing XSS payload', function () {
		createTable('1234.56' + payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes numeric string with leading XSS payload', function () {
		createTable(svgPayload + '1234.56');
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array containing XSS payload', function () {
		createTable([payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array with numeric first element and XSS second element', function () {
		createTable([1234, payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles plain object safely', function () {
		createTable({ value: payload });
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes object with malicious toString()', function () {
		createTable({
			toString: function () {
				return payload;
			}
		});
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes object with malicious valueOf() returning XSS string', function () {
		createTable({
			valueOf: function () {
				return payload;
			}
		});
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes object with malicious Symbol.toPrimitive', function () {
		createTable({
			[Symbol.toPrimitive]: function () {
				return payload;
			}
		});
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles null, undefined, NaN, and Infinity safely', function () {
		new DataTable('#example', {
			data: [[null, undefined, NaN, Infinity]],
			columns: [
				{ title: '1', render: DataTable.render.number(',', '.', 2) },
				{ title: '2', render: DataTable.render.number(',', '.', 2) },
				{ title: '3', render: DataTable.render.number(',', '.', 2) },
				{ title: '4', render: DataTable.render.number(',', '.', 2) }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(0);
	});
});

describe('Render - number - options object', function () {
	dt.libs({
		js: ['jquery', 'datatables'],
		css: ['datatables']
	});

	function createTable(values, options) {
		return new DataTable('#example', {
			order: [],
			data: values.map(function (v) {
				return [v];
			}),
			columns: [
				{
					title: 'Number',
					render: DataTable.render.number(options)
				}
			]
		});
	}

	function cellText(rowIdx) {
		return $('#example tbody tr').eq(rowIdx).find('td').text();
	}

	// --- Defaults ---

	dt.html('empty_no_header');
	it('Accepts an empty options object using defaults', function () {
		createTable([1234.56, -1234.56, 0], {});

		expect(cellText(0)).toBe('1,235');
		expect(cellText(1)).toBe('-1,235');
		expect(cellText(2)).toBe('0');
	});

	// --- thousands & decimal ---

	dt.html('empty_no_header');
	it('Applies custom thousands and decimal separators', function () {
		createTable([1234567.89, 1000.5], {
			thousands: '.',
			decimal: ',',
			precision: 2
		});

		expect(cellText(0)).toBe('1.234.567,89');
		expect(cellText(1)).toBe('1.000,50');
	});

	dt.html('empty_no_header');
	it('Allows empty string for thousands separator', function () {
		createTable([1234567.89], {
			thousands: '',
			decimal: '.',
			precision: 2
		});

		expect(cellText(0)).toBe('1234567.89');
	});

	dt.html('empty_no_header');
	it('Uses locale separators when thousands and decimal are null', function () {
		// Derive expected locale characters dynamically so the test passes in any environment
		const parts = new Intl.NumberFormat().formatToParts(1234.5);
		const localeThousands =
			parts.find(p => p.type === 'group')?.value ?? '';
		const localeDecimal =
			parts.find(p => p.type === 'decimal')?.value ?? '.';

		createTable([1234.56], {
			thousands: null,
			decimal: null,
			precision: 2
		});

		expect(cellText(0)).toBe(`1${localeThousands}234${localeDecimal}56`);
	});

	// --- precision ---

	dt.html('empty_no_header');
	it('Rounds and pads according to precision', function () {
		createTable([1234.567, 1234.564, 1234, 1234.5], {
			thousands: ',',
			decimal: '.',
			precision: 2
		});

		expect(cellText(0)).toBe('1,234.57');
		expect(cellText(1)).toBe('1,234.56');
		expect(cellText(2)).toBe('1,234.00');
		expect(cellText(3)).toBe('1,234.50');
	});

	dt.html('empty_no_header');
	it('Rounds to integer when precision is 0', function () {
		createTable([1234.6, 1234.4, -1234.6], {
			thousands: ',',
			decimal: '.',
			precision: 0
		});

		expect(cellText(0)).toBe('1,235');
		expect(cellText(1)).toBe('1,234');
		expect(cellText(2)).toBe('-1,235');
	});

	// --- prefix & postfix ---

	dt.html('empty_no_header');
	it('Adds prefix and postfix strings', function () {
		createTable([1234.5, -1234.5], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			prefix: '$',
			postfix: ' USD'
		});

		expect(cellText(0)).toBe('$1,234.50 USD');
		expect(cellText(1)).toBe('-$1,234.50 USD');
	});

	// --- brackets ---

	dt.html('empty_no_header');
	it('Displays negative numbers in parentheses when brackets is true', function () {
		createTable([-1234.56, 1234.56, 0], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			brackets: true
		});

		expect(cellText(0)).toBe('(1,234.56)');
		expect(cellText(1)).toBe('1,234.56');
		expect(cellText(2)).toBe('0.00');
	});

	dt.html('empty_no_header');
	it('Displays standard minus sign when brackets is false', function () {
		createTable([-1234.56], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			brackets: false
		});

		expect(cellText(0)).toBe('-1,234.56');
	});

	dt.html('empty_no_header');
	it('Combines brackets with prefix and postfix', function () {
		createTable([-1234.56, 1234.56], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			prefix: '$',
			postfix: ' USD',
			brackets: true
		});

		expect(cellText(0)).toBe('($1,234.56 USD)');
		expect(cellText(1)).toBe('$1,234.56 USD');
	});

	// --- exp ---

	dt.html('empty_no_header');
	it('Always uses scientific notation when exp is true', function () {
		createTable([1234.56, 0.0045, -9876], {
			decimal: '.',
			precision: 2,
			exp: true
		});

		expect(cellText(0)).toBe('1.23 x 103');
		expect(cellText(1)).toBe('4.50 x 10-3');
		expect(cellText(2)).toBe('-9.88 x 103');
	});

	dt.html('empty_no_header');
	it('Never uses scientific notation when exp is false', function () {
		createTable([1000000000, 0.000001], {
			thousands: ',',
			decimal: '.',
			precision: 6,
			exp: false
		});

		expect(cellText(0)).toBe('1,000,000,000.000000');
		expect(cellText(1)).toBe('0.000001');
	});

	dt.html('empty_no_header');
	it('Uses scientific notation only outside [min, max] thresholds', function () {
		createTable([0.0005, 0.001, 500, 99999, 100000, 500000], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			exp: [0.001, 100000]
		});

		// Below lower threshold -> exp
		expect(cellText(0)).toBe('5.00 x 10-4');
		// At / inside thresholds -> standard
		expect(cellText(1)).toBe('0.00');
		expect(cellText(2)).toBe('500.00');
		expect(cellText(3)).toBe('99,999.00');
		expect(cellText(4)).toBe('1.00 x 105');
		// Above upper threshold -> exp
		expect(cellText(5)).toBe('5.00 x 105');
	});

	dt.html('empty_no_header');
	it('Applies exp [min, max] thresholds to negative numbers by magnitude', function () {
		createTable([-0.0005, -500, -500000], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			exp: [0.001, 100000]
		});

		expect(cellText(0)).toBe('-5.00 x 10-4');
		expect(cellText(1)).toBe('-500.00');
		expect(cellText(2)).toBe('-5.00 x 105');
	});

	dt.html('empty_no_header');
	it('Combines exp with brackets, prefix, and postfix', function () {
		createTable([-500000], {
			decimal: '.',
			precision: 2,
			prefix: '$',
			postfix: ' USD',
			brackets: true,
			exp: true
		});

		expect(cellText(0)).toBe('($5.00 x 105 USD)');
	});

	// --- Edge cases & safety ---

	dt.html('empty_no_header');
	it('Handles numeric strings, null, undefined, and non-numeric values safely', function () {
		const xss = '<img src="x" onerror="window.__dtXssTriggered = true">';
		window.__dtXssTriggered = false;

		createTable(['1234.56', null, undefined, 'not a number', xss], {
			thousands: ',',
			decimal: '.',
			precision: 2,
			prefix: '$',
			brackets: true
		});

		expect(cellText(0)).toBe('$1,234.56');
		expect(cellText(1)).toBe('');
		expect(cellText(2)).toBe('');
		expect(cellText(3)).toBe('not a number');
		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody tr').eq(4).find('td').children().length).toBe(
			0
		);

		delete window.__dtXssTriggered;
	});
});
