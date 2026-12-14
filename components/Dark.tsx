export default function Dark() {
  return (
    <div class="grid gap-3">
      <button id="theme" aria-pressed="false">
        ダークに切り替え
      </button>
      <div id="sample" data-theme="light">
        <div class="bg-paper text-ink dark:bg-night dark:text-cloud p-4 rounded-tile">
          海辺の宿　Seaside Inn
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div data-theme="light">
          <div class="bg-paper text-ink dark:bg-night dark:text-cloud p-3">
            Light
          </div>
        </div>
        <div data-theme="dark">
          <div class="bg-paper text-ink dark:bg-night dark:text-cloud p-3">
            Dark
          </div>
        </div>
      </div>
    </div>
  );
}
