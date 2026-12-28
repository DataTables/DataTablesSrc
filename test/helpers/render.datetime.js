describe('Render - datetime - XSS', function () {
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
					title: 'Date',
					render:
						renderer ||
						DataTable.render.datetime('YYYY-MM-DD', 'DD/MM/YYYY')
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
	it('Escapes invalid date string containing XSS payload', function () {
		createTable(payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes valid ISO date string with trailing XSS payload', function () {
		createTable('2026-05-15' + payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes default (no-arg) datetime renderer with XSS string', function () {
		createTable(svgPayload, DataTable.render.datetime());
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array containing XSS payload', function () {
		createTable([payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles plain object safely', function () {
		createTable({ date: payload });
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
	it('Handles null, undefined, and invalid Date objects safely', function () {
		new DataTable('#example', {
			data: [
				[
					null,
					undefined,
					new Date('invalid'),
					new Date('2026-05-15T00:00:00Z')
				]
			],
			columns: [
				{ title: '1', render: DataTable.render.datetime() },
				{ title: '2', render: DataTable.render.datetime() },
				{ title: '3', render: DataTable.render.datetime() },
				{ title: '4', render: DataTable.render.datetime() }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(0);
	});
});

describe('Render - datetime with moment - XSS', function () {
	dt.libs({
		js: ['jquery', 'moment', 'datatables'],
		css: ['datatables']
	});

	const payload = '<img src="x" onerror="window.__dtXssTriggered = true">';
	const svgPayload = '<svg onload="window.__dtXssTriggered = true"></svg>';

	function createTable(cellValue, renderer) {
		return new DataTable('#example', {
			data: [[cellValue]],
			columns: [
				{
					title: 'Date',
					render:
						renderer ||
						DataTable.render.datetime('YYYY-MM-DD', 'DD/MM/YYYY')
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
	it('Escapes invalid date string containing XSS payload', function () {
		createTable(payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes valid ISO date string with trailing XSS payload', function () {
		createTable('2026-05-15' + payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes default (no-arg) datetime renderer with XSS string', function () {
		createTable(svgPayload, DataTable.render.datetime());
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array containing XSS payload', function () {
		createTable([payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles plain object safely', function () {
		createTable({ date: payload });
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
	it('Handles null, undefined, and invalid Date objects safely', function () {
		new DataTable('#example', {
			data: [
				[
					null,
					undefined,
					new Date('invalid'),
					new Date('2026-05-15T00:00:00Z')
				]
			],
			columns: [
				{ title: '1', render: DataTable.render.datetime() },
				{ title: '2', render: DataTable.render.datetime() },
				{ title: '3', render: DataTable.render.datetime() },
				{ title: '4', render: DataTable.render.datetime() }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(0);
	});
});


describe('Render - datetime with luxon - XSS', function () {
	dt.libs({
		js: ['jquery', 'luxon', 'datatables'],
		css: ['datatables']
	});

	const payload = '<img src="x" onerror="window.__dtXssTriggered = true">';
	const svgPayload = '<svg onload="window.__dtXssTriggered = true"></svg>';

	function createTable(cellValue, renderer) {
		return new DataTable('#example', {
			data: [[cellValue]],
			columns: [
				{
					title: 'Date',
					render:
						renderer ||
						DataTable.render.datetime('YYYY-MM-DD', 'DD/MM/YYYY')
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
	it('Escapes invalid date string containing XSS payload', function () {
		createTable(payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes valid ISO date string with trailing XSS payload', function () {
		createTable('2026-05-15' + payload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes default (no-arg) datetime renderer with XSS string', function () {
		createTable(svgPayload, DataTable.render.datetime());
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array containing XSS payload', function () {
		createTable([payload]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles plain object safely', function () {
		createTable({ date: payload });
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
	it('Handles null, undefined, and invalid Date objects safely', function () {
		new DataTable('#example', {
			data: [
				[
					null,
					undefined,
					new Date('invalid'),
					new Date('2026-05-15T00:00:00Z')
				]
			],
			columns: [
				{ title: '1', render: DataTable.render.datetime() },
				{ title: '2', render: DataTable.render.datetime() },
				{ title: '3', render: DataTable.render.datetime() },
				{ title: '4', render: DataTable.render.datetime() }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(0);
	});
});
