/** Canonical Mars 5×5 arrangement (odd numbers form the central cross). */
const MARS_5X5 = [
	[18, 22, 1, 10, 14],
	[24, 3, 7, 11, 20],
	[5, 9, 13, 17, 21],
	[6, 15, 19, 23, 2],
	[12, 16, 25, 4, 8]
];

/** Standard normal magic square (numbers 1..n²) for any 3 ≤ n ≤ 9. */
export function magicSquare(n: number): number[][] {
	if (!Number.isInteger(n) || n < 3) throw new Error('Order must be an integer ≥ 3');
	if (n === 5) return MARS_5X5.map((row) => [...row]);
	if (n % 2 === 1) return oddSquare(n);
	if (n % 4 === 0) return doublyEvenSquare(n);
	return singlyEvenSquare(n);
}

export function magicConstant(n: number): number {
	return (n * (n * n + 1)) / 2;
}

/** Siamese method, flipped vertically so 3×3 matches the classic Lo Shu layout:
 *  4 9 2 / 3 5 7 / 8 1 6. */
function oddSquare(n: number): number[][] {
	const m = Array.from({ length: n }, () => Array<number>(n).fill(0));
	let row = 0;
	let col = Math.floor(n / 2);
	for (let v = 1; v <= n * n; v++) {
		m[row][col] = v;
		const nextRow = (row - 1 + n) % n;
		const nextCol = (col + 1) % n;
		if (m[nextRow][nextCol]) row = (row + 1) % n;
		else {
			row = nextRow;
			col = nextCol;
		}
	}
	return m.reverse();
}

/** Complement method for n = 4k. */
function doublyEvenSquare(n: number): number[][] {
	const total = n * n + 1;
	return Array.from({ length: n }, (_, i) =>
		Array.from({ length: n }, (_, j) => {
			const v = i * n + j + 1;
			const keep = i % 4 === j % 4 || (i % 4) + (j % 4) === 3;
			return keep ? total - v : v;
		})
	);
}

/**
 * Strachey's method for singly even n = 4k + 2 (6, 10, …). Quadrants:
 *   A C   with A = 1..m², C = 2m²+1..3m², D = 3m²+1..4m², B = m²+1..2m²
 *   D B
 */
function singlyEvenSquare(n: number): number[][] {
	const m = n / 2;
	const k = (n - 2) / 4;
	const sub = oddSquare(m); // any odd-order magic square
	const m2 = m * m;
	const quad = (offset: number) => sub.map((r) => r.map((v) => v + offset));

	const a = quad(0); // top-left: 1..m²
	const c = quad(2 * m2); // top-right: 2m²+1..3m²
	const d = quad(3 * m2); // bottom-left: 3m²+1..4m²
	const b = quad(m2); // bottom-right: m²+1..2m²

	// Swap the leftmost k columns of A and D.
	for (let col = 0; col < k; col++) {
		for (let row = 0; row < m; row++) {
			[a[row][col], d[row][col]] = [d[row][col], a[row][col]];
		}
	}

	// Swap the rightmost k-1 columns of C and B.
	for (let col = m - (k - 1); col < m; col++) {
		for (let row = 0; row < m; row++) {
			[c[row][col], b[row][col]] = [b[row][col], c[row][col]];
		}
	}

	// Special middle-row cells: middle cell of A's first column, then the centre.
	[a[k][0], d[k][0]] = [d[k][0], a[k][0]];
	[a[k][k], d[k][k]] = [d[k][k], a[k][k]];

	const full = Array.from({ length: n }, () => Array<number>(n).fill(0));
	for (let i = 0; i < m; i++) {
		for (let j = 0; j < m; j++) {
			full[i][j] = a[i][j];
			full[i][j + m] = c[i][j];
			full[i + m][j] = d[i][j];
			full[i + m][j + m] = b[i][j];
		}
	}
	return full;
}
