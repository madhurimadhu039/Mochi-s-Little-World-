export function FurnitureSvg({ id }: { id: string }) {
  switch (id) {
    case 'cloudBed':
      return (
        <svg viewBox="0 0 110 72" width="100%" height="100%" aria-hidden="true">
          <rect x="6" y="34" width="98" height="28" rx="12" fill="#d9e8ff" stroke="#99b6e6" strokeWidth="3" />
          <ellipse cx="30" cy="30" rx="18" ry="12" fill="#fff" stroke="#cad8f2" strokeWidth="2.5" />
          <path d="M12 40 Q56 26 100 40 L98 58 Q56 66 14 58 Z" fill="#ffb8d4" stroke="#db82a8" strokeWidth="2.5" />
          <circle cx="80" cy="48" r="4" fill="#fff5b8" />
        </svg>
      );
    case 'pastelSofa':
      return (
        <svg viewBox="0 0 106 64" width="100%" height="100%" aria-hidden="true">
          <rect x="10" y="10" width="86" height="32" rx="14" fill="#c7b5ff" stroke="#8a75d6" strokeWidth="3" />
          <rect x="4" y="26" width="98" height="28" rx="12" fill="#dfd4ff" stroke="#8a75d6" strokeWidth="3" />
          <rect x="14" y="52" width="8" height="8" rx="3" fill="#9a6b48" />
          <rect x="84" y="52" width="8" height="8" rx="3" fill="#9a6b48" />
        </svg>
      );
    case 'teaTable':
      return (
        <svg viewBox="0 0 78 52" width="100%" height="100%" aria-hidden="true">
          <rect x="12" y="24" width="7" height="24" rx="3" fill="#b38258" />
          <rect x="59" y="24" width="7" height="24" rx="3" fill="#b38258" />
          <ellipse cx="39" cy="24" rx="34" ry="11" fill="#f0d4a8" stroke="#b38258" strokeWidth="2.6" />
          <rect x="30" y="12" width="18" height="12" rx="5" fill="#fff" stroke="#a6b8e0" strokeWidth="2" />
          <circle cx="39" cy="12" r="3" fill="#ff9ac2" />
        </svg>
      );
    case 'cushions':
      return (
        <svg viewBox="0 0 54 40" width="100%" height="100%" aria-hidden="true">
          <ellipse cx="27" cy="24" rx="22" ry="13" fill="#ffe09e" stroke="#d9a64c" strokeWidth="2.5" />
          <circle cx="27" cy="22" r="4" fill="#ff9ac2" />
        </svg>
      );
    case 'rugRound':
      return (
        <svg viewBox="0 0 120 54" width="100%" height="100%" aria-hidden="true">
          <ellipse cx="60" cy="27" rx="54" ry="22" fill="#ffe5f0" stroke="#f0a8c8" strokeWidth="3" />
          <ellipse cx="60" cy="27" rx="38" ry="14" fill="#fff5fa" stroke="#ffc2dd" strokeWidth="2" strokeDasharray="5 5" />
        </svg>
      );
    case 'bookshelf':
      return (
        <svg viewBox="0 0 72 88" width="100%" height="100%" aria-hidden="true">
          <rect x="6" y="6" width="60" height="76" rx="6" fill="#d9b282" stroke="#966a3d" strokeWidth="3" />
          <rect x="12" y="14" width="48" height="20" rx="2" fill="#f7e8d0" />
          <rect x="12" y="40" width="48" height="20" rx="2" fill="#f7e8d0" />
          <rect x="16" y="18" width="8" height="16" rx="2" fill="#ff8fa8" />
          <rect x="26" y="20" width="8" height="14" rx="2" fill="#82c9ff" />
          <rect x="36" y="16" width="9" height="18" rx="2" fill="#b79bff" />
          <rect x="18" y="44" width="10" height="16" rx="2" fill="#7be0b8" />
          <circle cx="48" cy="52" r="6" fill="#ffe17c" />
        </svg>
      );
    case 'starLamp':
      return (
        <svg viewBox="0 0 48 78" width="100%" height="100%" aria-hidden="true">
          <rect x="21" y="34" width="6" height="36" rx="3" fill="#c9a875" />
          <ellipse cx="24" cy="70" rx="12" ry="5" fill="#b38d58" />
          <path d="M10 38 L16 14 L32 14 L38 38 Z" fill="#fff2a8" stroke="#e0b84c" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="24" cy="26" r="5" fill="#fff" opacity=".8" />
        </svg>
      );
    case 'plushie':
      return (
        <svg viewBox="0 0 48 54" width="100%" height="100%" aria-hidden="true">
          <circle cx="14" cy="14" r="6" fill="#d9a679" stroke="#9e6d45" strokeWidth="2" />
          <circle cx="34" cy="14" r="6" fill="#d9a679" stroke="#9e6d45" strokeWidth="2" />
          <circle cx="24" cy="24" r="13" fill="#e6bc93" stroke="#9e6d45" strokeWidth="2" />
          <ellipse cx="24" cy="40" rx="12" ry="10" fill="#e6bc93" stroke="#9e6d45" strokeWidth="2" />
          <circle cx="19" cy="23" r="2" fill="#3d2415" />
          <circle cx="29" cy="23" r="2" fill="#3d2415" />
          <circle cx="24" cy="28" r="2.2" fill="#633a22" />
        </svg>
      );
    case 'pottedFern':
      return (
        <svg viewBox="0 0 50 68" width="100%" height="100%" aria-hidden="true">
          <path d="M14 40 L36 40 L32 62 L18 62 Z" fill="#e89a78" stroke="#b36544" strokeWidth="2.2" />
          <path d="M25 40 Q10 24 8 10 M25 40 Q40 24 42 10 M25 40 Q25 18 25 8" stroke="#5cc464" strokeWidth="5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'glowLamp':
      return (
        <svg viewBox="0 0 52 70" width="100%" height="100%" aria-hidden="true">
          <rect x="20" y="34" width="12" height="28" rx="5" fill="#fff4e8" stroke="#cab2db" strokeWidth="2" />
          <path d="M6 38 Q26 6 46 38 Q26 44 6 38 Z" fill="#c8a2ff" stroke="#855ed1" strokeWidth="2.2" />
          <circle cx="18" cy="26" r="3.5" fill="#fff6b8" />
          <circle cx="32" cy="22" r="4" fill="#fff6b8" />
        </svg>
      );
    case 'bonsaiPot':
      return (
        <svg viewBox="0 0 60 74" width="100%" height="100%" aria-hidden="true">
          <path d="M14 50 L46 50 L40 68 L20 68 Z" fill="#9bc4e8" stroke="#5f8ab5" strokeWidth="2.2" />
          <path d="M30 50 Q26 36 34 26" stroke="#8a5a36" strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="20" cy="26" r="10" fill="#ff9ec8" />
          <circle cx="36" cy="18" r="12" fill="#ffb8d6" />
          <circle cx="44" cy="28" r="9" fill="#ff8fbe" />
        </svg>
      );
    case 'fishBowl':
      return (
        <svg viewBox="0 0 58 56" width="100%" height="100%" aria-hidden="true">
          <circle cx="29" cy="30" r="22" fill="#d9f4ff" fillOpacity=".8" stroke="#85c4e6" strokeWidth="2.8" />
          <path d="M10 30 Q29 36 48 30 A20 20 0 0 1 10 30 Z" fill="#7fd9ff" opacity=".7" />
          <ellipse cx="28" cy="34" rx="8" ry="5" fill="#ff9a6b" />
          <polygon points="36,34 42,29 42,39" fill="#ff9a6b" />
          <circle cx="25" cy="33" r="1.4" fill="#222" />
        </svg>
      );
    case 'pondLantern':
      return (
        <svg viewBox="0 0 50 58" width="100%" height="100%" aria-hidden="true">
          <ellipse cx="25" cy="46" rx="18" ry="6" fill="#5ec492" />
          <path d="M10 42 Q25 14 40 42 Z" fill="#ffb8de" stroke="#d472a4" strokeWidth="2" />
          <circle cx="25" cy="34" r="6" fill="#fff3a8" />
        </svg>
      );
    case 'dreamCrystal':
      return (
        <svg viewBox="0 0 56 78" width="100%" height="100%" aria-hidden="true">
          <ellipse cx="28" cy="68" rx="14" ry="5" fill="#b79bff" opacity=".35" />
          <polygon points="28,6 46,36 28,66 10,36" fill="#a6e8ff" stroke="#fff" strokeWidth="2.5" />
          <polygon points="28,14 38,36 28,56 18,36" fill="#d8b8ff" opacity=".82" />
        </svg>
      );
    case 'moonBed':
      return (
        <svg viewBox="0 0 118 80" width="100%" height="100%" aria-hidden="true">
          <path d="M14 26 Q18 70 60 70 Q102 70 106 26 Q88 52 60 52 Q32 52 14 26 Z" fill="#ffe785" stroke="#d4a026" strokeWidth="3" />
          <ellipse cx="58" cy="48" rx="34" ry="12" fill="#e6e0ff" stroke="#a694eb" strokeWidth="2.5" />
          <circle cx="96" cy="18" r="5" fill="#fff6b8" />
        </svg>
      );
    case 'friendPillow':
      return (
        <svg viewBox="0 0 60 48" width="100%" height="100%" aria-hidden="true">
          <path d="M30 42 C8 28 8 8 22 10 C27 10 30 16 30 16 C30 16 33 10 38 10 C52 8 52 28 30 42 Z" fill="#ff9ec8" stroke="#d66898" strokeWidth="2.5" />
        </svg>
      );
    default:
      return null;
  }
}
