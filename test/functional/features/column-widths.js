describe('core - sizing / autoWidth - XSS', function () {
	dt.libs({
		js: ['jquery', 'datatables'],
		css: ['datatables']
	});

	// 1x1 valid GIF (triggers onload) and malformed data URI (triggers onerror without 404s)
	const pixel =
		'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
	const badImg = 'data:image/gif;base64,invalid';

	// Padding ensures the payload cell is among the longest visible strings in the column
	const padding =
		'and significantly more visible text than all other rows in this column';

	function wait(ms) {
		return new Promise(function (resolve) {
			setTimeout(resolve, ms || 80);
		});
	}

	function buildRows(payloadHtml) {
		return [['Ann'], ['Bob'], ['Carl'], ['Dora'], ['Emil'], [payloadHtml]];
	}

	beforeEach(function () {
		window.__dtXssTriggered = false;
	});

	afterEach(function () {
		delete window.__dtXssTriggered;
	});

	// --- id= and name= regex-splice vectors ---

	dt.html('empty_no_header');
	it('Does not execute XSS when id= regex splices DOMPurify-style HTML via data', async function () {
		const payload = `<img src="${pixel}" alt="id=">"" onload=window.__dtXssTriggered=true <i></i> ${padding}`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	dt.html('empty_no_header');
	it('Does not execute XSS when id= regex splices server-escaped DOM HTML', async function () {
		const escape = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
		const attackName = '"" onload=window.__dtXssTriggered=true id=';

		const rows = ['Ann', 'Bob', 'Carl', 'Dora', 'Emil']
			.map(
				name =>
					`<tr><td><a href="#"><img src="${pixel}" alt="${name}"> ${name}</a><br>Sales</td></tr>`
			)
			.join('');

		const attackRow =
			`<tr><td><a href="#"><img src="${pixel}" alt="${escape(
				attackName
			)}"> ` + `${escape(attackName)}</a><br>${padding}</td></tr>`;

		$('#example').html(
			`<thead><tr><th>Name</th></tr></thead><tbody>${rows}${attackRow}</tbody>`
		);

		new DataTable('#example');

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	dt.html('empty_no_header');
	it('Does not execute XSS when name= regex splices HTML', async function () {
		const payload = `<img src="${pixel}" alt="name=">"" onload=window.__dtXssTriggered=true <i></i> ${padding}`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	dt.html('empty_no_header');
	it('Does not execute XSS via uppercase or multiline id= / name= splice', async function () {
		const payload =
			`<img src="${pixel}" alt="ID=">\n"" onload=window.__dtXssTriggered=true ` +
			`<img src="${pixel}" alt="NAME=">\n"" onload=window.__dtXssTriggered=true <i></i> ${padding}`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	dt.html('empty_no_header');
	it('Does not allow id= regex splice to inject a new live img tag from an attribute', async function () {
		// Valid, inert HTML: the <img> lives inside data-a="...".
		// Stripping `id="> "` closes title=" at data-a=" and promotes <img> into live markup.
		const payload = `<span title="id="> " <b data-a="><img src=${badImg} onerror=window.__dtXssTriggered=true>">${padding}</b></span>`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	// --- <dialog>, <script>, and <template> regex-splice vectors ---

	dt.html('empty_no_header');
	it('Does not execute XSS when <dialog> stripping splices an attribute value', async function () {
		const payload = `<img src="${badImg}" title="<dialog"> A <dialog></dialog> " onerror=window.__dtXssTriggered=true <b>${padding}</b>`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	dt.html('empty_no_header');
	it('Does not execute XSS when <script> stripping splices an attribute value', async function () {
		const payload = `<img src="${badImg}" title="<script"> A <script type="text/plain"></script> " onerror=window.__dtXssTriggered=true <b>${padding}</b>`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	dt.html('empty_no_header');
	it('Does not execute XSS when <template> stripping splices an attribute value', async function () {
		const payload = `<img src="${badImg}" title="<template"> A <template></template> " onerror=window.__dtXssTriggered=true <b>${padding}</b>`;

		new DataTable('#example', {
			data: buildRows(payload),
			columns: [{ title: 'Comment' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	// --- Dynamic recalculation ---

	dt.html('empty_no_header');
	it('Does not execute XSS when columns.adjust() recalculates widths', async function () {
		const table = new DataTable('#example', {
			data: [['Short'], ['Row']],
			columns: [{ title: 'Comment' }]
		});

		const payload = `<img src="${pixel}" alt="id=">"" onload=window.__dtXssTriggered=true <i></i> ${padding}`;

		table.row.add([payload]).draw();
		table.columns.adjust();

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	// Related mXSS / re-parsing vectors in temporary sizing table
	dt.html('empty_no_header');
	it('Does not execute mXSS from inert markup inside noscript, textarea, or svg style', async function () {
		const noscriptPayload = `<noscript><img src="${badImg}" onerror="window.__dtXssTriggered = true"></noscript>${padding}`;
		const textareaPayload = `<textarea><img src="${badImg}" onerror="window.__dtXssTriggered = true"></textarea>${padding}`;
		const svgStylePayload = `<svg><style>&lt;img src="${badImg}" onerror="window.__dtXssTriggered = true"&gt;</style></svg>${padding}`;

		new DataTable('#example', {
			data: [[noscriptPayload], [textareaPayload], [svgStylePayload]],
			columns: [{ title: 'Markup' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});

	// Verify all test payloads are genuinely inert without autoWidth
	dt.html('empty_no_header');
	it('Control: payloads do not execute when autoWidth is disabled', async function () {
		const payloads = [
			`<img src="${pixel}" alt="id=">"" onload=window.__dtXssTriggered=true <i></i> ${padding}`,
			`<img src="${pixel}" alt="name=">"" onload=window.__dtXssTriggered=true <i></i> ${padding}`,
			`<img src="${pixel}" alt="ID=">\n"" onload=window.__dtXssTriggered=true <img src="${pixel}" alt="NAME=">\n"" onload=window.__dtXssTriggered=true <i></i> ${padding}`,
			`<span title="id="> " <b data-a="><img src=${badImg} onerror=window.__dtXssTriggered=true>">${padding}</b></span>`,
			`<img src="${badImg}" title="<dialog"> A <dialog></dialog> " onerror=window.__dtXssTriggered=true <b>${padding}</b>`,
			`<img src="${badImg}" title="<script"> A <script type="text/plain"></script> " onerror=window.__dtXssTriggered=true <b>${padding}</b>`,
			`<img src="${badImg}" title="<template"> A <template></template> " onerror=window.__dtXssTriggered=true <b>${padding}</b>`,
			`<noscript><img src="${badImg}" onerror="window.__dtXssTriggered = true"></noscript>${padding}`,
			`<textarea><img src="${badImg}" onerror="window.__dtXssTriggered = true"></textarea>${padding}`,
			`<svg><style>&lt;img src="${badImg}" onerror="window.__dtXssTriggered = true"&gt;</style></svg>${padding}`
		];

		new DataTable('#example', {
			autoWidth: false,
			data: payloads.map(function (p) {
				return [p];
			}),
			columns: [{ title: 'Control' }]
		});

		await wait();
		expect(window.__dtXssTriggered).toBe(false);
	});
});
