export default function Candidates() {
  const choice = (open: boolean) => (open ? "bg-paper p-3" : "bg-ink text-cloud p-3");
  const color = "sun";
  return (
    <div class="grid gap-2">
      <div class="bg-sea text-cloud p-3">完全なリテラル</div>
      <div class={choice(true)}>営業中</div>
      <div class={choice(false)}>準備中</div>
      <div class={"p-3 bg-" + color}>safelist で補った背景</div>
    </div>
  );
}
