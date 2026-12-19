import { memo } from 'react';
import { FRIENDS } from '../data/friends';
import type { FriendId, FriendMood, TimeOfDay } from '../types';

/** Hand-crafted cute SVG sprites for each tiny creature friend. */
export function FriendSprite({ id, mood = 'idle', size = 64 }: { id: FriendId; mood?: FriendMood; size?: number }) {
  const joy = mood === 'happy' || mood === 'play';
  const sleepy = mood === 'sleepy';
  const wide = mood === 'surprised';

  return (
    <svg
      viewBox="0 0 80 80"
      width={size}
      height={size}
      className={`friend-svg friend-${id} fmood-${mood}`}
      aria-hidden="true"
    >
      {id === 'pip' && (
        <g>
          {/* Sprout on head */}
          <path d="M40 18 Q40 8 40 6" stroke="#4ead42" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M40 10 C32 2 24 8 31 13 C34 15 38 14 40 10 Z" fill="#7be06b" />
          <path d="M40 10 C48 2 56 8 49 13 C46 15 42 14 40 10 Z" fill="#63cf54" />
          {/* Feet */}
          <ellipse cx="32" cy="68" rx="6" ry="3.5" fill="#ff9a52" />
          <ellipse cx="48" cy="68" rx="6" ry="3.5" fill="#ff9a52" />
          {/* Wings */}
          <ellipse cx="18" cy="46" rx="7" ry="11" transform="rotate(20 18 46)" fill="#ffd1a3" />
          <ellipse cx="62" cy="46" rx="7" ry="11" transform="rotate(-20 62 46)" fill="#ffd1a3" />
          {/* Round fluffy body */}
          <circle cx="40" cy="44" r="24" fill="#ffe6c4" stroke="#f0be8d" strokeWidth="2.5" />
          <ellipse cx="40" cy="52" rx="14" ry="11" fill="#fff5e6" opacity=".8" />
          {/* Cheeks */}
          <ellipse cx="26" cy="46" rx="5" ry="3.5" fill="#ff9ab8" opacity=".7" />
          <ellipse cx="54" cy="46" rx="5" ry="3.5" fill="#ff9ab8" opacity=".7" />
          {/* Eyes */}
          {joy ? (
            <g fill="none" stroke="#4a3122" strokeWidth="3" strokeLinecap="round">
              <path d="M27 38 Q32 32 37 38" />
              <path d="M43 38 Q48 32 53 38" />
            </g>
          ) : sleepy ? (
            <g fill="none" stroke="#4a3122" strokeWidth="3" strokeLinecap="round">
              <path d="M27 39 Q32 43 37 39" />
              <path d="M43 39 Q48 43 53 39" />
            </g>
          ) : (
            <g className="f-eyes">
              <circle cx="32" cy="38" r={wide ? 5 : 3.8} fill="#3d281c" />
              <circle cx="48" cy="38" r={wide ? 5 : 3.8} fill="#3d281c" />
              <circle cx="30.6" cy="36.6" r="1.4" fill="#fff" />
              <circle cx="46.6" cy="36.6" r="1.4" fill="#fff" />
            </g>
          )}
          {/* Beak */}
          <path d="M35 44 Q40 42 45 44 L40 52 Z" fill="#ff9a42" stroke="#d97126" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      )}

      {id === 'bramble' && (
        <g>
          {/* Soft glow aura */}
          <circle cx="40" cy="42" r="28" fill="#d9beff" opacity=".28" className="friend-glow" />
          {/* Stubby feet */}
          <ellipse cx="32" cy="68" rx="6" ry="3.5" fill="#d8c8eb" />
          <ellipse cx="48" cy="68" rx="6" ry="3.5" fill="#d8c8eb" />
          {/* Cream plump body */}
          <path d="M26 42 Q26 68 40 68 Q54 68 54 42 Z" fill="#fff6eb" stroke="#d5c2e6" strokeWidth="2.5" />
          {/* Spotted lavender cap */}
          <path d="M10 44 Q40 2 70 44 Q40 54 10 44 Z" fill="#c39eff" stroke="#8a63d6" strokeWidth="2.5" />
          <circle cx="28" cy="28" r="5" fill="#fff5ff" opacity=".95" />
          <circle cx="48" cy="22" r="6" fill="#fff5ff" opacity=".95" />
          <circle cx="56" cy="36" r="3.5" fill="#fff5ff" opacity=".9" />
          {/* Cheeks */}
          <ellipse cx="30" cy="56" rx="4" ry="2.6" fill="#ff9ec8" opacity=".65" />
          <ellipse cx="50" cy="56" rx="4" ry="2.6" fill="#ff9ec8" opacity=".65" />
          {/* Eyes */}
          {joy ? (
            <g fill="none" stroke="#452b75" strokeWidth="2.8" strokeLinecap="round">
              <path d="M30 52 Q34 47 38 52" />
              <path d="M42 52 Q46 47 50 52" />
            </g>
          ) : sleepy ? (
            <g fill="none" stroke="#452b75" strokeWidth="2.8" strokeLinecap="round">
              <path d="M30 52 Q34 55 38 52" />
              <path d="M42 52 Q46 55 50 52" />
            </g>
          ) : (
            <g className="f-eyes">
              <circle cx="34" cy="52" r={wide ? 4.4 : 3.2} fill="#392266" />
              <circle cx="46" cy="52" r={wide ? 4.4 : 3.2} fill="#392266" />
              <circle cx="32.8" cy="50.8" r="1.2" fill="#fff" />
              <circle cx="44.8" cy="50.8" r="1.2" fill="#fff" />
            </g>
          )}
          {/* Tiny mouth */}
          {wide ? (
            <circle cx="40" cy="59" r="2.8" fill="#6b419e" />
          ) : (
            <path d="M37 58 Q40 61 43 58" fill="none" stroke="#6b419e" strokeWidth="2" strokeLinecap="round" />
          )}
        </g>
      )}

      {id === 'nori' && (
        <g>
          {/* Floppy ears */}
          <g transform="rotate(-14 28 24)">
            <ellipse cx="28" cy="20" rx="8" ry="18" fill="#c9f5e6" stroke="#68bfa4" strokeWidth="2.4" />
            <ellipse cx="28" cy="21" rx="4" ry="11" fill="#ffd1e1" />
          </g>
          <g transform="rotate(14 52 24)">
            <ellipse cx="52" cy="20" rx="8" ry="18" fill="#c9f5e6" stroke="#68bfa4" strokeWidth="2.4" />
            <ellipse cx="52" cy="21" rx="4" ry="11" fill="#ffd1e1" />
          </g>
          {/* Round tail */}
          <circle cx="62" cy="58" r="7" fill="#fff" stroke="#bce8d8" strokeWidth="1.8" />
          {/* Feet */}
          <ellipse cx="32" cy="68" rx="7" ry="4" fill="#e8fff6" stroke="#68bfa4" strokeWidth="1.8" />
          <ellipse cx="48" cy="68" rx="7" ry="4" fill="#e8fff6" stroke="#68bfa4" strokeWidth="1.8" />
          {/* Body */}
          <ellipse cx="40" cy="48" rx="22" ry="20" fill="#d4faed" stroke="#68bfa4" strokeWidth="2.5" />
          {/* Tiny starry scarf */}
          <path d="M23 56 Q40 64 57 56" stroke="#ff9bc2" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <circle cx="40" cy="61" r="3" fill="#ffe169" />
          {/* Cheeks */}
          <ellipse cx="26" cy="48" rx="4.5" ry="3" fill="#ff9ec2" opacity=".75" />
          <ellipse cx="54" cy="48" rx="4.5" ry="3" fill="#ff9ec2" opacity=".75" />
          {/* Eyes */}
          {joy ? (
            <g fill="none" stroke="#1e5e54" strokeWidth="2.8" strokeLinecap="round">
              <path d="M27 42 Q32 36 37 42" />
              <path d="M43 42 Q48 36 53 42" />
            </g>
          ) : sleepy ? (
            <g fill="none" stroke="#1e5e54" strokeWidth="2.8" strokeLinecap="round">
              <path d="M27 43 Q32 46 37 43" />
              <path d="M43 43 Q48 46 53 43" />
            </g>
          ) : (
            <g className="f-eyes">
              <circle cx="32" cy="42" r={wide ? 4.8 : 3.6} fill="#1b544c" />
              <circle cx="48" cy="42" r={wide ? 4.8 : 3.6} fill="#1b544c" />
              <circle cx="30.6" cy="40.6" r="1.4" fill="#fff" />
              <circle cx="46.6" cy="40.6" r="1.4" fill="#fff" />
            </g>
          )}
          {/* Pink bunny nose & smile */}
          <circle cx="40" cy="47" r="2.2" fill="#ff8ab3" />
          <path d="M36 50 Q40 53 44 50" fill="none" stroke="#1e5e54" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'luma' && (
        <g>
          <circle cx="40" cy="46" r="26" fill="#fff4a8" opacity=".32" className="friend-glow" />
          {/* Tiny translucent wings */}
          <ellipse cx="22" cy="40" rx="11" ry="7" transform="rotate(-24 22 40)" fill="#e0f2ff" fillOpacity=".85" stroke="#a6c8ff" strokeWidth="1.8" />
          <ellipse cx="58" cy="40" rx="11" ry="7" transform="rotate(24 58 40)" fill="#e0f2ff" fillOpacity=".85" stroke="#a6c8ff" strokeWidth="1.8" />
          {/* Glowing lantern tail */}
          <circle cx="40" cy="60" r="10" fill="#ffe77a" />
          <circle cx="40" cy="60" r="6" fill="#fffdf0" />
          {/* Body & head */}
          <circle cx="40" cy="40" r="17" fill="#fff7d4" stroke="#e5c873" strokeWidth="2.2" />
          {/* Antennae */}
          <path d="M33 24 Q28 12 24 14 M47 24 Q52 12 56 14" stroke="#8cbcff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="24" cy="14" r="3" fill="#ffe77a" />
          <circle cx="56" cy="14" r="3" fill="#ffe77a" />
          <ellipse cx="29" cy="44" rx="3.8" ry="2.5" fill="#ff9ec8" opacity=".6" />
          <ellipse cx="51" cy="44" rx="3.8" ry="2.5" fill="#ff9ec8" opacity=".6" />
          {joy ? (
            <g fill="none" stroke="#423675" strokeWidth="2.6" strokeLinecap="round"><path d="M30 39 Q34 34 38 39" /><path d="M42 39 Q46 34 50 39" /></g>
          ) : sleepy ? (
            <g fill="none" stroke="#423675" strokeWidth="2.6" strokeLinecap="round"><path d="M30 40 Q34 43 38 40" /><path d="M42 40 Q46 43 50 40" /></g>
          ) : (
            <g className="f-eyes">
              <circle cx="34" cy="39" r={wide ? 4.2 : 3.2} fill="#362b6b" />
              <circle cx="46" cy="39" r={wide ? 4.2 : 3.2} fill="#362b6b" />
              <circle cx="32.8" cy="37.8" r="1.2" fill="#fff" />
              <circle cx="44.8" cy="37.8" r="1.2" fill="#fff" />
            </g>
          )}
          <path d="M37 45 Q40 48 43 45" fill="none" stroke="#423675" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'pebble' && (
        <g>
          {/* Flippers */}
          <ellipse cx="22" cy="58" rx="8" ry="5" fill="#9ed49a" stroke="#5b9659" strokeWidth="1.8" />
          <ellipse cx="58" cy="58" rx="8" ry="5" fill="#9ed49a" stroke="#5b9659" strokeWidth="1.8" />
          {/* Mossy shell */}
          <path d="M16 54 Q40 16 64 54 Z" fill="#89bd86" stroke="#558253" strokeWidth="2.4" />
          <circle cx="30" cy="36" r="6" fill="#a8dba5" opacity=".75" />
          <circle cx="48" cy="34" r="5" fill="#a8dba5" opacity=".75" />
          {/* Head */}
          <circle cx="40" cy="52" r="14" fill="#c6ebc4" stroke="#5b9659" strokeWidth="2.2" />
          {/* Little sprout flower on shell */}
          <circle cx="40" cy="24" r="4" fill="#ffe16b" />
          <circle cx="36" cy="22" r="2.6" fill="#fff" />
          <circle cx="44" cy="22" r="2.6" fill="#fff" />
          <ellipse cx="31" cy="55" rx="3.4" ry="2.2" fill="#ff9ec8" opacity=".6" />
          <ellipse cx="49" cy="55" rx="3.4" ry="2.2" fill="#ff9ec8" opacity=".6" />
          {joy ? (
            <g fill="none" stroke="#2f4f2f" strokeWidth="2.4" strokeLinecap="round"><path d="M32 51 Q35 47 38 51" /><path d="M42 51 Q45 47 48 51" /></g>
          ) : sleepy ? (
            <g fill="none" stroke="#2f4f2f" strokeWidth="2.4" strokeLinecap="round"><path d="M32 52 Q35 54 38 52" /><path d="M42 52 Q45 54 48 52" /></g>
          ) : (
            <g className="f-eyes">
              <circle cx="35" cy="51" r={wide ? 3.8 : 2.8} fill="#254025" />
              <circle cx="45" cy="51" r={wide ? 3.8 : 2.8} fill="#254025" />
              <circle cx="34" cy="50" r="1.1" fill="#fff" />
              <circle cx="44" cy="50" r="1.1" fill="#fff" />
            </g>
          )}
          <path d="M37 56 Q40 59 43 56" fill="none" stroke="#2f4f2f" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {id === 'yuzu' && (
        <g>
          {/* Tail */}
          <path d="M58 58 Q74 44 64 34" stroke="#ffd878" strokeWidth="9" strokeLinecap="round" fill="none" />
          {/* Cat ears */}
          <path d="M22 36 L22 14 L38 26 Z" fill="#ffe6a3" stroke="#e0a64b" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M58 36 L58 14 L42 26 Z" fill="#ffe6a3" stroke="#e0a64b" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M25 30 L26 20 L34 26 Z" fill="#ffb8c8" />
          <path d="M55 30 L54 20 L46 26 Z" fill="#ffb8c8" />
          {/* Fluffy body */}
          <circle cx="40" cy="46" r="22" fill="#ffecb8" stroke="#e0a64b" strokeWidth="2.4" />
          {/* Little citrus leaf on head */}
          <ellipse cx="40" cy="22" rx="6" ry="3.5" transform="rotate(-18 40 22)" fill="#76d46a" />
          <ellipse cx="26" cy="48" rx="4.5" ry="3" fill="#ff96a8" opacity=".65" />
          <ellipse cx="54" cy="48" rx="4.5" ry="3" fill="#ff96a8" opacity=".65" />
          {joy ? (
            <g fill="none" stroke="#66401e" strokeWidth="2.6" strokeLinecap="round"><path d="M27 42 Q32 36 37 42" /><path d="M43 42 Q48 36 53 42" /></g>
          ) : sleepy ? (
            <g fill="none" stroke="#66401e" strokeWidth="2.6" strokeLinecap="round"><path d="M27 43 Q32 46 37 43" /><path d="M43 43 Q48 46 53 43" /></g>
          ) : (
            <g className="f-eyes">
              <circle cx="32" cy="42" r={wide ? 4.4 : 3.4} fill="#4f2f12" />
              <circle cx="48" cy="42" r={wide ? 4.4 : 3.4} fill="#4f2f12" />
              <circle cx="30.8" cy="40.8" r="1.2" fill="#fff" />
              <circle cx="46.8" cy="40.8" r="1.2" fill="#fff" />
            </g>
          )}
          <path d="M35 49 Q38 52 40 49 Q42 52 45 49" fill="none" stroke="#66401e" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {id === 'clover' && (
        <g>
          {/* Spiral flower shell */}
          <circle cx="46" cy="44" r="18" fill="#ffb8d4" stroke="#d4729a" strokeWidth="2.4" />
          <path d="M46 44 m-10 0 a10 10 0 1 1 20 0 a6 6 0 1 1 -12 0" fill="none" stroke="#fff3f8" strokeWidth="3" strokeLinecap="round" />
          {/* Soft mint body */}
          <path d="M14 60 Q28 40 36 52 Q48 56 62 60 Q38 68 14 60 Z" fill="#d4f5cb" stroke="#6cb569" strokeWidth="2.2" />
          {/* Antennae */}
          <path d="M20 46 L14 32 M27 44 L24 30" stroke="#6cb569" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="14" cy="31" r="3" fill="#ff9ec8" />
          <circle cx="24" cy="29" r="3" fill="#ff9ec8" />
          {joy ? (
            <path d="M18 52 Q22 48 26 52" fill="none" stroke="#2f592d" strokeWidth="2.2" strokeLinecap="round" />
          ) : (
            <g className="f-eyes">
              <circle cx="20" cy="52" r={wide ? 3.5 : 2.6} fill="#254724" />
              <circle cx="27" cy="52" r={wide ? 3.5 : 2.6} fill="#254724" />
            </g>
          )}
        </g>
      )}

      {id === 'miso' && (
        <g>
          {/* Fluffy fox tail */}
          <ellipse cx="62" cy="52" rx="12" ry="8" transform="rotate(-24 62 52)" fill="#e89460" stroke="#a65b33" strokeWidth="2" />
          <circle cx="70" cy="48" r="5" fill="#fff5eb" />
          {/* Fox ears */}
          <path d="M20 38 L18 14 L36 28 Z" fill="#f0a273" stroke="#a65b33" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M60 38 L62 14 L44 28 Z" fill="#f0a273" stroke="#a65b33" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Acorn cap */}
          <path d="M26 26 Q40 12 54 26 Q40 30 26 26 Z" fill="#9c623c" stroke="#663b21" strokeWidth="2" />
          {/* Face */}
          <ellipse cx="40" cy="48" rx="22" ry="19" fill="#f5b389" stroke="#a65b33" strokeWidth="2.3" />
          <path d="M22 50 Q40 42 58 50 Q52 66 40 66 Q28 66 22 50 Z" fill="#fff6eb" />
          <ellipse cx="28" cy="51" rx="4" ry="2.6" fill="#ff92a8" opacity=".65" />
          <ellipse cx="52" cy="51" rx="4" ry="2.6" fill="#ff92a8" opacity=".65" />
          {joy ? (
            <g fill="none" stroke="#522c18" strokeWidth="2.6" strokeLinecap="round"><path d="M28 44 Q33 38 38 44" /><path d="M42 44 Q47 38 52 44" /></g>
          ) : sleepy ? (
            <g fill="none" stroke="#522c18" strokeWidth="2.6" strokeLinecap="round"><path d="M28 45 Q33 48 38 45" /><path d="M42 45 Q47 48 52 45" /></g>
          ) : (
            <g className="f-eyes">
              <circle cx="33" cy="44" r={wide ? 4.4 : 3.4} fill="#3d2010" />
              <circle cx="47" cy="44" r={wide ? 4.4 : 3.4} fill="#3d2010" />
              <circle cx="31.8" cy="42.8" r="1.2" fill="#fff" />
              <circle cx="45.8" cy="42.8" r="1.2" fill="#fff" />
            </g>
          )}
          <circle cx="40" cy="50" r="3" fill="#4f2a17" />
        </g>
      )}
    </svg>
  );
}

interface Props {
  visiting: FriendId[];
  moods: Record<FriendId, FriendMood>;
  bubbles: Partial<Record<FriendId, { id: number; text: string }>>;
  time: TimeOfDay;
  onInteract: (id: FriendId) => void;
}

/** Visiting tiny creature friends placed naturally around Mochi on the floating island. */
function FriendsOnIslandBase({ visiting, moods, bubbles, time, onInteract }: Props) {
  if (visiting.length === 0) return null;

  return (
    <div className="friends-layer" aria-label="Visiting friends on the island">
      {visiting.map((id) => {
        const def = FRIENDS[id];
        const mood = moods[id];
        const bubble = bubbles[id];
        const leftPct = (def.homeX / 1000) * 100;
        const topPct = (def.homeY / 800) * 100;

        return (
          <div
            key={id}
            className={`island-friend friend-slot-${id} mood-${mood}${time === 'night' && id === 'bramble' ? ' night-glow' : ''}`}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
          >
            {bubble && (
              <div key={bubble.id} className="friend-bubble" role="status">
                {bubble.text}
              </div>
            )}
            {mood === 'sleepy' && (
              <span className="friend-zzz" aria-hidden="true">zZz</span>
            )}
            {(mood === 'happy' || mood === 'play') && (
              <span className="friend-emote" aria-hidden="true">💖</span>
            )}
            {mood === 'surprised' && (
              <span className="friend-emote" aria-hidden="true">✨</span>
            )}
            <button
              type="button"
              className="friend-btn ambient"
              data-testid={`island-friend-${id}`}
              aria-label={`Say hi to ${def.name}, the ${def.species}`}
              onClick={() => onInteract(id)}
            >
              <FriendSprite id={id} mood={mood} size={74} />
            </button>
            <div className="friend-shadow" aria-hidden="true" />
          </div>
        );
      })}
    </div>
  );
}

export const FriendsOnIsland = memo(FriendsOnIslandBase);
