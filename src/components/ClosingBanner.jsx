/**
 * Closing call-to-action banner that sits directly above the footer.
 * The CTA mirrors the hero's platform-aware download affordance.
 */
export default function ClosingBanner({ platform }) {
  // The live closing banner reuses the drawer CTA label ("Download on Google Play"
  // on Android, "Download for Linux" on desktop, etc.).
  const cta = platform.drawer;

  return (
    <section className="closing-banner" aria-labelledby="closing-title" data-testid="closing-banner">
      <div className="closing-pad">
        <div className="closing-container">
          <div className="closing-inner">
            <div className="closing-title-mask">
              <h2 id="closing-title" className="closing-title">
                YOU CAN&apos;T SCROLL ANYMORE.
                <br />
                BETTER GO CHAT.
              </h2>
            </div>
            <div className="closing-spacer" aria-hidden="true" />
            <div className="closing-btn-wr">
              <a className="closing-cta" href={cta.href} data-testid="closing-download">
                {cta.label}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="closing-art" aria-hidden="true">
        <img
          className="closing-characters"
          src="/assets/images/banner-characters.webp"
          alt=""
          draggable="false"
          loading="lazy"
        />
        <img
          className="closing-sprout"
          src="/assets/images/banner-wumpus-old.webp"
          alt=""
          draggable="false"
          loading="lazy"
        />
        <img
          className="closing-wumpus"
          src="/assets/images/banner-wumpus.webp"
          alt=""
          draggable="false"
          loading="lazy"
        />
        <img
          className="closing-robot"
          src="/assets/images/banner-robot.webp"
          alt=""
          draggable="false"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      </div>
    </section>
  );
}
