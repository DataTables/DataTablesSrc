describe('boolean rendering helper', function () {
	let table;
	let data = [
		['a', 1, true],
		['b', 2, true],
		['c', 3, false],
		['d', 4, null],
		['e', 5, '']
	];
	let defaultTrue = '\u2713';
	let defaultFalse = '\u2717';
	let defaultEmpty = '';

	dt.libs({
		js: ['datatables'],
		css: ['datatables']
	});

	dt.html('no-columns');

	it('Boolean data type detected', () => {
		table = new DataTable('#test', {
			columns: [{ title: 'a' }, { title: 'b' }, { title: 'c' }],
			data
		});

		expect(table.column(0).type()).toBe('string');
		expect(table.column(1).type()).toBe('num');
		expect(table.column(2).type()).toBe('bool');
	});

	it('Class is applied', () => {
		expect(
			table.column(0).header().classList.contains('dt-type-boolean')
		).toBe(false);
		expect(
			table.column(1).header().classList.contains('dt-type-boolean')
		).toBe(false);
		expect(
			table.column(2).header().classList.contains('dt-type-boolean')
		).toBe(true);

		expect(
			table.cell(0, 0).node().classList.contains('dt-type-boolean')
		).toBe(false);
		expect(
			table.cell(0, 1).node().classList.contains('dt-type-boolean')
		).toBe(false);
		expect(
			table.cell(0, 2).node().classList.contains('dt-type-boolean')
		).toBe(true);
	});

	dt.html('no-columns');

	it('Rendering with defaults', () => {
		table = new DataTable('#test', {
			columns: [
				{ title: 'str' },
				{ title: 'num' },
				{ title: 'bool', render: DataTable.render.boolean() }
			],
			data
		});

		expect(table.cell(0, 2).node().textContent).toBe(defaultTrue);
		expect(table.cell(1, 2).node().textContent).toBe(defaultTrue);
		expect(table.cell(2, 2).node().textContent).toBe(defaultFalse);
		expect(table.cell(3, 2).node().textContent).toBe(defaultEmpty);
		expect(table.cell(4, 2).node().textContent).toBe(defaultEmpty);
	});

	dt.html('no-columns');

	it('Rendering with custom values', () => {
		table = new DataTable('#test', {
			columns: [
				{ title: 'str' },
				{ title: 'num' },
				{
					title: 'bool',
					render: DataTable.render.boolean('yes', 'no', 'maybe')
				}
			],
			data
		});

		expect(table.cell(0, 2).node().textContent).toBe('yes');
		expect(table.cell(1, 2).node().textContent).toBe('yes');
		expect(table.cell(2, 2).node().textContent).toBe('no');
		expect(table.cell(3, 2).node().textContent).toBe('maybe');
		expect(table.cell(4, 2).node().textContent).toBe('maybe');
	});
});

describe('Render - boolean - XSS', function () {
	dt.libs({
		js: ['jquery', 'datatables'],
		css: ['datatables']
	});

	const payload = '<img src="x" onerror="window.__dtXssTriggered = true">';
	const svgPayload = '<svg onload="window.__dtXssTriggered = true"></svg>';
	const scriptPayload = '<script>window.__dtXssTriggered = true;</script>';

	function createTable(cellValue, renderer) {
		return new DataTable('#example', {
			data: [[cellValue]],
			columns: [
				{
					title: 'Active',
					render: renderer || DataTable.render.boolean()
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
	it('Escapes non-boolean string containing img onerror payload', function () {
		createTable(payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes script and svg payloads', function () {
		createTable(scriptPayload + svgPayload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes boolean-like strings with appended XSS payloads', function () {
		new DataTable('#example', {
			data: [
				[
					'true' + payload,
					'false' + svgPayload,
					'1' + payload,
					'0' + svgPayload
				]
			],
			columns: [
				{ title: '1', render: DataTable.render.boolean() },
				{ title: '2', render: DataTable.render.boolean() },
				{ title: '3', render: DataTable.render.boolean() },
				{ title: '4', render: DataTable.render.boolean() }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(0);
	});

	dt.html('empty_no_header');
	it('Escapes array containing XSS payload', function () {
		createTable([payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array with boolean first element and XSS second element', function () {
		createTable([true, payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles plain object containing XSS values safely', function () {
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
	it('Escapes object with malicious valueOf()', function () {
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
	it('Handles function input safely', function () {
		createTable(function () {
			return payload;
		});
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles custom t, f, n display strings with XSS data safely', function () {
		createTable(payload, DataTable.render.boolean('Yes', 'No', 'N/A'));
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles standard boolean, nullish, and numeric values safely', function () {
		new DataTable('#example', {
			data: [[true, false, null, undefined, 1, 0, '']],
			columns: [
				{ title: '1', render: DataTable.render.boolean() },
				{ title: '2', render: DataTable.render.boolean() },
				{ title: '3', render: DataTable.render.boolean() },
				{ title: '4', render: DataTable.render.boolean() },
				{ title: '5', render: DataTable.render.boolean() },
				{ title: '6', render: DataTable.render.boolean() },
				{ title: '7', render: DataTable.render.boolean() }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(0);
	});
});
