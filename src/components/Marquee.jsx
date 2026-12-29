import { Fragment } from 'react';
import { MARQUEE_WORDS } from '../data/content.js';

const SETS = [0, 1, 2, 3];

/**
 * Infinite word strip that sits between sections 4 and 5 on desktop and
 * tablet ("TALK ✦ PLAY ✦ CHAT ✦ HANG OUT"). Hidden on phones.
 */
export default function Marquee() {
  return (
    <div className="line-wr-home" aria-hidden="true" data-testid="marquee">
      <div className="line-animation">
        <div className="line-move">
          {SETS.map((set) => (
            <div className="line-images" key={set}>
              {MARQUEE_WORDS.map((word) => (
                <Fragment key={`${set}-${word}`}>
                  <img
                    className="line-mark"
                    src="/assets/images/discord-mark-white.webp"
                    alt=""
                    width="36"
                    height="27.5"
                    draggable="false"
                    loading="lazy"
                  />
                  <span className="line-text">{word}</span>
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
