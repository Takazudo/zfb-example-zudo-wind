export default function Measure() {
  return (
    <div class="grid gap-3" data-compare="container">
      <div class="container rounded-tile bg-paper text-ink p-4 dark:bg-night dark:text-cloud" data-limit>
        <strong class="font-strong">container</strong>
        <div>画面が 640px 以上のとき、640px で止まります。</div>
      </div>
      <div class="@container/card rounded-tile bg-sun">
        <div class="w-[50cqi] bg-ink text-cloud p-4 dark:bg-cloud dark:text-ink" data-named>
          <strong class="font-strong">50cqi</strong>
          <div>名前付きコンテナ card の半分です。</div>
        </div>
      </div>
    </div>
  );
}
