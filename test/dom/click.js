describe('dom - events - click', function () {
	dt.libs({
		js: ['datatables'],
		css: ['datatables']
	});

	dt.html('basic');

	// https://datatables.net/forums/discussion/82038
	it('stopPropagation does not error', function () {
		let onDoc = false;
		let handler1 = false;
		let handler2 = false;

		const table = new DataTable('#example');

		document.addEventListener('click', () => {
			onDoc = true;
		});

		table.on('click', 'tbody td', () => {
			handler1 = true;
		});
		table.on('click', 'tbody td', e => {
			handler2 = true;
			e.stopPropagation();
		});

		document.querySelector('#example tbody td').click();

		expect(handler1).toBe(true);
		expect(handler2).toBe(true);
		expect(onDoc).toBe(false);
	});

	dt.html('basic');

	it('stopPropagation does not stop events on the same element', function () {
		let handler1 = false;
		let handler2 = false;
		let handler3 = false;

		const table = new DataTable('#example');

		table.on('click', 'tbody tr', function (e) {
			handler1 = true;
			e.stopPropagation();
		});
		table.on('click', 'tbody tr', function (e) {
			handler2 = true;
		});
		table.on('click', 'tbody', function (e) {
			// this one won't trigger
			handler3 = true;
		});

		document.querySelector('#example tbody tr').click();

		expect(handler1).toBe(true);
		expect(handler2).toBe(true);
		expect(handler3).toBe(false);
	});

	dt.html('basic');

	it('stopImmediatePropagation WILL stop events on the same element', function () {
		let handler1 = false;
		let handler2 = false;
		let handler3 = false;

		const table = new DataTable('#example');

		table.on('click', 'tbody tr', function (e) {
			handler1 = true;
			e.stopImmediatePropagation();
		});
		table.on('click', 'tbody tr', function (e) {
			handler2 = true;
		});
		table.on('click', 'tbody', function (e) {;
			handler3 = true;
		});

		document.querySelector('#example tbody tr').click();

		expect(handler1).toBe(true);
		expect(handler2).toBe(false);
		expect(handler3).toBe(false);
	});

	dt.html('basic');

	it('no stop propagates up', function () {
		let handler1 = false;
		let handler2 = false;
		let handler3 = false;

		const table = new DataTable('#example');

		table.on('click', 'tbody tr', function (e) {
			handler1 = true;
		});
		table.on('click', 'tbody tr', function (e) {
			handler2 = true;
		});
		table.on('click', 'tbody', function (e) {;
			handler3 = true;
		});

		document.querySelector('#example tbody tr').click();

		expect(handler1).toBe(true);
		expect(handler2).toBe(true);
		expect(handler3).toBe(true);
	});
});
