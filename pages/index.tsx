import { lessons, num, url } from "../components/lessons";
export default function Index() {
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>zudo-wind | CSS 実験帳</title>
      </head>
      <body>
        <main>
          <header>
            <strong>zudo-wind</strong>
            <span>SPEC 01　/　ZFB 10.0.1</span>
          </header>
          <h1>CSS 実験帳</h1>
          <p>
            値を決めるのはプロジェクト。使い道を決めるのはクラス名。
            <br />
            13 の実例で、設定から生成された CSS までをたどります。
          </p>
          <nav>
            {lessons.slice(0, 10).map(([name, title], i) => (
              <a href={url(i)}>
                <small>{num(i)}</small>
                <strong>{title}</strong>
                <span>{name} →</span>
              </a>
            ))}
          </nav>
          <h2>実践</h2>
          <nav>
            {lessons.slice(10).map(([name, title], i) => (
              <a href={url(i + 10)}>
                <small>{num(i + 10)}</small>
                <strong>{title}</strong>
                <span>{name} →</span>
              </a>
            ))}
          </nav>
          <footer>
            <span>zfb.config.json　/　strict</span>
            <a href="https://zfb.zudolab.dev/docs/zudo-wind/">公式ガイド ↗</a>
          </footer>
        </main>
      </body>
    </html>
  );
}
