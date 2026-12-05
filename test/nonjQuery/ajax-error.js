describe('nonjQuery - Ajax processing after errors', function () {
	dt.libs({ js: ['datatables'], css: ['datatables'] });

	let table;
	let previousErrorMode;
	let requests;

	function setup() {
		previousErrorMode = DataTable.ext.errMode;
		DataTable.ext.errMode = 'none';
		requests = [];
		spyOn(DataTable.util, 'ajax').and.callFake(function (options) {
			let xhr = { readyState: 4 };
			requests.push({ options, xhr });
			return xhr;
		});
		let node = document.createElement('table');
		node.id = 'ajax-errors';
		node.innerHTML = '<thead><tr><th>Name</th></tr></thead>';
		document.body.appendChild(node);
		table = new DataTable(node, {
			serverSide: true,
			processing: true,
			ajax: '/requests'
		});
	}

	function processing() {
		return table.table().container().querySelector('.dt-processing').style.display;
	}

	afterEach(function () {
		if (table) {
			let node = table.table().node();
			table.destroy();
			node.remove();
			table = undefined;
			DataTable.ext.errMode = previousErrorMode;
		}
	});

	['error', 'parsererror', 'abort'].forEach(function (reason) {
		it('Clears processing after ' + reason, function () {
			setup();
			expect(processing()).toBe('block');
			requests[0].options.error(requests[0].xhr, reason);
			expect(table.settings()[0].doingDraw).toBe(false);
			expect(processing()).toBe('none');
		});
	});

	it('Allows the xhr handler to hide processing on failure', function () {
		setup();
		let displayInHandler;
		table.on('xhr', function () {
			table.processing(false);
			displayInHandler = processing();
		});
		requests[0].options.error(requests[0].xhr, 'error');
		expect(displayInHandler).toBe('none');
	});

	it('Can reload successfully after a failed request', function () {
		setup();
		requests[0].options.error(requests[0].xhr, 'error');
		expect(processing()).toBe('none');
		table.ajax.reload();
		expect(processing()).toBe('block');
		requests[1].options.success({
			draw: requests[1].options.data.draw,
			recordsTotal: 1,
			recordsFiltered: 1,
			data: [['Ada']]
		});
		expect(table.rows().count()).toBe(1);
		expect(processing()).toBe('none');
	});

	it('Keeps processing visible when an older request fails during a newer draw', function () {
		setup();
		table.ajax.reload();
		requests[0].options.error(requests[0].xhr, 'error');
		expect(table.settings()[0].doingDraw).toBe(true);
		expect(processing()).toBe('block');
		requests[1].options.error(requests[1].xhr, 'error');
		expect(processing()).toBe('none');
	});
});
