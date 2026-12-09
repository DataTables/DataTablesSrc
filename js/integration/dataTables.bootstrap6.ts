/*! DataTables Bootstrap 6 integration
 * © SpryMedia Ltd - datatables.net/license
 */

import DataTable from '../dataTable';

/* Set the defaults for DataTables initialisation */
DataTable.util.object.assignDeep(DataTable.defaults, {
	renderer: 'bootstrap'
});

/* Default class modification */
DataTable.util.object.assignDeep(DataTable.ext.classes, {
	container: 'dt-container dt-bootstrap6',
	search: {
		input: 'form-control form-control-sm'
	},
	length: {
		select: 'form-control form-control-sm'
	},
	processing: {
		container: 'dt-processing card'
	},
	layout: {
		row: 'row mt-3 justify-content-between',
		cell: 'md:d-flex justify-content-between align-items-center',
		tableCell: 'col-12',
		start: 'dt-layout-start md:col-auto me-auto',
		end: 'dt-layout-end md:col-auto ms-auto',
		full: 'dt-layout-full md:col'
	}
});

/* Bootstrap paging button renderer */
DataTable.ext.renderer.pagingButton.bootstrap = function (
	settings,
	buttonType,
	content,
	active,
	disabled
) {
	var btnClasses = ['dt-paging-button', 'page-item'];

	if (active) {
		btnClasses.push('active');
	}

	if (disabled) {
		btnClasses.push('disabled');
	}

	var li = DataTable.Dom.c('li').classAdd(btnClasses.join(' '));
	var a = DataTable.Dom
		.c('button')
		.classAdd('page-link')
		.attr('role', 'link')
		.attr('type', 'button')
		.html(content)
		.appendTo(li);

	return {
		display: li.get(0),
		clicker: a.get(0)
	};
};

DataTable.ext.renderer.pagingContainer.bootstrap = function (
	settings,
	buttonEls
) {
	return DataTable.Dom
		.c('ul')
		.classAdd('pagination')
		.append(buttonEls)
		.get(0);
};
