// 모든 페이지가 함께 쓰는 서체 CSS (src/lib/font-css.ts)
import type { APIRoute } from 'astro';
import { fontCss } from '../lib/font-css';

export const GET: APIRoute = async () =>
	new Response(await fontCss(), { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
