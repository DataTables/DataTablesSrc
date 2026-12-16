describe('nonjQuery - paging', function () {
	dt.libs({
		js: ['datatables'],
		css: ['datatables']
	});

	dt.html('basic');
	it('Keeps the focus on the paging button after a page change with the keyboard', function () {
		let table = new DataTable('#example');
		let button = document.querySelector('div.dt-paging button[data-dt-idx="1"]');

		button.focus();
		button.dispatchEvent(
			new KeyboardEvent('keypress', { bubbles: true, cancelable: true, key: 'Enter', keyCode: 13, which: 13 })
		);

		expect(table.page()).toBe(1);
		expect(document.activeElement.getAttribute('data-dt-idx')).toBe('1');
	});
});
