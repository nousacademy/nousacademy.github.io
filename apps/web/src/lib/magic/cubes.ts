export const MAGIC_CUBE_ORDERS = [1, 2, 3, 4, 5, 6] as const;
export type MagicCubeOrder = (typeof MAGIC_CUBE_ORDERS)[number];

/** cube[z][y][x] — z layers front→back, y rows top→bottom, x columns left→right. */
export type MagicCube = number[][][];

export type CubeFaceName = 'top' | 'left' | 'front' | 'right' | 'bottom' | 'back';
export type CubeFaces = Record<CubeFaceName, number[][]>;

/**
 * Auxiliary order-6 Trenkler cube: six 6×6 layers using digits 0–7.
 * Every 2×2×2 block contains 0–7 once, and every row, column, pillar, and
 * space diagonal sums to 21 — so it supplies the high digit for order 6.
 */
const AUX_ORDER_6: number[][][] = [
	[
		[0, 5, 5, 0, 6, 5],
		[3, 6, 3, 6, 3, 0],
		[3, 5, 5, 0, 3, 5],
		[6, 0, 3, 6, 6, 0],
		[6, 0, 0, 6, 3, 6],
		[3, 5, 5, 3, 0, 5]
	],
	[
		[7, 2, 2, 7, 1, 2],
		[4, 1, 4, 1, 4, 7],
		[4, 2, 2, 7, 4, 2],
		[1, 7, 4, 1, 1, 7],
		[1, 7, 7, 1, 4, 1],
		[4, 2, 2, 4, 7, 2]
	],
	[
		[0, 5, 5, 6, 0, 5],
		[3, 6, 0, 3, 3, 6],
		[6, 0, 3, 6, 6, 0],
		[3, 5, 5, 0, 3, 5],
		[6, 0, 3, 6, 6, 0],
		[3, 5, 5, 0, 3, 5]
	],
	[
		[7, 2, 2, 1, 7, 2],
		[4, 1, 7, 4, 4, 1],
		[1, 7, 4, 1, 1, 7],
		[4, 2, 2, 7, 4, 2],
		[1, 7, 4, 1, 1, 7],
		[4, 2, 2, 7, 4, 2]
	],
	[
		[5, 0, 5, 0, 6, 5],
		[3, 6, 3, 6, 3, 0],
		[0, 3, 3, 6, 3, 6],
		[5, 6, 5, 0, 0, 5],
		[5, 0, 5, 3, 3, 5],
		[3, 6, 0, 6, 6, 0]
	],
	[
		[2, 7, 2, 7, 1, 2],
		[4, 1, 4, 1, 4, 7],
		[7, 4, 4, 1, 4, 1],
		[2, 1, 2, 7, 7, 2],
		[2, 7, 2, 4, 4, 2],
		[4, 1, 7, 1, 1, 7]
	]
];

export function magicCubeConstant(n: number): number {
	return (n * (n * n * n + 1)) / 2;
}

/**
 * Normal magic cube of order 1–6 using the numbers 1..n³.
 * Order 2 has no normal magic cube (every axis partner would need the same
 * complementary value), so it returns null.
 */
export function magicCube(n: number): MagicCube | null {
	if (!Number.isInteger(n) || n < 1 || n > 6) {
		throw new Error('Magic cube order must be an integer from 1 to 6');
	}
	if (n === 2) return null;
	if (n % 2 === 1) return oddCube(n);
	if (n % 4 === 0) return doublyEvenCube(n);
	return orderSixCube();
}

function oddCube(n: number): MagicCube {
	const cube: MagicCube = Array.from({ length: n }, () =>
		Array.from({ length: n }, () => Array<number>(n).fill(0))
	);
	for (let z = 0; z < n; z++) {
		for (let y = 0; y < n; y++) {
			for (let x = 0; x < n; x++) {
				const i = x + 1;
				const j = y + 1;
				const k = z + 1;
				const a = mod(i - j + k - 1, n);
				const b = mod(i - j - k, n);
				const c = mod(i + j + k - 2, n);
				cube[z][y][x] = a * n * n + b * n + c + 1;
			}
		}
	}
	return cube;
}

/** Complement-pair construction for doubly even orders (order 4 here). */
function doublyEvenCube(n: number): MagicCube {
	const total = n * n * n + 1;
	const half = n / 2;
	const tilde = (value: number) => (value <= half ? 0 : 1);
	const cube: MagicCube = Array.from({ length: n }, () =>
		Array.from({ length: n }, () => Array<number>(n).fill(0))
	);
	for (let z = 0; z < n; z++) {
		for (let y = 0; y < n; y++) {
			for (let x = 0; x < n; x++) {
				const i = x + 1;
				const j = y + 1;
				const k = z + 1;
				const base = (k - 1) * n * n + (j - 1) * n + i;
				const parity = (i + j + k + tilde(i) + tilde(j) + tilde(k)) % 2;
				cube[z][y][x] = parity === 1 ? base : total - base;
			}
		}
	}
	return cube;
}

/**
 * Order 6 via Trenkler's recursive construction: combine the order-3 cube
 * (low digits 1–27) with the auxiliary order-6 digit cube (high digits 0–7).
 */
function orderSixCube(): MagicCube {
	const n = 6;
	const base = oddCube(3);
	const cube: MagicCube = Array.from({ length: n }, () =>
		Array.from({ length: n }, () => Array<number>(n).fill(0))
	);
	for (let z = 0; z < n; z++) {
		for (let y = 0; y < n; y++) {
			for (let x = 0; x < n; x++) {
				const low = base[Math.floor(z / 2)][Math.floor(y / 2)][Math.floor(x / 2)];
				cube[z][y][x] = AUX_ORDER_6[z][y][x] * 27 + low;
			}
		}
	}
	return cube;
}

function mod(value: number, n: number): number {
	return ((value % n) + n) % n;
}

/**
 * Fixed positional odd/even pattern for each order (1 = odd / white,
 * 0 = even / black). Computed from the construction coordinates rather than
 * from the displayed values, so each cell's parity is guaranteed by position
 * and the generated values always match it.
 */
export function magicCubeParity(n: number): MagicCube | null {
	if (!Number.isInteger(n) || n < 1 || n > 6) {
		throw new Error('Magic cube order must be an integer from 1 to 6');
	}
	if (n === 2) return null;
	const cube: MagicCube = Array.from({ length: n }, () =>
		Array.from({ length: n }, () => Array<number>(n).fill(0))
	);
	for (let z = 0; z < n; z++) {
		for (let y = 0; y < n; y++) {
			for (let x = 0; x < n; x++) {
				let odd: boolean;
				if (n % 2 === 1) odd = oddCubeCellIsOdd(n, x, y, z);
				else if (n % 4 === 0) odd = doublyEvenCubeCellIsOdd(n, x, y, z);
				else odd = orderSixCellIsOdd(x, y, z);
				cube[z][y][x] = odd ? 1 : 0;
			}
		}
	}
	return cube;
}

function oddCubeCellIsOdd(n: number, x: number, y: number, z: number): boolean {
	const i = x + 1;
	const j = y + 1;
	const k = z + 1;
	const a = mod(i - j + k - 1, n);
	const b = mod(i - j - k, n);
	const c = mod(i + j + k - 2, n);
	// n is odd, so n² and n are odd and value parity is a + b + c + 1.
	return (a + b + c + 1) % 2 === 1;
}

function doublyEvenCubeCellIsOdd(n: number, x: number, y: number, z: number): boolean {
	const i = x + 1;
	const j = y + 1;
	const k = z + 1;
	const half = n / 2;
	const tilde = (value: number) => (value <= half ? 0 : 1);
	const base = (k - 1) * n * n + (j - 1) * n + i;
	const parity = (i + j + k + tilde(i) + tilde(j) + tilde(k)) % 2;
	const value = parity === 1 ? base : n * n * n + 1 - base;
	return value % 2 === 1;
}

function orderSixCellIsOdd(x: number, y: number, z: number): boolean {
	const digit = AUX_ORDER_6[z][y][x];
	const lowOdd = oddCubeCellIsOdd(3, Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2));
	// Order-6 value = 27 * digit + low; 27 is odd, so parity is digit + low mod 2.
	return (digit + (lowOdd ? 1 : 0)) % 2 === 1;
}

export function magicCubeParityFaces(n: number): CubeFaces | null {
	const parity = magicCubeParity(n);
	return parity ? magicCubeFaces(parity) : null;
}

/** Unfold the six outer faces of a cube into a foldable net orientation. */
export function magicCubeFaces(cube: MagicCube): CubeFaces {
	const n = cube.length;
	const matrix = (fn: (row: number, col: number) => number) =>
		Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => fn(row, col)));
	const at = (z: number, y: number, x: number) => cube[z][y][x];

	return {
		top: matrix((row, col) => at(n - 1 - row, 0, col)),
		left: matrix((row, col) => at(n - 1 - col, row, 0)),
		front: matrix((row, col) => at(0, row, col)),
		right: matrix((row, col) => at(col, row, n - 1)),
		bottom: matrix((row, col) => at(row, n - 1, col)),
		back: matrix((row, col) => at(n - 1, n - 1 - row, col))
	};
}
