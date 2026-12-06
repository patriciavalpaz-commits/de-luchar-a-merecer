// Firma de marca: "De Luchar a" en serif + "Merecer" en script ciruela (tablero de marca).
export function Logo({ size = 'sm' }: { size?: 'sm' | 'lg' }) {
  const grande = size === 'lg';
  return (
    <span className="inline-flex items-baseline gap-1.5 leading-none" aria-label="De Luchar a Merecer">
      <span
        aria-hidden="true"
        className={`font-semibold text-[var(--brand-plum)] [font-family:var(--font-display)] ${grande ? 'text-[24px]' : 'text-[16px]'}`}
      >
        De Luchar a
      </span>
      <span
        aria-hidden="true"
        className={`text-[var(--brand-plum)] [font-family:var(--font-script)] ${grande ? 'text-[32px]' : 'text-[24px]'}`}
      >
        Merecer
      </span>
    </span>
  );
}
