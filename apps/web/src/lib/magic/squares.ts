import { PUBLIC_SQUARE_BY_ORDER } from './publicData';

/** Normal magic square from /data/squares.json for orders 3..10. */
export function magicSquare(n: number): number[][] {
	const record = PUBLIC_SQUARE_BY_ORDER.get(n);
	if (!record) throw new Error('Order must be an integer between 3 and 10');
	return record.grid.map((row) => [...row]);
}

export function magicConstant(n: number): number {
	const record = PUBLIC_SQUARE_BY_ORDER.get(n);
	if (record) return record.magic_constant;
	return (n * (n * n + 1)) / 2;
}
