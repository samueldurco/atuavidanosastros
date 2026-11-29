const storageKey = 'atvna:shop-postal-code';

export function formatShopPostalCode(value: string) {
	const postalCode = value.trim();
	if (!/^\d{5}-?\d{3}$/.test(postalCode)) return '';
	const digits = postalCode.replace('-', '');
	return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function readShopPostalCode() {
	try {
		return formatShopPostalCode(sessionStorage.getItem(storageKey) ?? '');
	} catch {
		return '';
	}
}

export function saveShopPostalCode(value: string) {
	try {
		const postalCode = formatShopPostalCode(value);
		if (postalCode) sessionStorage.setItem(storageKey, postalCode);
		else sessionStorage.removeItem(storageKey);
	} catch {
		// The CEP remains usable on the current page when storage is unavailable.
	}
}
