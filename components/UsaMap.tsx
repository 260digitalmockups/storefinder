'use client';

import React from 'react';

interface StateStat {
  state: string;
  total: number;
  noWeb: number;
}

// Posiciones geográficas aproximadas (col, row) en cuadrícula de EE. UU. (12x8) para mapa visual limpio y exacto
const US_TILE_POS: Record<string, [number, number]> = {
  AK: [0, 0], ME: [11, 0],
  WA: [1, 1], MT: [2, 1], ND: [3, 1], MN: [4, 1], WI: [5, 1], MI: [6, 1], VT: [9, 1], NH: [10, 1], MA: [11, 1],
  OR: [1, 2], ID: [2, 2], WY: [3, 2], SD: [4, 2], IA: [5, 2], IL: [6, 2], IN: [7, 2], OH: [8, 2], PA: [9, 2], NY: [10, 2], CT: [11, 2], RI: [11, 3],
  CA: [1, 3], NV: [2, 3], UT: [3, 3], CO: [4, 3], NE: [5, 3], MO: [6, 3], KY: [7, 3], WV: [8, 3], VA: [9, 3], MD: [10, 3], NJ: [10, 4], DE: [11, 4],
  AZ: [2, 4], NM: [3, 4], KS: [4, 4], AR: [5, 4], TN: [6, 4], NC: [7, 4], SC: [8, 4], DC: [9, 4],
  OK: [4, 5], LA: [5, 5], MS: [6, 5], AL: [7, 5], GA: [8, 5],
  HI: [0, 6], TX: [4, 6], FL: [9, 6],
};

const STATE_NAMES_TO_CODE: Record<string, string> = {
  ALABAMA: 'AL', ALASKA: 'AK', ARIZONA: 'AZ', ARKANSAS: 'AR', CALIFORNIA: 'CA',
  COLORADO: 'CO', CONNECTICUT: 'CT', DELAWARE: 'DE', FLORIDA: 'FL', GEORGIA: 'GA',
  HAWAII: 'HI', IDAHO: 'ID', ILLINOIS: 'IL', INDIANA: 'IN', IOWA: 'IA',
  KANSAS: 'KS', KENTUCKY: 'KY', LOUISIANA: 'LA', MAINE: 'ME', MARYLAND: 'MD',
  MASSACHUSETTS: 'MA', MICHIGAN: 'MI', MINNESOTA: 'MN', MISSISSIPPI: 'MS', MISSOURI: 'MO',
  MONTANA: 'MT', NEBRASKA: 'NE', NEVADA: 'NV', 'NEW HAMPSHIRE': 'NH', 'NEW JERSEY': 'NJ',
  'NEW MEXICO': 'NM', 'NEW YORK': 'NY', 'NORTH CAROLINA': 'NC', 'NORTH DAKOTA': 'ND',
  OHIO: 'OH', OKLAHOMA: 'OK', OREGON: 'OR', PENNSYLVANIA: 'PA', 'RHODE ISLAND': 'RI',
  'SOUTH CAROLINA': 'SC', 'SOUTH DAKOTA': 'SD', TENNESSEE: 'TN', TEXAS: 'TX', UTAH: 'UT',
  VERMONT: 'VT', VIRGINIA: 'VA', WASHINGTON: 'WA', 'WEST VIRGINIA': 'WV', WISCONSIN: 'WI', WYOMING: 'WY',
};

export default function UsaMap({
  byState,
  onSelectState,
}: {
  byState: StateStat[];
  onSelectState: (state: string) => void;
}) {
  const statsByCode = new Map<string, StateStat>();
  for (const item of byState) {
    const raw = item.state.toUpperCase().trim();
    const code = US_TILE_POS[raw] ? raw : STATE_NAMES_TO_CODE[raw] || raw;
    const prev = statsByCode.get(code) || { state: item.state, total: 0, noWeb: 0 };
    prev.total += item.total;
    prev.noWeb += item.noWeb;
    statsByCode.set(code, prev);
  }

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg viewBox="0 0 760 440" style={{ width: '100%', maxWidth: 820, height: 'auto', display: 'block', margin: '0 auto' }}>
        {Object.entries(US_TILE_POS).map(([code, [col, row]]) => {
          const x = col * 62 + 12;
          const y = row * 58 + 12;
          const stat = statsByCode.get(code);
          const hasData = Boolean(stat && stat.total > 0);
          const fill = !hasData
            ? '#e2e8f0'
            : stat!.noWeb > 0
              ? '#059669'
              : '#34d399';
          const textColor = hasData ? '#ffffff' : '#475569';

          return (
            <g
              key={code}
              onClick={() => stat && onSelectState(stat.state)}
              style={{ cursor: hasData ? 'pointer' : 'default' }}
            >
              <rect
                x={x}
                y={y}
                width={54}
                height={50}
                rx={10}
                fill={fill}
                stroke="#ffffff"
                strokeWidth={2}
              />
              <text
                x={x + 27}
                y={y + (hasData ? 22 : 30)}
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill={textColor}
              >
                {code}
              </text>
              {hasData && (
                <text
                  x={x + 27}
                  y={y + 39}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#ecfdf5"
                >
                  {stat!.total} ({stat!.noWeb})
                </text>
              )}
              <title>
                {hasData
                  ? `${code}: ${stat!.total} negocios (${stat!.noWeb} sin website)`
                  : `${code}: Sin datos aún`}
              </title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
