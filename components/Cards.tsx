export default function Cards() {
  return (
    <div class="grid sm:grid-cols-2 gap-3">
      <article class="grid gap-2 p-4 rounded-tile border border-solid border-sea text-ink">
        <small>08:00　港</small>
        <strong>朝市で朝ごはん</strong>
        <span>水揚げしたばかりの魚を味わう。</span>
      </article>
      <article class="grid gap-2 p-4 rounded-tile bg-paper text-ink">
        <small>10:30　岬</small>
        <strong>灯台まで散歩</strong>
        <span>展望台から湾を見渡す。</span>
      </article>
    </div>
  );
}
