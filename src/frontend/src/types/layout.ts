import type { ComponentType } from '../backend';

export interface PlacedComponent {
  id: string;
  componentType: ComponentType;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}
