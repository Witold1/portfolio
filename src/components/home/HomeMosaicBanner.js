/**
 * Home mosaic: stills only. Tiles are not links or buttons.
 */
export default function HomeMosaicBanner({ tiles, tinaField }) {
  if (!tiles?.length) return null;

  return (
    <section className="content-rail home-mosaic" aria-label="Visualization examples" data-tina-field={tinaField}>
      <div className="home-mosaic__grid">
        {tiles.map((tile) => (
          <div key={tile.id} className="home-mosaic__cell">
            <img src={tile.src} alt={tile.title || ''} loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
    </section>
  );
}
