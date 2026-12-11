// Static deployment: prerender every route. The pages are client-side shells
// that fetch bodymap data from PUBLIC_API_BASE at runtime; there are no
// server-side loads to run (the old /api loads were unused).
export const prerender = true;
