import React from 'react';

export const DefaultFloorplan: React.FC = () => {
  return (
    <svg
      viewBox="0 0 2048 930"
      className="absolute inset-0 h-full w-full select-none notranslate"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="archGrid"
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 64 0 L 0 0 0 64"
            fill="none"
            stroke="#e8eef3"
            strokeWidth="1"
          />
        </pattern>
        <pattern
          id="serviceHatch"
          width="16"
          height="16"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="16"
            stroke="#d8e3e9"
            strokeWidth="2"
          />
        </pattern>
        <marker
          id="pinkEntryArrow"
          markerWidth="18"
          markerHeight="18"
          refX="14"
          refY="9"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0 L18 9 L0 18 Z" fill="#c680b0" />
        </marker>
        <marker
          id="blueEntryArrow"
          markerWidth="18"
          markerHeight="18"
          refX="14"
          refY="9"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0 0 L18 9 L0 18 Z" fill="#579ce0" />
        </marker>
      </defs>

      {/* Clean White Architectural Canvas */}
      <rect x="0" y="0" width="2048" height="930" fill="#ffffff" />
      <rect x="0" y="0" width="2048" height="930" fill="url(#archGrid)" opacity="0.55" />

      {/* Large 1F Floor Index (matches venue signage posture) */}
      <text
        x="196"
        y="258"
        textAnchor="middle"
        fill="#3a3d40"
        fontSize="110"
        fontWeight="700"
        letterSpacing="-2"
      >
        1F
      </text>

      {/* West Outdoor Plaza & Convention Center Pointers */}
      <g>
        <text
          x="398"
          y="396"
          textAnchor="end"
          fill="#2d3748"
          fontSize="24"
          fontWeight="600"
        >
          戶外廣場
        </text>
        <text
          x="398"
          y="420"
          textAnchor="end"
          fill="#718096"
          fontSize="14"
          fontWeight="500"
        >
          Tree Gate
        </text>
        <line
          x1="444"
          y1="396"
          x2="408"
          y2="396"
          stroke="#2f8578"
          strokeWidth="3"
        />
        <polyline
          points="419,386 408,396 419,406"
          fill="none"
          stroke="#2f8578"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <line
          x1="214"
          y1="528"
          x2="448"
          y2="528"
          stroke="#c2a77d"
          strokeWidth="2.5"
          strokeDasharray="6 6"
        />
        <polyline
          points="226,519 214,528 226,537"
          fill="none"
          stroke="#c2a77d"
          strokeWidth="2.5"
        />
        <rect x="208" y="544" width="6" height="58" fill="#c2a77d" />
        <text
          x="224"
          y="572"
          fill="#746349"
          fontSize="23"
          fontWeight="600"
        >
          會議中心
        </text>
        <text
          x="224"
          y="594"
          fill="#9b8c74"
          fontSize="14"
        >
          Convention Center
        </text>
      </g>

      {/* Main Exhibition Building Footprint */}
      <rect
        x="456"
        y="108"
        width="1376"
        height="402"
        rx="2"
        fill="#ffffff"
        stroke="#2f8578"
        strokeWidth="3"
      />

      {/* North Facility Band */}
      <rect
        x="456"
        y="108"
        width="1376"
        height="78"
        fill="#e9f4f1"
        stroke="#2f8578"
        strokeWidth="1.5"
      />
      <g fill="url(#serviceHatch)" stroke="#88b8ae" strokeWidth="1">
        <rect x="506" y="108" width="176" height="78" />
        <rect x="780" y="108" width="170" height="78" />
        <rect x="1088" y="108" width="168" height="78" />
        <rect x="1434" y="108" width="176" height="78" />
      </g>

      {/* Central Exhibition Hall Partition Line */}
      <line
        x1="1062"
        y1="186"
        x2="1062"
        y2="378"
        stroke="#6aa99d"
        strokeWidth="2.5"
        strokeDasharray="8 8"
      />

      {/* West Vertical Service Strip */}
      <rect
        x="456"
        y="186"
        width="56"
        height="192"
        fill="#b8d5ce"
        stroke="#2f8578"
        strokeWidth="1.5"
      />

      {/* Hall F (Left) - Crisp Blue Square Badge [F] */}
      <g>
        <rect
          x="742"
          y="236"
          width="104"
          height="104"
          rx="8"
          fill="#579ce0"
        />
        <text
          x="794"
          y="310"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="66"
          fontWeight="700"
        >
          F
        </text>
      </g>

      {/* Hall E (Right) - Crisp Mauve-Pink Square Badge [E] */}
      <g>
        <rect
          x="1414"
          y="236"
          width="104"
          height="104"
          rx="8"
          fill="#c680b0"
        />
        <text
          x="1466"
          y="310"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="66"
          fontWeight="700"
        >
          E
        </text>
      </g>

      {/* South Facility / Corridor Service Strip */}
      <rect
        x="512"
        y="378"
        width="1320"
        height="54"
        fill="#e9f4f1"
        stroke="#2f8578"
        strokeWidth="1.5"
      />
      <g fill="url(#serviceHatch)" stroke="#88b8ae" strokeWidth="1">
        <rect x="524" y="378" width="168" height="54" />
        <rect x="780" y="378" width="210" height="54" />
        <rect x="1088" y="378" width="194" height="54" />
        <rect x="1508" y="378" width="182" height="54" />
      </g>

      {/* Doorway Arrows into F (740, 335) and E (1447, 335) */}
      <rect x="712" y="374" width="56" height="62" fill="#ffffff" />
      <line
        x1="740"
        y1="398"
        x2="740"
        y2="342"
        stroke="#579ce0"
        strokeWidth="4.5"
        markerEnd="url(#blueEntryArrow)"
      />

      <rect x="1419" y="374" width="56" height="62" fill="#ffffff" />
      <line
        x1="1447"
        y1="398"
        x2="1447"
        y2="342"
        stroke="#c680b0"
        strokeWidth="4.5"
        markerEnd="url(#pinkEntryArrow)"
      />

      {/* Main Indoor Public Corridor Centerline (y=430) */}
      <line
        x1="490"
        y1="430"
        x2="1800"
        y2="430"
        stroke="#cbd5e1"
        strokeWidth="1.5"
        strokeDasharray="10 10"
      />

      {/* Main South Entrance (1126, 515) */}
      <rect x="1076" y="498" width="100" height="22" fill="#ffffff" />
      <line
        x1="1076"
        y1="510"
        x2="1176"
        y2="510"
        stroke="#2f8578"
        strokeWidth="3.5"
      />
      <text
        x="1126"
        y="594"
        textAnchor="middle"
        fill="#1e293b"
        fontSize="26"
        fontWeight="700"
      >
        展覽館出入口
      </text>
      <text
        x="1126"
        y="618"
        textAnchor="middle"
        fill="#64748b"
        fontSize="16"
        fontWeight="500"
      >
        Entrance / Exit
      </text>

      {/* Exterior South Walkway Hint (y=550) */}
      <line
        x1="1126"
        y1="550"
        x2="1710"
        y2="550"
        stroke="#e2e8f0"
        strokeWidth="2"
        strokeDasharray="8 8"
      />

      {/* Orange Circular Designated Smoking Area Marker */}
      <g>
        <circle
          cx="1836"
          cy="570"
          r="66"
          fill="#f5820d"
        />
        <text
          x="1836"
          y="580"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="30"
          fontWeight="700"
        >
          吸菸區
        </text>
      </g>

      {/* North Arrow (bottom-right below smoking area) */}
      <g transform="translate(1882, 704)">
        <circle
          cx="0"
          cy="0"
          r="24"
          fill="#ffffff"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
        <path d="M0 -18 L6 12 L0 6 L-6 12 Z" fill="#475569" />
        <text
          x="0"
          y="39"
          textAnchor="middle"
          fill="#475569"
          fontSize="16"
          fontWeight="700"
        >
          N
        </text>
      </g>

      {/* Bottom Mini Legend: Public Spaces */}
      <g transform="translate(456, 686)">
        <text
          x="0"
          y="16"
          fill="#102a43"
          fontSize="20"
          fontWeight="700"
        >
          公共空間
        </text>
        <text
          x="92"
          y="16"
          fill="#627d98"
          fontSize="14"
        >
          Public Spaces
        </text>
        <line
          x1="0"
          y1="28"
          x2="420"
          y2="28"
          stroke="#2f8578"
          strokeWidth="2.5"
        />

        {/* [E] 展區 */}
        <rect x="0" y="44" width="38" height="38" rx="4" fill="#c680b0" />
        <text
          x="19"
          y="72"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="24"
          fontWeight="700"
        >
          E
        </text>
        <text x="50" y="64" fill="#102a43" fontSize="18" fontWeight="600">
          展區
        </text>
        <text x="50" y="81" fill="#627d98" fontSize="12">
          Exhibit Area E
        </text>

        {/* [F] 展區 */}
        <rect x="176" y="44" width="38" height="38" rx="4" fill="#579ce0" />
        <text
          x="195"
          y="72"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="24"
          fontWeight="700"
        >
          F
        </text>
        <text x="226" y="64" fill="#102a43" fontSize="18" fontWeight="600">
          展區
        </text>
        <text x="226" y="81" fill="#627d98" fontSize="12">
          Exhibit Area F
        </text>

        {/* Note */}
        <text
          x="0"
          y="132"
          fill="#627d98"
          fontSize="15"
        >
          內建 1F 示意平面圖 · 基準座標 2048 × 930（可於「底圖設定」上傳現場原圖）
        </text>
      </g>
    </svg>
  );
};
