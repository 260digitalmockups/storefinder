'use client';

import React from 'react';

interface StateStat {
  state: string;
  total: number;
  noWeb: number;
}

const AR_TILE_POS: Record<string, [number, number]> = {
  JUY: [1, 0], SAL: [2, 0], FOR: [4, 0],
  CAT: [1, 1], TUC: [2, 1], SGO: [3, 1], CHA: [4, 1], MIS: [5, 1],
  LRJ: [1, 2], SJU: [0, 2], COR: [2, 2], SFE: [3, 2], ERI: [4, 2], CTS: [5, 1],
  MZA: [0, 3], SLU: [1, 3], CBA: [2, 3], PBA: [3, 3], CABA: [4, 3],
  NQN: [0, 4], LPA: [1, 4], RNE: [1, 5],
  CHU: [1, 6], SCR: [1, 7], TDF: [1, 8],
};

const PROVINCE_TO_CODE: Record<string, string> = {
  CABA: 'CABA', 'CAPITAL FEDERAL': 'CABA', 'CIUDAD AUTÓNOMA DE BUENOS AIRES': 'CABA',
  'BUENOS AIRES': 'PBA', CÓRDOBA: 'CBA', CORDOBA: 'CBA', 'SANTA FE': 'SFE',
  MENDOZA: 'MZA', TUCUMÁN: 'TUC', TUCUMAN: 'TUC', SALTA: 'SAL',
  'RÍO NEGRO': 'RNE', 'RIO NEGRO': 'RNE', NEUQUÉN: 'NQN', NEUQUEN: 'NQN',
  CHUBUT: 'CHU', 'SANTA CRUZ': 'SCR', 'TIERRA DEL FUEGO': 'TDF',
  'ENTRE RÍOS': 'ERI', 'ENTRE RIOS': 'ERI', CORRIENTES: 'CTS', MISIONES: 'MIS',
  CHACO: 'CHA', FORMOSA: 'FOR', JUJUY: 'JUY', CATAMARCA: 'CAT',
  'LA RIOJA': 'LRJ', 'SAN JUAN': 'SJU', 'SAN LUIS': 'SLU', 'LA PAMPA': 'LPA',
  'SANTIAGO DEL ESTERO': 'SGO',
};

export default function ArgentinaMap({
  byState,
  onSelectState,
}: {
  byState: StateStat[];
  onSelectState: (state: string) => void;
}) {
  const statsByCode = new Map<string, StateStat>();
  for (const item of byState) {
    const raw = item.state.toUpperCase().trim();
    const code = AR_TILE_POS[raw] ? raw : PROVINCE_TO_CODE[raw] || raw;
    const prev = statsByCode.get(code) || { state: item.state, total: 0, noWeb: 0 };
    prev.total += item.total;
    prev.noWeb += item.noWeb;
    statsByCode.set(code, prev);
  }

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg viewBox="0 0 420 540" style={{ width: '100%', maxWidth: 420, height: 'auto', display: 'block', margin: '0 auto' }}>
        {Object.entries(AR_TILE_POS).map(([code, [col, row]]) => {
          const x = col * 66 + 12;
          const y = row * 58 + 12;
          const stat = statsByCode.get(code);
          const hasData = Boolean(stat && stat.total > 0);
          const fill = !hasData ? '#e2e8f0' : stat!.noWeb > 0 ? '#059669' : '#34d399';
          const textColor = hasData ? '#ffffff' : '#475569';

          return (
            <g
              key={code}
              onClick={() => stat && onSelectState(stat.state)}
              style={{ cursor: hasData ? 'pointer' : 'default' }}
            >
              <rect x={x} y={y} width={58} height={50} rx={10} fill={fill} stroke="#ffffff" strokeWidth={2} />
              <text x={x + 29} y={y + (hasData ? 22 : 30)} textAnchor="middle" fontSize="12" fontWeight="800" fill={textColor}>
                {code}
              </text>
              {hasData && (
                <text x={x + 29} y={y + 39} textAnchor="middle" fontSize="10" fontWeight="600" fill="#ecfdf5">
                  {stat!.total} ({stat!.noWeb})
                </text>
              )}
              <title>{hasData ? `${code}: ${stat!.total} negocios (${stat!.noWeb} sin website)` : `${code}: Sin datos aún`}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
