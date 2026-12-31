/**
 * 10 ilustraciones editoriales SVG 16:10 a medida para el catálogo del HUB,
 * respetando la paleta hexadecimal y motivos arquitectónicos/temáticos de cada GDD.
 */
export function GameCoverArt({ gameId, className = '' }: { gameId: string; className?: string }) {
  switch (gameId) {
    case 'infinite-foundry':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Infinite Foundry"
        >
          <defs>
            <linearGradient id="if-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14161A" />
              <stop offset="65%" stopColor="#261914" />
              <stop offset="100%" stopColor="#5C2810" />
            </linearGradient>
            <radialGradient id="if-glow" cx="72%" cy="42%" r="48%">
              <stop offset="0%" stopColor="#FF6B1A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FF6B1A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="400" fill="url(#if-bg)" />
          <rect width="640" height="400" fill="url(#if-glow)" />
          <circle
            cx="465"
            cy="175"
            r="118"
            stroke="#38BDF8"
            strokeOpacity="0.35"
            strokeWidth="2.5"
            strokeDasharray="10 10"
            fill="none"
          />
          <circle
            cx="465"
            cy="175"
            r="78"
            stroke="#FF6B1A"
            strokeWidth="5"
            fill="#1F242C"
            fillOpacity="0.7"
          />
          <circle cx="465" cy="175" r="34" fill="#FF6B1A" fillOpacity="0.9" />
          <g fill="#1F242C" stroke="#FF6B1A" strokeOpacity="0.45" strokeWidth="2">
            <rect x="64" y="230" width="54" height="170" />
            <rect x="130" y="180" width="66" height="220" stroke="#38BDF8" strokeOpacity="0.5" />
            <rect x="210" y="255" width="84" height="145" />
            <rect x="308" y="210" width="44" height="190" stroke="#E8A849" strokeOpacity="0.45" />
          </g>
          <path
            d="M0 320 L140 265 L250 288 L370 215 L465 175 L640 120"
            stroke="#FF6B1A"
            strokeWidth="3.5"
            fill="none"
          />
          <path
            d="M0 348 L190 302 L320 318 L465 250 L640 210"
            stroke="#38BDF8"
            strokeOpacity="0.65"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      );
    case 'void-corporation':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Void Corporation"
        >
          <defs>
            <linearGradient id="vc-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0D1021" />
              <stop offset="100%" stopColor="#1E2542" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#vc-bg)" />
          <circle
            cx="480"
            cy="290"
            r="185"
            fill="#161B33"
            stroke="#D4AF37"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <ellipse
            cx="480"
            cy="290"
            rx="260"
            ry="44"
            transform="rotate(-14 480 290)"
            stroke="#D4AF37"
            strokeOpacity="0.6"
            strokeWidth="2.5"
            fill="none"
          />
          <g fill="#0D1021" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="2">
            <rect x="130" y="96" width="52" height="220" />
            <rect x="192" y="64" width="68" height="252" />
            <rect x="270" y="132" width="46" height="184" />
          </g>
          <g stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.5">
            <path d="M204 84h44M204 104h44M204 124h44M204 144h44M142 118h28M142 138h28" />
          </g>
          <path
            d="M40 315 L110 280 L175 292 L245 230 L325 248 L415 162 L525 110 L600 94"
            stroke="#22C55E"
            strokeWidth="3"
            fill="none"
          />
          <circle cx="525" cy="110" r="6" fill="#22C55E" />
        </svg>
      );
    case 'dungeon-rebirth':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Dungeon Rebirth"
        >
          <defs>
            <linearGradient id="dr-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120E18" />
              <stop offset="70%" stopColor="#261428" />
              <stop offset="100%" stopColor="#3B1224" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#dr-bg)" />
          <path
            d="M180 400 V190 C180 95 255 45 320 45 C385 45 460 95 460 190 V400"
            stroke="#F59E0B"
            strokeOpacity="0.5"
            strokeWidth="4"
            fill="#1A1221"
          />
          <path
            d="M225 400 V210 C225 140 275 100 320 100 C365 100 415 140 415 210 V400"
            stroke="#E11D48"
            strokeOpacity="0.7"
            strokeWidth="2.5"
            fill="#120E18"
          />
          <path
            d="M320 120 L365 215 L320 310 L275 215 Z"
            fill="#E11D48"
            fillOpacity="0.22"
            stroke="#E11D48"
            strokeWidth="3"
          />
          <circle cx="320" cy="215" r="24" fill="#F59E0B" fillOpacity="0.88" />
          <circle
            cx="320"
            cy="215"
            r="52"
            stroke="#14B8A6"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="8 6"
            fill="none"
          />
          <path
            d="M90 400 L140 280 L190 400 M450 400 L500 265 L550 400"
            fill="#1A1221"
            stroke="#F59E0B"
            strokeOpacity="0.3"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'the-last-expedition':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de The Last Expedition"
        >
          <defs>
            <linearGradient id="le-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1A1B1E" />
              <stop offset="60%" stopColor="#232B34" />
              <stop offset="100%" stopColor="#183844" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#le-bg)" />
          <g stroke="#D6C7A9" strokeOpacity="0.18" strokeWidth="1.2" fill="none">
            <path d="M0 120 Q180 70 360 130 T640 90" />
            <path d="M0 165 Q200 110 380 175 T640 135" />
            <path d="M0 215 Q220 155 400 220 T640 185" />
          </g>
          <path
            d="M0 320 L130 205 L245 268 L370 155 L495 245 L640 175 V400 H0 Z"
            fill="#262930"
            stroke="#67E8F9"
            strokeOpacity="0.4"
            strokeWidth="2"
          />
          <path
            d="M120 340 L215 305 L310 278 L420 220 L515 162"
            stroke="#F97316"
            strokeWidth="3.5"
            strokeDasharray="8 6"
            fill="none"
          />
          <circle cx="515" cy="162" r="9" fill="#F97316" />
          <circle
            cx="515"
            cy="162"
            r="24"
            stroke="#F97316"
            strokeOpacity="0.55"
            strokeWidth="2"
            fill="none"
          />
          <circle cx="120" cy="340" r="6" fill="#67E8F9" />
        </svg>
      );
    case 'perfect-arrangement':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Perfect Arrangement"
        >
          <rect width="640" height="400" fill="#F7F3EC" />
          <rect
            x="112"
            y="54"
            width="416"
            height="292"
            rx="18"
            fill="#EFE8DC"
            stroke="#5C4B3B"
            strokeWidth="10"
          />
          <rect x="136" y="78" width="144" height="114" rx="10" fill="#D96B43" />
          <rect x="294" y="78" width="110" height="114" rx="10" fill="#6B9080" />
          <rect x="418" y="78" width="86" height="244" rx="10" fill="#3B5B92" />
          <rect x="136" y="206" width="90" height="116" rx="10" fill="#5C4B3B" />
          <rect x="240" y="206" width="164" height="52" rx="10" fill="#E8A849" />
          <rect x="240" y="270" width="164" height="52" rx="10" fill="#C98A6D" />
          <circle cx="208" cy="135" r="24" fill="#F7F3EC" fillOpacity="0.4" />
          <circle cx="349" cy="135" r="22" fill="#F7F3EC" fillOpacity="0.35" />
          <circle cx="461" cy="196" r="18" fill="#F7F3EC" fillOpacity="0.35" />
        </svg>
      );
    case 'warehouse-architect':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Warehouse Architect"
        >
          <rect width="640" height="400" fill="#111827" />
          <g stroke="#3B82F6" strokeOpacity="0.16" strokeWidth="1">
            {Array.from({ length: 16 }).map((_, i) => (
              <line key={`vx-${i}`} x1={i * 40} y1="0" x2={i * 40} y2="400" />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={`hy-${i}`} x1="0" y1={i * 40} x2="640" y2={i * 40} />
            ))}
          </g>
          <g fill="#1E293B" stroke="#3B82F6" strokeWidth="2">
            <rect x="80" y="80" width="160" height="52" rx="4" />
            <rect x="80" y="160" width="160" height="52" rx="4" />
            <rect x="280" y="80" width="160" height="52" rx="4" />
            <rect x="280" y="160" width="160" height="52" rx="4" stroke="#38BDF8" />
            <rect
              x="80"
              y="260"
              width="360"
              height="58"
              rx="4"
              stroke="#FB7185"
              strokeOpacity="0.8"
            />
          </g>
          <path
            d="M520 60 V340 H460 V236 H60 V146 H500"
            stroke="#FACC15"
            strokeWidth="4"
            fill="none"
            strokeDasharray="10 6"
          />
          <rect x="498" y="130" width="34" height="32" rx="6" fill="#FACC15" />
          <rect x="242" y="220" width="34" height="32" rx="6" fill="#FACC15" />
        </svg>
      );
    case 'kingdoms-of-ash':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Kingdoms of Ash"
        >
          <defs>
            <linearGradient id="ka-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#141214" />
              <stop offset="65%" stopColor="#26181A" />
              <stop offset="100%" stopColor="#421220" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#ka-bg)" />
          <polygon
            points="0,400 180,210 340,400"
            fill="#211C1E"
            stroke="#C89B3C"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <polygon
            points="220,400 430,150 640,400"
            fill="#1C261E"
            stroke="#2E6F40"
            strokeOpacity="0.7"
            strokeWidth="2.5"
          />
          <path
            d="M270 300 V155 L290 135 L310 155 V175 H330 V130 L350 110 L370 130 V300 Z"
            fill="#2E272A"
            stroke="#C89B3C"
            strokeWidth="3"
          />
          <rect x="338" y="155" width="24" height="46" rx="12" fill="#9F1239" />
          <path d="M350 62 L350 110" stroke="#C89B3C" strokeWidth="3" />
          <polygon
            points="350,64 398,78 350,92"
            fill="#9F1239"
            stroke="#C89B3C"
            strokeWidth="1.5"
          />
          <circle cx="150" cy="95" r="3" fill="#C89B3C" />
          <circle cx="490" cy="110" r="2.5" fill="#C89B3C" />
          <circle cx="545" cy="180" r="3" fill="#F97316" />
        </svg>
      );
    case 'neural-network':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Neural Network"
        >
          <rect width="640" height="400" fill="#06090F" />
          <g stroke="#00E5FF" strokeOpacity="0.35" strokeWidth="1.8">
            <line x1="120" y1="120" x2="270" y2="95" />
            <line x1="120" y1="120" x2="270" y2="200" />
            <line x1="120" y1="200" x2="270" y2="200" />
            <line x1="120" y1="280" x2="270" y2="305" />
            <line x1="120" y1="280" x2="270" y2="200" />
            <line x1="270" y1="95" x2="430" y2="145" stroke="#A855F7" strokeOpacity="0.55" />
            <line x1="270" y1="200" x2="430" y2="145" stroke="#A855F7" strokeOpacity="0.55" />
            <line x1="270" y1="200" x2="430" y2="255" stroke="#00E5FF" strokeOpacity="0.55" />
            <line x1="270" y1="305" x2="430" y2="255" stroke="#A855F7" strokeOpacity="0.55" />
            <line x1="430" y1="145" x2="540" y2="200" stroke="#F59E0B" strokeOpacity="0.8" />
            <line x1="430" y1="255" x2="540" y2="200" stroke="#F59E0B" strokeOpacity="0.8" />
          </g>
          <circle
            cx="540"
            cy="200"
            r="76"
            stroke="#A855F7"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="8 8"
            fill="none"
          />
          <g fill="#0F1624" stroke="#00E5FF" strokeWidth="3">
            <circle cx="120" cy="120" r="14" />
            <circle cx="120" cy="200" r="14" />
            <circle cx="120" cy="280" r="14" />
            <circle cx="270" cy="95" r="16" stroke="#A855F7" />
            <circle cx="270" cy="200" r="18" />
            <circle cx="270" cy="305" r="16" stroke="#A855F7" />
            <circle cx="430" cy="145" r="18" stroke="#A855F7" />
            <circle cx="430" cy="255" r="18" />
            <circle cx="540" cy="200" r="24" fill="#182338" stroke="#F59E0B" />
          </g>
        </svg>
      );
    case 'arcane-alchemist':
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Arcane Alchemist"
        >
          <defs>
            <linearGradient id="aa-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0D1916" />
              <stop offset="100%" stopColor="#1B362F" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#aa-bg)" />
          <circle
            cx="320"
            cy="200"
            r="138"
            stroke="#D9A441"
            strokeOpacity="0.4"
            strokeWidth="2"
            fill="none"
          />
          <polygon
            points="320,86 420,258 220,258"
            stroke="#D9A441"
            strokeOpacity="0.55"
            strokeWidth="2.5"
            fill="none"
          />
          <path
            d="M286 96 H354 V162 L408 292 C416 312 402 332 380 332 H260 C238 332 224 312 232 292 L286 162 Z"
            fill="#152823"
            stroke="#D9A441"
            strokeWidth="3.5"
          />
          <path
            d="M250 264 H390 L402 296 C407 308 398 320 384 320 H256 C242 320 233 308 238 296 Z"
            fill="#10B981"
            fillOpacity="0.82"
          />
          <circle cx="304" cy="222" r="10" fill="#D946EF" fillOpacity="0.85" />
          <circle cx="342" cy="186" r="7" fill="#D946EF" fillOpacity="0.7" />
          <circle cx="318" cy="285" r="11" fill="#D9A441" fillOpacity="0.5" />
        </svg>
      );
    case 'chronos-protocol':
    default:
      return (
        <svg
          viewBox="0 0 640 400"
          className={className}
          role="img"
          aria-label="Arte conceptual de Chronos Protocol"
        >
          <rect width="640" height="400" fill="#0A0F1C" />
          <g strokeWidth="3" fill="none">
            <path
              d="M0 120 C160 120 220 185 320 185 C420 185 480 95 640 95"
              stroke="#22D3EE"
              strokeOpacity="0.75"
            />
            <path d="M0 200 C180 200 220 200 320 200 C420 200 480 200 640 200" stroke="#EAB308" />
            <path
              d="M0 280 C160 280 220 215 320 215 C420 215 480 305 640 305"
              stroke="#F43F5E"
              strokeOpacity="0.78"
            />
          </g>
          <circle
            cx="320"
            cy="200"
            r="122"
            stroke="#EAB308"
            strokeOpacity="0.45"
            strokeWidth="3"
            fill="#0A0F1C"
            fillOpacity="0.55"
          />
          <circle
            cx="320"
            cy="200"
            r="92"
            stroke="#22D3EE"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeDasharray="6 8"
            fill="none"
          />
          <line
            x1="320"
            y1="200"
            x2="320"
            y2="122"
            stroke="#EAB308"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="320"
            y1="200"
            x2="378"
            y2="232"
            stroke="#22D3EE"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="320" cy="200" r="10" fill="#EAB308" />
        </svg>
      );
  }
}
