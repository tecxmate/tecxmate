/**
 * Home hero background for TecxMap: the 3D Taiwan of the Atlas's own front page (bizmap web/static/hero3d.js),
 * every 500 m cell of registered businesses standing up as a column (財政部稅籍登記). A still render, recoloured
 * for the dark hero (dense cells light, sparse cells deep violet) and kept to 96 KB, drifting very slowly with a
 * transform only. Regenerate from bizmap when its picture changes; see public/hero/README.md.
 */
export default function TecxMapBg() {
  return (
    <div className="hbg-svg flex items-center justify-center overflow-hidden" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/hero/tecxmap-3d.webp"
        alt=""
        width={680}
        height={914}
        decoding="async"
        className="hbg-drift h-full w-auto max-w-none object-contain"
      />
    </div>
  )
}
