'use client';

import React, { useMemo, useState } from 'react';
import { PCA } from 'ml-pca';
import { scaleLinear } from 'd3';

type Modality = 'text' | 'image' | 'audio';

export interface MapItem {
  id: string;
  text: string;
  type: Modality;
  embedding: number[] | null | undefined;
  similarity?: number;
}

interface Props {
  items: MapItem[];
  seedItem: MapItem | null;
  selectedItem: MapItem | null;
  onItemClick: (item: MapItem) => void;
  isStrongMatch: (item: MapItem) => boolean;
  isMediumMatch: (item: MapItem) => boolean;
}

const COLOR: Record<Modality, string> = {
  text:  '#3B82F6',
  image: '#8B5CF6',
  audio: '#10B981',
};

const W = 800;
const H = 500;
const PAD = 52;

export function EmbeddingMap({ items, seedItem, selectedItem, onItemClick, isStrongMatch, isMediumMatch }: Props) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Run PCA and scale to SVG coords
  const { dots, seedDot } = useMemo(() => {
    const valid = items.filter(i => i.embedding?.length);
    const seedNotInItems = seedItem?.embedding?.length && !valid.some(i => i.id === seedItem.id);
    const pcaInput = seedNotInItems ? [...valid, seedItem!] : valid;

    if (pcaInput.length < 3) return { dots: [], seedDot: null };

    let coords: number[][];
    try {
      const matrix = pcaInput.map(i => i.embedding as number[]);
      const pca = new PCA(matrix);
      const projected = pca.predict(matrix, { nComponents: 2 });
      coords = projected.to2DArray();
    } catch {
      return { dots: [], seedDot: null };
    }

    const allX = coords.map(c => c[0]);
    const allY = coords.map(c => c[1]);
    const xRange = Math.max(...allX) - Math.min(...allX) || 1;
    const yRange = Math.max(...allY) - Math.min(...allY) || 1;

    const xScale = scaleLinear().domain([Math.min(...allX) - xRange * 0.05, Math.max(...allX) + xRange * 0.05]).range([PAD, W - PAD]);
    const yScale = scaleLinear().domain([Math.min(...allY) - yRange * 0.05, Math.max(...allY) + yRange * 0.05]).range([H - PAD, PAD]);

    const itemDots = valid.map((item, i) => ({
      item,
      sx: xScale(coords[i][0]),
      sy: yScale(coords[i][1]),
    }));

    const sd = seedNotInItems ? {
      item: seedItem!,
      sx: xScale(coords[valid.length][0]),
      sy: yScale(coords[valid.length][1]),
    } : null;

    return { dots: itemDots, seedDot: sd };
  }, [items, seedItem]);

  const hasSeed = !!seedItem;
  const anySignificant = dots.some(d => isStrongMatch(d.item) || isMediumMatch(d.item));

  if (dots.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-black/30 dark:text-white/30 text-xs">
        Waiting for embeddings…
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Legend */}
      <div className="flex items-center gap-5 px-6 py-2.5 border-b border-black/5 dark:border-white/5 shrink-0">
        {(Object.entries(COLOR) as [Modality, string][]).map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">{type}</span>
          </div>
        ))}
        {hasSeed && (
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span className="text-[9px] font-bold uppercase tracking-widest opacity-40">seed</span>
          </div>
        )}
        <span className="ml-auto text-[9px] font-mono opacity-20">PCA · PC1 × PC2</span>
      </div>

      {/* Plot */}
      <div className="flex-1 overflow-hidden p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" style={{ maxHeight: '100%' }}>
          {/* Subtle axis guides */}
          <line x1={W / 2} y1={PAD / 2} x2={W / 2} y2={H - PAD / 2} stroke="currentColor" strokeOpacity={0.04} strokeDasharray="4 3" />
          <line x1={PAD / 2} y1={H / 2} x2={W - PAD / 2} y2={H / 2} stroke="currentColor" strokeOpacity={0.04} strokeDasharray="4 3" />

          {/* Dataset dots */}
          {dots.map(({ item, sx, sy }) => {
            const strong   = isStrongMatch(item);
            const medium   = isMediumMatch(item);
            const faded    = hasSeed && anySignificant && !strong && !medium;
            const hovered  = hoveredId === item.id;
            const selected = selectedItem?.id === item.id;
            const color    = COLOR[item.type];
            const r        = strong ? 7 : hovered || selected ? 7 : 5;
            const opacity  = faded ? 0.12 : strong ? 1 : medium ? 0.75 : hasSeed ? 0.45 : 0.8;

            return (
              <g
                key={item.id}
                transform={`translate(${sx},${sy})`}
                className="cursor-pointer"
                onClick={() => onItemClick(item)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Outer glow ring for strong matches */}
                {strong && (
                  <circle r={14} fill="none" stroke={color} strokeWidth={1.5} opacity={0.25} />
                )}

                <circle
                  r={r}
                  fill={color}
                  opacity={opacity}
                  stroke={selected ? 'white' : 'none'}
                  strokeWidth={selected ? 2 : 0}
                  style={{ transition: 'r 0.15s, opacity 0.2s' }}
                />

                {/* Similarity % — always visible on strong matches, on hover otherwise */}
                {(strong || (hovered && item.similarity !== undefined)) && !faded && (
                  <text
                    y={-12}
                    textAnchor="middle"
                    fill={color}
                    fontSize={8}
                    fontWeight="bold"
                    fontFamily="monospace"
                    opacity={0.9}
                  >
                    {item.similarity !== undefined ? `${Math.round(item.similarity * 100)}%` : ''}
                  </text>
                )}

                {/* Name label on hover */}
                {hovered && (
                  <text
                    y={r + 11}
                    textAnchor="middle"
                    fill="currentColor"
                    fontSize={9}
                    fontWeight={600}
                    opacity={0.65}
                    style={{ pointerEvents: 'none' }}
                  >
                    {item.text.length > 22 ? item.text.slice(0, 20) + '…' : item.text}
                  </text>
                )}
              </g>
            );
          })}

          {/* Seed dot (if it's an external query not in items[]) */}
          {seedDot && (
            <g
              transform={`translate(${seedDot.sx},${seedDot.sy})`}
              className="cursor-pointer"
              onClick={() => onItemClick(seedDot.item)}
              onMouseEnter={() => setHoveredId(seedDot.item.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <circle r={22} fill="#EAB308" opacity={0.08} />
              <circle r={14} fill="#EAB308" opacity={0.15} />
              <circle r={8}  fill="#EAB308" />
              <text y={-16} textAnchor="middle" fill="#EAB308" fontSize={8} fontWeight="bold" letterSpacing={1} opacity={0.9}>
                SEED
              </text>
              {hoveredId === seedDot.item.id && (
                <text y={20} textAnchor="middle" fill="currentColor" fontSize={9} fontWeight={600} opacity={0.65}>
                  {seedDot.item.text.length > 22 ? seedDot.item.text.slice(0, 20) + '…' : seedDot.item.text}
                </text>
              )}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
