import { Variant_amp, Variant_mm } from '../backend';
import type { ComponentType } from '../backend';

export interface ComponentDefinition {
  type: 'mccb' | 'mcb' | 'contactor' | 'relay' | 'busbar';
  label: string;
  defaultRating?: number;
  defaultSize?: number;
  icon: string;
  color: string;
}

export const componentCatalog: ComponentDefinition[] = [
  {
    type: 'mccb',
    label: 'MCCB',
    defaultRating: 100,
    icon: '⚡',
    color: 'oklch(0.696 0.17 162.48)',
  },
  {
    type: 'mcb',
    label: 'MCB',
    defaultRating: 32,
    icon: '🔌',
    color: 'oklch(0.769 0.188 70.08)',
  },
  {
    type: 'contactor',
    label: 'Contactor',
    defaultRating: 40,
    icon: '🔗',
    color: 'oklch(0.488 0.243 264.376)',
  },
  {
    type: 'relay',
    label: 'Relay',
    defaultRating: 10,
    icon: '⚙️',
    color: 'oklch(0.645 0.246 16.439)',
  },
  {
    type: 'busbar',
    label: 'Busbar',
    defaultSize: 25,
    icon: '═',
    color: 'oklch(0.627 0.265 303.9)',
  },
];

export function createComponentType(
  type: ComponentDefinition['type'],
  ratingOrSize: number
): ComponentType {
  switch (type) {
    case 'mccb':
      return { __kind__: 'mccb', mccb: { rating: { value: ratingOrSize, unit: Variant_amp.amp } } };
    case 'mcb':
      return { __kind__: 'mcb', mcb: { rating: { value: ratingOrSize, unit: Variant_amp.amp } } };
    case 'contactor':
      return { __kind__: 'contactor', contactor: { rating: { value: ratingOrSize, unit: Variant_amp.amp } } };
    case 'relay':
      return { __kind__: 'relay', relay: { rating: { value: ratingOrSize, unit: Variant_amp.amp } } };
    case 'busbar':
      return { __kind__: 'busbar', busbar: { size: { value: ratingOrSize, unit: Variant_mm.mm } } };
  }
}

export function getComponentLabel(componentType: ComponentType): string {
  switch (componentType.__kind__) {
    case 'mccb':
      return `MCCB ${componentType.mccb.rating.value}A`;
    case 'mcb':
      return `MCB ${componentType.mcb.rating.value}A`;
    case 'contactor':
      return `Contactor ${componentType.contactor.rating.value}A`;
    case 'relay':
      return `Relay ${componentType.relay.rating.value}A`;
    case 'busbar':
      return `Busbar ${componentType.busbar.size.value}mm`;
  }
}

export function getComponentRatingOrSize(componentType: ComponentType): number {
  switch (componentType.__kind__) {
    case 'mccb':
      return componentType.mccb.rating.value;
    case 'mcb':
      return componentType.mcb.rating.value;
    case 'contactor':
      return componentType.contactor.rating.value;
    case 'relay':
      return componentType.relay.rating.value;
    case 'busbar':
      return componentType.busbar.size.value;
  }
}
