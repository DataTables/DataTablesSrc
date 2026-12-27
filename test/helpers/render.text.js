describe('Render - text - XSS', function () {
	dt.libs({
		js: ['jquery', 'datatables'],
		css: ['datatables']
	});

	const payload = '<img src="x" onerror="window.__dtXssTriggered = true">';
	const svgPayload = '<svg onload="window.__dtXssTriggered = true"></svg>';
	const scriptPayload = '<script>window.__dtXssTriggered = true;</script>';

	function createTable(cellValue) {
		return new DataTable('#example', {
			data: [[cellValue]],
			columns: [
				{
					title: 'Col 1',
					render: DataTable.render.text()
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
	it('Escapes HTML string with img onerror payload', function () {
		createTable(payload);
		expectSafeCell();
		expect($('#example tbody td').text()).toBe(payload);
	});

	dt.html('empty_no_header');
	it('Escapes script and svg payloads', function () {
		createTable(scriptPayload + svgPayload);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes attribute-breakout strings', function () {
		createTable('">' + payload + '<"');
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes array containing XSS strings', function () {
		createTable([payload, 'safe']);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Escapes nested arrays containing XSS strings', function () {
		createTable([[svgPayload]]);
		expectSafeCell();
	});

	dt.html('empty_no_header');
	it('Handles plain object containing XSS values safely', function () {
		createTable({ a: payload });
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
	it('Handles null, undefined, numbers, and booleans without error', function () {
		new DataTable('#example', {
			data: [[null, undefined, 12345, true, NaN]],
			columns: [
				{ title: '1', render: DataTable.render.text() },
				{ title: '2', render: DataTable.render.text() },
				{ title: '3', render: DataTable.render.text() },
				{ title: '4', render: DataTable.render.text() },
				{ title: '5', render: DataTable.render.text() }
			]
		});

		expect(window.__dtXssTriggered).toBe(false);
		expect($('#example tbody td').children().length).toBe(5);
	});
});
