import { useEffect, useRef } from 'react';
import { FRIENDS, FRIEND_IDS, getFriendshipLevel } from '../data/friends';
import type { FriendId, FriendMood, FriendProgress } from '../types';
import { FriendSprite } from './FriendsOnIsland';

interface Props {
  friends: Record<FriendId, FriendProgress>;
  visiting: FriendId[];
  moods: Record<FriendId, FriendMood>;
  totalLevel: number;
  onInteract: (id: FriendId, mood?: 'happy' | 'surprised' | 'sleepy') => void;
  onPlayMochi: (id: FriendId) => void;
  onInvite: (id: FriendId) => void;
  onSendHome: (id: FriendId) => void;
  onClose: () => void;
}

export function FriendsPanel({
  friends,
  visiting,
  moods,
  totalLevel,
  onInteract,
  onPlayMochi,
  onInvite,
  onSendHome,
  onClose,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  return (
    <div className="scrim" onClick={onClose}>
      <section
        className="panel panel-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="friends-title"
        data-testid="friends-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2 id="friends-title">🐾 Tiny Creature Friends</h2>
          <button ref={closeRef} type="button" className="round" aria-label="Close friends" onClick={onClose}>✕</button>
        </header>
        <p className="panel-sub">
          {visiting.length} of {FRIEND_IDS.length} visiting right now · Total Friendship Level: <b>{totalLevel}</b>
        </p>

        {visiting.length === 0 && (
          <p className="empty-callout">Everyone is out exploring the clouds! Invite a friend below to drop by. ☁️</p>
        )}

        <div className="friends-list">
          {FRIEND_IDS.map((id) => {
            const def = FRIENDS[id];
            const fp = friends[id];
            const lvl = getFriendshipLevel(fp.xp);
            const here = visiting.includes(id);

            return (
              <article
                key={id}
                className={`friend-card${here ? ' visiting' : ''}`}
                style={{ '--f-bg': def.color } as React.CSSProperties}
                data-testid={`friend-card-${id}`}
              >
                <div className="fc-avatar">
                  <FriendSprite id={id} mood={moods[id]} size={68} />
                </div>

                <div className="fc-body">
                  <div className="fc-head">
                    <div>
                      <strong>{def.name}</strong>
                      <span className="fc-species"> · {def.species}</span>
                      {def.rare && <span className="wc-season s-fantasy" style={{ marginLeft: 6 }}>rare</span>}
                    </div>
                    <span className={`visit-pill${here ? ' here' : ''}`}>
                      {here ? 'On island' : 'Exploring'}
                    </span>
                  </div>
                  <p className="fc-desc">{def.personality} — {def.favoriteNote}</p>

                  {/* Friendship XP bar */}
                  <div className="fc-xp">
                    <div className="fc-xp-label">
                      <span>Lv.{lvl.level} {lvl.title}</span>
                      <span>{lvl.level >= 5 ? 'MAX ♥' : `${lvl.current}/${lvl.next} XP`}</span>
                    </div>
                    <div className="mini-bar" aria-hidden="true">
                      <div className="mini-fill heart" style={{ width: `${lvl.pct}%` }} />
                    </div>
                  </div>

                  {/* Interactive actions */}
                  <div className="fc-actions">
                    {here ? (
                      <>
                        <button type="button" className="btn-soft sm" onClick={() => onInteract(id, 'happy')}>
                          💖 Pet
                        </button>
                        <button type="button" className="btn-soft sm" onClick={() => onInteract(id, 'surprised')}>
                          ✨ Boop
                        </button>
                        <button type="button" className="btn-soft sm" onClick={() => onInteract(id, 'sleepy')}>
                          😴 Nap
                        </button>
                        <button type="button" className="btn-primary sm" onClick={() => onPlayMochi(id)}>
                          ☁️ Play w/ Mochi
                        </button>
                        <button type="button" className="text-btn sm" onClick={() => onSendHome(id)}>
                          Say bye
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn-primary sm" onClick={() => onInvite(id)}>
                        💌 Invite to Island
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
