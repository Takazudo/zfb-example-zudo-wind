export default function Flex() {
  return (
    <div class="grid gap-4">
      <div class="flex items-center justify-between gap-2 bg-paper p-3">
        <b>港</b>
        <span class="bg-ink text-cloud p-3">市場</span>
        <b>駅</b>
      </div>
      <div class="flex flex-col items-start gap-2 bg-paper p-3">
        <b>港</b>
        <span class="bg-ink text-cloud p-3">市場</span>
        <b>駅</b>
      </div>
      <div class="flex flex-wrap gap-3 bg-paper p-3">
        {[
          "フェリー乗り場",
          "朝市の広場",
          "中央駅",
          "旧灯台",
          "海辺の遊歩道",
        ].map((name) => (
          <span class="bg-cloud px-4 py-2">{name}</span>
        ))}
      </div>
    </div>
  );
}
