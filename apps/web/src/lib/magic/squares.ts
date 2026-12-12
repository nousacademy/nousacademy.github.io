/** Standard normal magic square (numbers 1..n²) for any 3 ≤ n ≤ 9. */
export function magicSquare(n: number): number[][] {
	if (!Number.isInteger(n) || n < 3) throw new Error('Order must be an integer ≥ 3');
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

/** Strachey's method for singly even n = 4k + 2 (6). */
function singlyEvenSquare(n: number): number[][] {
	const half = n / 2;
	const sub = oddSquare(half);
	const h2 = half * half;
	const quad = (offset: number) => sub.map((r) => r.map((v) => v + offset));

	const a = quad(0); // top-left
	const b = quad(2 * h2); // top-right
	const c = quad(3 * h2); // bottom-left
	const d = quad(h2); // bottom-right

	const k = (half - 1) / 2;
	const mid = Math.floor(half / 2);
	for (let i = 0; i < half; i++) {
		if (i === mid) continue;
		for (let j = 0; j < k; j++) {
			[a[i][j], c[i][j]] = [c[i][j], a[i][j]];
		}
	}
	[a[mid][k], c[mid][k]] = [c[mid][k], a[mid][k]];

	const full = Array.from({ length: n }, () => Array<number>(n).fill(0));
	for (let i = 0; i < half; i++) {
		for (let j = 0; j < half; j++) {
			full[i][j] = a[i][j];
			full[i][j + half] = b[i][j];
			full[i + half][j] = c[i][j];
			full[i + half][j + half] = d[i][j];
		}
	}
	return full;
}
