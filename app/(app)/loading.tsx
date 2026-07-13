export default function Loading() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="h-8 w-48 animate-pulse rounded-md bg-hairline" />
      <div className="h-4 w-72 animate-pulse rounded-md bg-hairline" />
      <div className="mt-4 h-40 animate-pulse rounded-md border border-hairline bg-surface" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
