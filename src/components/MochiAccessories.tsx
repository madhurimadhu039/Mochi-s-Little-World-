import type { Outfit } from '../types';

/** Accessories rendered behind Mochi's fluffy cloud silhouette. */
export function BackAccessories({ outfit }: { outfit: Outfit }) {
  return (
    <g className="m-back-acc" aria-hidden="true">
      {/* WINGS */}
      {outfit.wings === 'fairy' && (
        <g className="m-wings m-wings-fairy">
          <g className="m-wing-l">
            <path d="M90 150 C20 100 -10 150 48 182 C20 212 52 240 94 200 Z" fill="#e6f5ff" fillOpacity=".82" stroke="#b9c8ff" strokeWidth="3" />
            <path d="M74 166 C48 156 36 170 54 182" fill="none" stroke="#ffd8f3" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <g className="m-wing-r">
            <path d="M210 150 C280 100 310 150 252 182 C280 212 248 240 206 200 Z" fill="#e6f5ff" fillOpacity=".82" stroke="#b9c8ff" strokeWidth="3" />
            <path d="M226 166 C252 156 264 170 246 182" fill="none" stroke="#ffd8f3" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      )}
      {outfit.wings === 'angel' && (
        <g className="m-wings m-wings-angel">
          <g className="m-wing-l">
            <path d="M84 148 C30 92 2 118 22 154 C8 168 20 192 42 188 C36 208 62 218 88 198 Z" fill="#fffdf8" stroke="#dce5ff" strokeWidth="3" strokeLinejoin="round" />
          </g>
          <g className="m-wing-r">
            <path d="M216 148 C270 92 298 118 278 154 C292 168 280 192 258 188 C264 208 238 218 212 198 Z" fill="#fffdf8" stroke="#dce5ff" strokeWidth="3" strokeLinejoin="round" />
          </g>
        </g>
      )}
      {outfit.wings === 'butterfly' && (
        <g className="m-wings m-wings-butterfly">
          <g className="m-wing-l">
            <path d="M90 156 C26 94 -6 142 36 180 C16 218 58 242 96 202 Z" fill="#ffb8de" fillOpacity=".9" stroke="#e480ba" strokeWidth="3" />
            <circle cx="48" cy="146" r="10" fill="#ffe794" opacity=".85" />
            <circle cx="54" cy="198" r="7" fill="#fff" opacity=".8" />
          </g>
          <g className="m-wing-r">
            <path d="M210 156 C274 94 306 142 264 180 C284 218 242 242 204 202 Z" fill="#ffb8de" fillOpacity=".9" stroke="#e480ba" strokeWidth="3" />
            <circle cx="252" cy="146" r="10" fill="#ffe794" opacity=".85" />
            <circle cx="246" cy="198" r="7" fill="#fff" opacity=".8" />
          </g>
        </g>
      )}
      {outfit.wings === 'comet' && (
        <g className="m-wings m-wings-comet">
          <g className="m-wing-l">
            <path d="M88 150 C20 96 -14 128 24 170 C4 188 18 216 56 206 C44 224 72 228 96 196 Z" fill="#9ea3ff" stroke="#ffe88a" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="40" cy="146" r="5" fill="#fff6a8" />
            <circle cx="62" cy="184" r="3.5" fill="#fff" />
          </g>
          <g className="m-wing-r">
            <path d="M212 150 C280 96 314 128 276 170 C296 188 282 216 244 206 C256 224 228 228 204 196 Z" fill="#9ea3ff" stroke="#ffe88a" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="260" cy="146" r="5" fill="#fff6a8" />
            <circle cx="238" cy="184" r="3.5" fill="#fff" />
          </g>
        </g>
      )}
      {outfit.wings === 'petalWings' && (
        <g className="m-wings m-wings-petal">
          <g className="m-wing-l">
            <path d="M90 152 C22 102 -8 148 42 184 C14 214 54 242 94 200 Z" fill="#ffc4df" fillOpacity=".88" stroke="#ec8ab6" strokeWidth="3" />
            <circle cx="52" cy="154" r="7" fill="#fff0f6" opacity=".8" />
          </g>
          <g className="m-wing-r">
            <path d="M210 152 C278 102 308 148 258 184 C286 214 246 242 206 200 Z" fill="#ffc4df" fillOpacity=".88" stroke="#ec8ab6" strokeWidth="3" />
            <circle cx="248" cy="154" r="7" fill="#fff0f6" opacity=".8" />
          </g>
        </g>
      )}
      {outfit.wings === 'auroraWings' && (
        <g className="m-wings m-wings-aurora">
          <g className="m-wing-l">
            <path d="M88 148 C18 90 -16 142 30 182 C8 214 50 244 94 198 Z" fill="#7cf7e4" fillOpacity=".76" stroke="#b594ff" strokeWidth="3.5" />
            <path d="M72 162 C44 148 30 172 52 186" stroke="#fff5b8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
          <g className="m-wing-r">
            <path d="M212 148 C282 90 316 142 270 182 C292 214 250 244 206 198 Z" fill="#7cf7e4" fillOpacity=".76" stroke="#b594ff" strokeWidth="3.5" />
            <path d="M228 162 C256 148 270 172 248 186" stroke="#fff5b8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        </g>
      )}

      {/* MAGICAL EFFECTS (behind glow) */}
      {outfit.effect === 'rainbowGlow' && (
        <g className="m-effect-rainbow ambient">
          <circle cx="150" cy="160" r="136" fill="none" stroke="#ff9ad0" strokeWidth="8" opacity=".4" />
          <circle cx="150" cy="160" r="126" fill="none" stroke="#ffe580" strokeWidth="6" opacity=".45" />
          <circle cx="150" cy="160" r="118" fill="none" stroke="#85e8ff" strokeWidth="5" opacity=".45" />
        </g>
      )}

      {/* CAPE */}
      {outfit.costume === 'cape' && (
        <g className="m-cape">
          <path d="M62 192 Q34 252 48 282 Q150 296 252 282 Q266 252 238 192 Z" fill="#5e4eb8" stroke="#3c2f85" strokeWidth="3" />
          <circle cx="96" cy="248" r="3.5" fill="#ffe78f" />
          <circle cx="204" cy="242" r="3" fill="#ffe78f" />
          <circle cx="150" cy="268" r="4" fill="#fff3b5" />
        </g>
      )}
    </g>
  );
}

/** Costumes, glasses, and extras rendered in front of Mochi's face/body. */
export function FrontAccessories({ outfit }: { outfit: Outfit }) {
  return (
    <g className="m-front-acc" aria-hidden="true" pointerEvents="none">
      {/* COSTUME (lower chest / collar) */}
      {outfit.costume === 'bowtie' && (
        <g transform="translate(150 226)">
          <path d="M0 0 L-28 -14 Q-36 0 -28 14 Z" fill="#ff89b5" stroke="#d95c8c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M0 0 L28 -14 Q36 0 28 14 Z" fill="#ff89b5" stroke="#d95c8c" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="-8" y="-8" width="16" height="16" rx="5" fill="#ffd966" stroke="#d9a838" strokeWidth="2" />
        </g>
      )}
      {outfit.costume === 'scarf' && (
        <g>
          <path d="M76 218 Q150 248 224 218 Q228 238 214 244 Q150 272 86 244 Q72 238 76 218 Z" fill="#ff8fa3" stroke="#d45d78" strokeWidth="2.5" />
          <path d="M98 226 L104 250 M132 236 L134 258 M168 236 L166 258 M202 226 L196 250" stroke="#fff3f6" strokeWidth="6" strokeLinecap="round" opacity=".8" />
          <path d="M188 236 L204 282 L226 274 L212 232 Z" fill="#ff8fa3" stroke="#d45d78" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M196 260 L218 252" stroke="#fff3f6" strokeWidth="5" strokeLinecap="round" opacity=".85" />
        </g>
      )}
      {outfit.costume === 'apron' && (
        <g>
          <path d="M104 220 Q150 232 196 220 L204 268 Q150 286 96 268 Z" fill="#fff6e0" stroke="#d8b882" strokeWidth="2.5" />
          <rect x="130" y="238" width="40" height="24" rx="6" fill="#ffe6b3" stroke="#d8b882" strokeWidth="2" />
          <circle cx="150" cy="248" r="5" fill="#ffd45e" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={150 + Math.cos((a * Math.PI) / 180) * 6} cy={248 + Math.sin((a * Math.PI) / 180) * 6} r="3" fill="#fff" />
          ))}
          <circle cx="150" cy="248" r="3" fill="#ff9a3c" />
        </g>
      )}
      {outfit.costume === 'cape' && (
        <g>
          <path d="M98 220 Q150 242 202 220" stroke="#5e4eb8" strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="150" cy="230" r="9" fill="#ffe066" stroke="#c99520" strokeWidth="2" />
          <path d="M150 223 l2 4 4.5 .6 -3.3 3.2 .8 4.4 -4 -2.2 -4 2.2 .8 -4.4 -3.3 -3.2 4.5 -.6z" fill="#fff9cc" />
        </g>
      )}
      {outfit.costume === 'lei' && (
        <g>
          {[
            [92, 224, '#ff90ba'], [114, 232, '#ffe06b'], [138, 238, '#fff'],
            [162, 238, '#ff90ba'], [186, 232, '#7ce0ff'], [208, 224, '#ffe06b'],
          ].map(([cx, cy, c], i) => (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 6.5} cy={Math.sin((a * Math.PI) / 180) * 6.5} r="5" fill={String(c)} />
              ))}
              <circle r="3.2" fill="#ffb02e" />
            </g>
          ))}
        </g>
      )}
      {outfit.costume === 'cloudDress' && (
        <g>
          <path d="M84 222 Q150 236 216 222 L232 276 Q192 288 150 278 Q108 288 68 276 Z" fill="#ffbcd9" stroke="#e27ba8" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M90 250 Q150 264 210 250" stroke="#fff3f8" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".8" />
          <circle cx="150" cy="236" r="6" fill="#fff6a8" />
        </g>
      )}
      {outfit.costume === 'raincoat' && (
        <g>
          <path d="M74 216 Q150 234 226 216 L236 270 Q150 290 64 270 Z" fill="#ffe16b" stroke="#dba625" strokeWidth="2.8" />
          <path d="M150 226 L150 278" stroke="#dba625" strokeWidth="2.5" />
          <circle cx="150" cy="242" r="4" fill="#ff8f6b" />
          <circle cx="150" cy="260" r="4" fill="#ff8f6b" />
        </g>
      )}
      {outfit.costume === 'dreamRobe' && (
        <g>
          <path d="M78 218 Q150 236 222 218 L234 278 Q150 294 66 278 Z" fill="#5e54bf" stroke="#3c348f" strokeWidth="2.6" />
          <path d="M110 256 l3 6 6 1 -4.5 4.2 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4.2 6 -1z" fill="#ffe78f" />
          <circle cx="188" cy="252" r="4" fill="#fff6c2" />
          <circle cx="150" cy="268" r="3" fill="#9cf6ff" />
        </g>
      )}
      {outfit.costume === 'winterCloak' && (
        <g>
          <path d="M72 214 Q150 232 228 214 L236 272 Q150 292 64 272 Z" fill="#85caff" stroke="#5398d4" strokeWidth="2.6" />
          <path d="M72 218 Q150 238 228 218" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="150" cy="226" r="8" fill="#ff9ac2" />
        </g>
      )}
      {outfit.costume === 'adventureVest' && (
        <g>
          <path d="M90 220 L138 228 L136 276 L80 268 Z" fill="#d9a66b" stroke="#9e6d3b" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M210 220 L162 228 L164 276 L220 268 Z" fill="#d9a66b" stroke="#9e6d3b" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="98" y="246" width="24" height="16" rx="4" fill="#e8c28a" stroke="#9e6d3b" strokeWidth="2" />
          <circle cx="184" cy="254" r="9" fill="#fff4d4" stroke="#9e6d3b" strokeWidth="2" />
          <path d="M184 248 L186 254 L184 260 L182 254 Z" fill="#ff6b6b" />
        </g>
      )}

      {/* SHOES */}
      {outfit.shoes === 'rainBoots' && (
        <g>
          <rect x="96" y="270" width="32" height="22" rx="10" fill="#ffd84d" stroke="#d49e1c" strokeWidth="2.5" />
          <rect x="172" y="270" width="32" height="22" rx="10" fill="#ffd84d" stroke="#d49e1c" strokeWidth="2.5" />
          <ellipse cx="104" cy="288" rx="16" ry="7" fill="#ffe478" stroke="#d49e1c" strokeWidth="2" />
          <ellipse cx="196" cy="288" rx="16" ry="7" fill="#ffe478" stroke="#d49e1c" strokeWidth="2" />
        </g>
      )}
      {outfit.shoes === 'petalSlippers' && (
        <g>
          <ellipse cx="110" cy="284" rx="19" ry="9" fill="#ffabc8" stroke="#db6d95" strokeWidth="2.2" />
          <ellipse cx="190" cy="284" rx="19" ry="9" fill="#ffabc8" stroke="#db6d95" strokeWidth="2.2" />
          <circle cx="110" cy="282" r="4" fill="#fff0f6" />
          <circle cx="190" cy="282" r="4" fill="#fff0f6" />
        </g>
      )}
      {outfit.shoes === 'snowBooties' && (
        <g>
          <ellipse cx="110" cy="283" rx="20" ry="11" fill="#8ad2ff" stroke="#5398c9" strokeWidth="2.2" />
          <ellipse cx="190" cy="283" rx="20" ry="11" fill="#8ad2ff" stroke="#5398c9" strokeWidth="2.2" />
          <path d="M94 276 Q110 270 126 276 M174 276 Q190 270 206 276" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" />
        </g>
      )}
      {outfit.shoes === 'starSneakers' && (
        <g>
          <rect x="92" y="274" width="38" height="18" rx="9" fill="#9a8cff" stroke="#5d4bc4" strokeWidth="2.2" />
          <rect x="170" y="274" width="38" height="18" rx="9" fill="#9a8cff" stroke="#5d4bc4" strokeWidth="2.2" />
          <circle cx="111" cy="283" r="4" fill="#ffe77a" />
          <circle cx="189" cy="283" r="4" fill="#ffe77a" />
        </g>
      )}

      {/* GLASSES */}
      {outfit.glasses === 'round' && (
        <g fill="rgba(255,255,255,.16)" stroke="#d9a441" strokeWidth="4.5" strokeLinecap="round">
          <circle cx="112" cy="152" r="29" />
          <circle cx="188" cy="152" r="29" />
          <path d="M141 152 Q150 144 159 152" fill="none" />
          <path d="M83 148 L66 142 M217 148 L234 142" fill="none" strokeWidth="3.5" />
        </g>
      )}
      {outfit.glasses === 'heart' && (
        <g>
          <path d="M112 174 C80 156 80 126 102 128 C108 128 112 136 112 136 C112 136 116 128 122 128 C144 126 144 156 112 174 Z" fill="#ff7cb5" fillOpacity=".35" stroke="#ff5c9e" strokeWidth="4" strokeLinejoin="round" />
          <path d="M188 174 C156 156 156 126 178 128 C184 128 188 136 188 136 C188 136 192 128 198 128 C220 126 220 156 188 174 Z" fill="#ff7cb5" fillOpacity=".35" stroke="#ff5c9e" strokeWidth="4" strokeLinejoin="round" />
          <path d="M140 144 Q150 138 160 144" fill="none" stroke="#ff5c9e" strokeWidth="4" strokeLinecap="round" />
        </g>
      )}
      {outfit.glasses === 'sunglasses' && (
        <g>
          <rect x="82" y="132" width="60" height="40" rx="16" fill="#2c3566" fillOpacity=".88" stroke="#ffe17c" strokeWidth="4" />
          <rect x="158" y="132" width="60" height="40" rx="16" fill="#2c3566" fillOpacity=".88" stroke="#ffe17c" strokeWidth="4" />
          <path d="M142 146 L158 146" stroke="#ffe17c" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M94 142 L106 142 M170 142 L182 142" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
        </g>
      )}
      {outfit.glasses === 'star' && (
        <g fill="#ffe066" fillOpacity=".35" stroke="#ffb72b" strokeWidth="4" strokeLinejoin="round">
          <path d="M112 118 L121 138 L143 141 L127 156 L131 178 L112 167 L93 178 L97 156 L81 141 L103 138 Z" />
          <path d="M188 118 L197 138 L219 141 L203 156 L207 178 L188 167 L169 178 L173 156 L157 141 L179 138 Z" />
          <path d="M140 148 L160 148" fill="none" strokeLinecap="round" />
        </g>
      )}
      {outfit.glasses === 'monocle' && (
        <g>
          <circle cx="188" cy="152" r="29" fill="rgba(255,255,255,.16)" stroke="#e0aa3a" strokeWidth="4.5" />
          <path d="M214 166 Q226 196 218 228" fill="none" stroke="#e0aa3a" strokeWidth="2.5" strokeDasharray="4 3" />
        </g>
      )}
      {outfit.glasses === 'sakuraSpecs' && (
        <g fill="rgba(255,190,220,.26)" stroke="#eb7cb0" strokeWidth="4">
          <ellipse cx="112" cy="152" rx="28" ry="23" />
          <ellipse cx="188" cy="152" rx="28" ry="23" />
          <path d="M140 152 Q150 144 160 152" fill="none" />
          <circle cx="84" cy="138" r="5" fill="#fff0f6" stroke="#eb7cb0" strokeWidth="2" />
          <circle cx="216" cy="138" r="5" fill="#fff0f6" stroke="#eb7cb0" strokeWidth="2" />
        </g>
      )}
      {outfit.glasses === 'visor' && (
        <g>
          <rect x="76" y="130" width="148" height="40" rx="20" fill="#a6e3ff" fillOpacity=".46" stroke="#b58cff" strokeWidth="4" />
          <path d="M90 142 L134 142 M162 142 L198 142" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".68" />
        </g>
      )}

      {/* EXTRAS */}
      {outfit.accessory === 'blushStars' && (
        <g fill="#ffe25a" stroke="#ffb82e" strokeWidth="1.2">
          <path d="M72 174 l2.5 5 5.5 .8 -4 3.8 .9 5.4 -4.9 -2.6 -4.9 2.6 .9 -5.4 -4 -3.8 5.5 -.8z" />
          <path d="M228 174 l2.5 5 5.5 .8 -4 3.8 .9 5.4 -4.9 -2.6 -4.9 2.6 .9 -5.4 -4 -3.8 5.5 -.8z" />
        </g>
      )}
      {outfit.accessory === 'bell' && (
        <g transform="translate(150 250)">
          <circle r="11" fill="#ffd84d" stroke="#c99018" strokeWidth="2.5" />
          <path d="M-8 0 Q0 4 8 0" fill="none" stroke="#c99018" strokeWidth="2" />
          <circle cx="0" cy="4.5" r="2.6" fill="#6b4a08" />
          <circle cx="-3.5" cy="-4" r="2.5" fill="#fff" opacity=".7" />
        </g>
      )}
      {outfit.accessory === 'flowerClip' && (
        <g transform="translate(218 106) scale(1.1)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 10} cy={Math.sin((a * Math.PI) / 180) * 10} r="7" fill="#fff" stroke="#ffd8eb" strokeWidth="1.5" />
          ))}
          <circle r="6" fill="#ffd147" />
        </g>
      )}
      {outfit.accessory === 'ribbon' && (
        <g transform="translate(214 114)">
          <path d="M-8 0 C-18 -14 -28 2 -14 12 Z" fill="#c7b5ff" stroke="#7c63d6" strokeWidth="2" />
          <path d="M8 0 C18 -14 28 2 14 12 Z" fill="#c7b5ff" stroke="#7c63d6" strokeWidth="2" />
          <path d="M0 10 A12 12 0 1 0 10 -6 A9 9 0 1 1 0 10 Z" fill="#ffe98a" stroke="#d49e1c" strokeWidth="1.5" transform="translate(0 18) scale(.9)" />
          <circle r="4.5" fill="#ffe98a" />
        </g>
      )}
      {outfit.accessory === 'halo' && (
        <g>
          <ellipse cx="150" cy="18" rx="46" ry="11" fill="none" stroke="#ffe77a" strokeWidth="7" />
          <ellipse cx="150" cy="18" rx="46" ry="11" fill="none" stroke="#fff9cc" strokeWidth="2.5" />
        </g>
      )}
      {outfit.accessory === 'musicNote' && (
        <g transform="translate(254 96)" className="ambient friend-bob">
          <path d="M0 24 L0 0 L16 -6 L16 18" fill="none" stroke="#ff98cb" strokeWidth="4" strokeLinecap="round" />
          <circle cx="-4" cy="24" r="6" fill="#ff98cb" />
          <circle cx="12" cy="18" r="6" fill="#ffd86b" />
        </g>
      )}
      {outfit.accessory === 'luckyClover' && (
        <g transform="translate(86 108)">
          <circle cx="-6" cy="-6" r="7" fill="#7be06b" />
          <circle cx="6" cy="-6" r="7" fill="#63cf54" />
          <circle cx="-6" cy="6" r="7" fill="#63cf54" />
          <circle cx="6" cy="6" r="7" fill="#7be06b" />
          <circle r="3" fill="#ffe680" />
        </g>
      )}

      {/* FRONT MAGICAL EFFECTS */}
      {outfit.effect === 'sparkleAura' && (
        <g className="m-effect-sparkle ambient" fill="#fff6a8" stroke="#ffd44d" strokeWidth="1.2">
          <path className="sp s1" d="M36 104 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" />
          <path className="sp s2" d="M264 88 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" />
          <path className="sp s3" d="M266 218 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" />
        </g>
      )}
      {outfit.effect === 'heartBubbles' && (
        <g className="ambient friend-bob" fill="#ff9ec8" opacity=".86">
          <path d="M38 124 c-6 -8 -16 0 -6 10 l6 6 6 -6 c10 -10 0 -18 -6 -10z" />
          <path d="M266 134 c-5 -6 -13 0 -5 8 l5 5 5 -5 c8 -8 0 -14 -5 -8z" fill="#ffc2df" />
          <circle cx="48" cy="220" r="6" fill="#ffd9ec" />
          <circle cx="256" cy="216" r="5" fill="#ffb8dc" />
        </g>
      )}
      {outfit.effect === 'fireflyRing' && (
        <g className="ambient pulse">
          <circle cx="38" cy="148" r="6" fill="#fff59e" />
          <circle cx="264" cy="128" r="5" fill="#b7fff0" />
          <circle cx="256" cy="226" r="6" fill="#fff59e" />
          <circle cx="48" cy="232" r="4.5" fill="#ffe27a" />
        </g>
      )}
    </g>
  );
}

/** Headwear rendered inside Mochi's `.m-hat` group so it bounces/pops on click. */
export function HatGraphic({ hatId }: { hatId: string }) {
  switch (hatId) {
    case 'party':
      return (
        <g transform="rotate(-9 150 46)">
          <ellipse cx="150" cy="46" rx="34" ry="8" fill="#ff7aa2" />
          <path d="M120 46 L150 -22 L180 46 Z" fill="#ffd45e" />
          <path d="M132 24 L168 24 L176 40 L124 40 Z" fill="#ff7aa2" opacity=".9" />
          <path d="M141 4 L159 4 L164 14 L136 14 Z" fill="#b79bff" opacity=".9" />
          <circle cx="150" cy="-24" r="8" fill="#fff" />
          <path d="M150 28 l2.5 5 5 .7 -3.7 3.6 .9 5 -4.7 -2.5 -4.7 2.5 .9 -5 -3.7 -3.6 5 -.7z" fill="#fff6a8" />
        </g>
      );
    case 'sprout':
      return (
        <g transform="translate(150 44)">
          <path d="M0 4 Q2 -16 0 -24" stroke="#4ead42" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M0 -18 C-16 -38 -40 -26 -24 -10 C-14 0 -4 -6 0 -18 Z" fill="#7be06b" stroke="#429e38" strokeWidth="2.5" />
          <path d="M0 -18 C16 -38 40 -26 24 -10 C14 0 4 -6 0 -18 Z" fill="#63cf54" stroke="#429e38" strokeWidth="2.5" />
        </g>
      );
    case 'flowerCrown':
      return (
        <g transform="translate(150 48)">
          <path d="M-54 6 Q0 -14 54 6" stroke="#5cc04c" strokeWidth="8" strokeLinecap="round" fill="none" />
          {[
            [-36, 0, '#ff8fb8'], [-18, -6, '#ffd45e'], [0, -8, '#fff'],
            [18, -6, '#b79bff'], [36, 0, '#7fd8ff'],
          ].map(([cx, cy, c], i) => (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 6.5} cy={Math.sin((a * Math.PI) / 180) * 6.5} r="5.5" fill={String(c)} />
              ))}
              <circle r="3.5" fill="#ffab2e" />
            </g>
          ))}
        </g>
      );
    case 'bunny':
      return (
        <g transform="translate(150 48)">
          <g transform="rotate(-14 -28 0)">
            <ellipse cx="-28" cy="-34" rx="16" ry="38" fill="#ffffff" stroke="#d5dff7" strokeWidth="3" />
            <ellipse cx="-28" cy="-30" rx="8" ry="26" fill="#ffc2d6" />
          </g>
          <g transform="rotate(14 28 0)">
            <ellipse cx="28" cy="-34" rx="16" ry="38" fill="#ffffff" stroke="#d5dff7" strokeWidth="3" />
            <ellipse cx="28" cy="-30" rx="8" ry="26" fill="#ffc2d6" />
          </g>
        </g>
      );
    case 'sunhat':
      return (
        <g transform="translate(150 46)">
          <ellipse cx="0" cy="4" rx="66" ry="16" fill="#f7d588" stroke="#c99c47" strokeWidth="2.5" />
          <path d="M-34 2 Q-32 -36 0 -36 Q32 -36 34 2 Z" fill="#fae1a0" stroke="#c99c47" strokeWidth="2.5" />
          <path d="M-33 -4 Q0 6 33 -4 L34 4 Q0 14 -34 4 Z" fill="#ff848f" />
          <circle cx="28" cy="0" r="8" fill="#fff" />
          <circle cx="28" cy="0" r="4" fill="#ffd45e" />
        </g>
      );
    case 'witch':
      return (
        <g transform="translate(150 46)">
          <ellipse cx="0" cy="4" rx="62" ry="14" fill="#6b52bf" stroke="#48338f" strokeWidth="2.5" />
          <path d="M-32 4 L-4 -54 L28 -34 L12 -18 L34 4 Z" fill="#7c63d6" stroke="#48338f" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M-28 -4 Q0 4 28 -4 L32 4 Q0 12 -32 4 Z" fill="#ffd45e" />
          <path d="M0 -24 l2.5 5 5 .7 -3.7 3.6 .9 5 -4.7 -2.5 -4.7 2.5 .9 -5 -3.7 -3.6 5 -.7z" fill="#fff6a8" />
        </g>
      );
    case 'beanie':
      return (
        <g transform="translate(150 46)">
          <path d="M-44 6 Q-44 -42 0 -42 Q44 -42 44 6 Z" fill="#85d8c8" stroke="#4ca898" strokeWidth="2.5" />
          <rect x="-48" y="-4" width="96" height="18" rx="9" fill="#ffadc4" stroke="#d4728e" strokeWidth="2.5" />
          <path d="M-28 -2 L-28 12 M-8 -2 L-8 12 M12 -2 L12 12 M32 -2 L32 12" stroke="#ffd8e4" strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="-46" r="13" fill="#fff5f8" stroke="#e3c5cf" strokeWidth="2" />
        </g>
      );
    case 'crown':
      return (
        <g transform="translate(150 46)">
          <path d="M-38 4 L-44 -32 L-16 -10 L0 -42 L16 -10 L44 -32 L38 4 Z" fill="#ffd84d" stroke="#c98e12" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="-18" cy="-8" r="5" fill="#ff6ea3" />
          <circle cx="0" cy="-12" r="6" fill="#6cc8ff" />
          <circle cx="18" cy="-8" r="5" fill="#ff6ea3" />
          <circle cx="-44" cy="-34" r="5" fill="#fff6a8" />
          <circle cx="0" cy="-44" r="6" fill="#fff6a8" />
          <circle cx="44" cy="-34" r="5" fill="#fff6a8" />
        </g>
      );
    case 'beret':
      return (
        <g transform="translate(150 48) rotate(-10)">
          <ellipse cx="0" cy="-6" rx="52" ry="22" fill="#d96c9e" stroke="#9e3d6b" strokeWidth="2.5" />
          <circle cx="0" cy="-28" r="6" fill="#9e3d6b" />
        </g>
      );
    case 'frogCap':
      return (
        <g transform="translate(150 46)">
          <path d="M-46 8 Q-44 -36 0 -36 Q44 -36 46 8 Z" fill="#7be07b" stroke="#3f993f" strokeWidth="2.6" />
          <circle cx="-26" cy="-32" r="14" fill="#7be07b" stroke="#3f993f" strokeWidth="2.4" />
          <circle cx="26" cy="-32" r="14" fill="#7be07b" stroke="#3f993f" strokeWidth="2.4" />
          <circle cx="-26" cy="-32" r="7" fill="#fff" />
          <circle cx="26" cy="-32" r="7" fill="#fff" />
          <circle cx="-26" cy="-32" r="3.5" fill="#214021" />
          <circle cx="26" cy="-32" r="3.5" fill="#214021" />
        </g>
      );
    case 'captain':
      return (
        <g transform="translate(150 46)">
          <path d="M-48 0 Q0 -40 48 0 L38 14 Q0 4 -38 14 Z" fill="#fffaf0" stroke="#4f6ca8" strokeWidth="2.6" />
          <path d="M-40 6 Q0 -4 40 6" stroke="#4f6ca8" strokeWidth="6" fill="none" />
          <circle cx="0" cy="-12" r="6" fill="#ffd84d" />
        </g>
      );
    case 'acornCap':
      return (
        <g transform="translate(150 46)">
          <path d="M-44 8 Q-40 -32 0 -32 Q40 -32 44 8 Q0 -2 -44 8 Z" fill="#b8764a" stroke="#7c4727" strokeWidth="2.6" />
          <path d="M-24 -8 L24 -8 M-16 -18 L16 -18" stroke="#7c4727" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M0 -32 Q4 -44 10 -46" stroke="#633a20" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'moonCrown':
      return (
        <g transform="translate(150 44)">
          <path d="M-42 6 Q0 -14 42 6" stroke="#d5bfff" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M0 -32 A16 16 0 1 0 12 -10 A12 12 0 1 1 0 -32 Z" fill="#ffe785" stroke="#d9a82b" strokeWidth="2" />
          <circle cx="-26" cy="-4" r="4.5" fill="#9cf6ff" />
          <circle cx="26" cy="-4" r="4.5" fill="#9cf6ff" />
        </g>
      );
    default:
      return null;
  }
}
