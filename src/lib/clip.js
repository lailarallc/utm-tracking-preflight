// Copy and download helpers. Both act only on the user's click; nothing is sent anywhere.
export async function copyText(text, fallbackEl) {
	try {
		await navigator.clipboard.writeText(text);
		return 'Copied.';
	} catch {
		// Clipboard API refused (permissions or an insecure context): select the text instead.
		if (fallbackEl) {
			const range = document.createRange();
			range.selectNodeContents(fallbackEl);
			const sel = window.getSelection();
			sel.removeAllRanges();
			sel.addRange(range);
		}
		return 'Copy was blocked. The text is selected; press Ctrl+C or Cmd+C.';
	}
}

export function downloadCsv(csv, filename) {
	const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}
