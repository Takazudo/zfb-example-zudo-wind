import { lessons, num, url } from "./lessons";
import { data } from "./evidence";
export default function Lesson({
  index: i,
  Demo,
}: {
  index: number;
  Demo: () => ReturnType<typeof import("./Grid").default>;
}) {
  const [name, title, intro, note, guide, keys] = lessons[i];
  const { source, rules } = data.evidence[name];
  const { spec, strict, tokens, breakpoints, dark, safelist } = data.config;
  const settings = {
    spec,
    strict,
    tokens: Object.fromEntries(
      Object.entries(tokens).filter(([k]) => keys.split(" ").includes(k)),
    ),
    breakpoints:
      i === 0 || i === 5 || i === 10 || i === 12 ? breakpoints : undefined,
    dark: i === 7 || i >= 10 ? dark : undefined,
    safelist: i === 9 ? safelist : undefined,
  };
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{"zudo-wind | " + title}</title>
      </head>
      <body>
        <main>
          <header>
            <a href="/">zudo-wind / 一覧</a>
            <span>{"EXAMPLE " + num(i)}</span>
          </header>
          <h1>{title}</h1>
          <p>{intro}</p>
          {(i === 0 || i === 10 || i === 12) && (
            <div id="widths">
              {(i === 12 ? ["320", "720", "全幅"] : ["390", "639", "640", "全幅"]).map(
                (w) => (
                  <button
                    type="button"
                    data-width={w}
                    aria-pressed={w === "全幅"}
                  >
                    {w === "全幅" ? w : w + "px"}
                  </button>
                ),
              )}
            </div>
          )}
          {i === 8 && <h2>設定 A</h2>}
          <div id="demo">
            <Demo />
          </div>
          {(i === 10 || i === 11 || i === 12) && (
            <button id="theme" type="button" aria-pressed="false">
              ダークに切り替え
            </button>
          )}
          {i === 8 && (
            <div>
              <h2>設定 B</h2>
              <iframe title="設定 B" id="alternate"></iframe>
            </div>
          )}
          <output id="values"></output>
          <h2>ここに注目</h2>
          <p>{note}</p>
          <h2>設定　/　wind 抜粋</h2>
          <pre tabindex={0}>
            <code>{JSON.stringify(settings, null, 2)}</code>
          </pre>
          {i === 8 && (
            <div>
              <h2>設定 B の変更箇所</h2>
              <pre>
                <code>
                  {JSON.stringify(
                    {
                      colors: data.alternate.tokens.colors,
                      radii: data.alternate.tokens.radii,
                    },
                    null,
                    2,
                  )}
                </code>
              </pre>
            </div>
          )}
          <h2>{"JSX　/　" + name + ".tsx"}</h2>
          <pre tabindex={0}>
            <code>{source}</code>
          </pre>
          <h2>生成 CSS　/　ユーティリティ</h2>
          <pre tabindex={0}>
            <code>{rules}</code>
          </pre>
          {i === 8 && (
            <details>
              <summary>設定 B の生成 CSS 全文</summary>
              <pre id="alt-css">{data.altCss}</pre>
            </details>
          )}
          {i === 9 && (
            <div>
              <h2>隔離した検証　/　bg-unknown</h2>
              <pre id="error">{data.diagnostic}</pre>
            </div>
          )}
          <footer>
            <a
              href={
                "https://github.com/Takazudo/zfb-example-zudo-wind/blob/main/components/" +
                name +
                ".tsx"
              }
            >
              ソース ↗
            </a>
            <a href={"https://zfb.zudolab.dev/docs/zudo-wind/" + guide + "/"}>
              公式ガイド ↗
            </a>
          </footer>
          <footer>
            <a href={url(i - 1)}>{i ? "← 前へ" : "← 一覧"}</a>
            <a href={url(i + 1)}>
              {i === lessons.length - 1 ? "一覧 →" : "次へ →"}
            </a>
          </footer>
        </main>
        <script src="/controls.js"></script>
      </body>
    </html>
  );
}
