export default function States() {
  return (
    <div class="flex flex-wrap gap-4">
      <button
        type="button"
        class="bg-ink text-cloud px-4 py-2 rounded-tile border-0 hover:bg-sea focus-visible:bg-sun focus-visible:text-ink"
      >
        予約する
      </button>
      <button
        type="button"
        disabled
        class="bg-ink text-cloud px-4 py-2 rounded-tile border-0 disabled:opacity-50"
      >
        満席
      </button>
    </div>
  );
}
