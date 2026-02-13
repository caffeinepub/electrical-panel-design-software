// Electrical symbol definitions
import type { CadPoint } from './model';

export interface SymbolDefinition {
  id: string;
  name: string;
  category: string;
  paths: SymbolPath[];
  width: number;
  height: number;
}

export interface SymbolPath {
  type: 'line' | 'circle' | 'arc' | 'rect';
  points?: number[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  stroke?: string;
  fill?: string;
}

export const ELECTRICAL_SYMBOLS: SymbolDefinition[] = [
  {
    id: 'resistor',
    name: 'Resistor',
    category: 'passive',
    width: 60,
    height: 20,
    paths: [
      { type: 'line', points: [0, 10, 10, 10], stroke: '#ffffff' },
      { type: 'line', points: [10, 10, 15, 0, 20, 20, 25, 0, 30, 20, 35, 0, 40, 20, 45, 0, 50, 10], stroke: '#ffffff' },
      { type: 'line', points: [50, 10, 60, 10], stroke: '#ffffff' },
    ],
  },
  {
    id: 'capacitor',
    name: 'Capacitor',
    category: 'passive',
    width: 40,
    height: 30,
    paths: [
      { type: 'line', points: [0, 15, 15, 15], stroke: '#ffffff' },
      { type: 'line', points: [15, 5, 15, 25], stroke: '#ffffff' },
      { type: 'line', points: [25, 5, 25, 25], stroke: '#ffffff' },
      { type: 'line', points: [25, 15, 40, 15], stroke: '#ffffff' },
    ],
  },
  {
    id: 'inductor',
    name: 'Inductor',
    category: 'passive',
    width: 60,
    height: 20,
    paths: [
      { type: 'line', points: [0, 10, 10, 10], stroke: '#ffffff' },
      { type: 'arc', x: 15, y: 10, radius: 5, stroke: '#ffffff' },
      { type: 'arc', x: 25, y: 10, radius: 5, stroke: '#ffffff' },
      { type: 'arc', x: 35, y: 10, radius: 5, stroke: '#ffffff' },
      { type: 'arc', x: 45, y: 10, radius: 5, stroke: '#ffffff' },
      { type: 'line', points: [50, 10, 60, 10], stroke: '#ffffff' },
    ],
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'control',
    width: 50,
    height: 30,
    paths: [
      { type: 'line', points: [0, 15, 10, 15], stroke: '#ffffff' },
      { type: 'circle', x: 10, y: 15, radius: 2, fill: '#ffffff' },
      { type: 'line', points: [10, 15, 35, 5], stroke: '#ffffff' },
      { type: 'circle', x: 40, y: 15, radius: 2, fill: '#ffffff' },
      { type: 'line', points: [40, 15, 50, 15], stroke: '#ffffff' },
    ],
  },
  {
    id: 'ground',
    name: 'Ground',
    category: 'power',
    width: 30,
    height: 30,
    paths: [
      { type: 'line', points: [15, 0, 15, 15], stroke: '#ffffff' },
      { type: 'line', points: [5, 15, 25, 15], stroke: '#ffffff' },
      { type: 'line', points: [8, 20, 22, 20], stroke: '#ffffff' },
      { type: 'line', points: [11, 25, 19, 25], stroke: '#ffffff' },
    ],
  },
  {
    id: 'transformer',
    name: 'Transformer',
    category: 'power',
    width: 60,
    height: 50,
    paths: [
      { type: 'circle', x: 20, y: 25, radius: 15, stroke: '#ffffff', fill: 'none' },
      { type: 'circle', x: 40, y: 25, radius: 15, stroke: '#ffffff', fill: 'none' },
      { type: 'line', points: [0, 25, 5, 25], stroke: '#ffffff' },
      { type: 'line', points: [55, 25, 60, 25], stroke: '#ffffff' },
    ],
  },
];

export function getSymbolById(id: string): SymbolDefinition | undefined {
  return ELECTRICAL_SYMBOLS.find((s) => s.id === id);
}

export function getSymbolsByCategory(category: string): SymbolDefinition[] {
  return ELECTRICAL_SYMBOLS.filter((s) => s.category === category);
}
