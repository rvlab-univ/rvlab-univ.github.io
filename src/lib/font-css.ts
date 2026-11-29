// 서체 @font-face 규칙을 페이지마다 <style>로 넣지 않고 파일 하나(/fonts.css)로 내보낸다.
// Astro의 <Font>는 CSS를 항상 페이지 안에 넣는데, IBM Plex Sans KR은 한글 조각(unicode-range)이
// 280개가 넘어 페이지마다 약 145KB가 붙고 캐시되지 않았다. 파일로 빼면 한 번 받은 뒤 모든 페이지가 캐시를 쓴다.
// 내용은 <Font>가 만드는 것과 똑같다 (같은 서체 파일, 같은 font-display: swap, 같은 대체 서체 보정).
// 서체 설정은 astro.config.mjs 의 fonts.
import { experimental_AstroContainer } from 'astro/container';
import { Font } from 'astro:assets';
import { createHash } from 'node:crypto';

const CSS_VARIABLES = ['--font-body', '--font-mono'] as const;

let cached: Promise<string> | undefined;

export function fontCss() {
	cached ??= (async () => {
		const container = await experimental_AstroContainer.create();
		const parts = await Promise.all(
			CSS_VARIABLES.map((cssVariable) => container.renderToString(Font, { props: { cssVariable } })),
		);
		const css = parts.map((html) => html.match(/^\s*<style>([\s\S]*)<\/style>\s*$/)?.[1]);
		if (css.some((c) => !c)) throw new Error('src/lib/font-css.ts — <Font> 출력에서 CSS를 찾지 못했습니다');
		return css.join('\n');
	})();
	return cached;
}

// 서체 CSS가 바뀌면 주소도 바뀌게 해서 이전 CSS가 캐시에 남지 않게 한다
export async function fontCssHref() {
	const hash = createHash('sha256').update(await fontCss()).digest('hex').slice(0, 10);
	return `/fonts.css?v=${hash}`;
}
