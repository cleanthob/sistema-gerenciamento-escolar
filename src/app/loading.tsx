export default function Loading() {
  return (
    <main
      aria-busy="true"
      className="flex min-h-svh items-center justify-center bg-[#0d1411]"
    >
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-4"
      >
        <div
          aria-hidden="true"
          className="h-10 w-10 animate-spin rounded-full border-4 border-[#293830] border-t-[#39a0ed]"
        />

        <p className="text-sm font-medium text-[#a0b2a7]">
          Carregando...
        </p>
      </div>
    </main>
  );
}
