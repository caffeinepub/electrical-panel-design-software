import type { ProjectComponent } from '../../backend';

export interface LoadSummary {
  totalLoad: number;
  componentCount: number;
  maxRating: number;
}

export interface BusbarRecommendation {
  recommendedSize: number;
  safetyFactor: number;
  isValid: boolean;
}

export interface MCCBRecommendation {
  rating: number;
  isValid: boolean;
}

export interface CableRecommendation {
  size: number;
  isValid: boolean;
}

export interface PanelSizingSummary {
  totalLoadKW: number;
  totalLoadAmperes: number;
  safetyMarginAmperes: number;
  safetyFactor: number;
  mccb: MCCBRecommendation;
  busbar: BusbarRecommendation;
  cable: CableRecommendation;
  componentCount: number;
}

// Standard voltage for calculations (3-phase, 400V)
const STANDARD_VOLTAGE = 400;
const POWER_FACTOR = 0.85;
const SAFETY_FACTOR = 1.25;

// Standard MCCB ratings in Amperes
const MCCB_RATINGS = [
  16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600,
];

// Cable sizing table: ampacity -> cable size (mm²)
const CABLE_SIZES = [
  { ampacity: 15, size: 1.5 },
  { ampacity: 20, size: 2.5 },
  { ampacity: 26, size: 4 },
  { ampacity: 34, size: 6 },
  { ampacity: 46, size: 10 },
  { ampacity: 63, size: 16 },
  { ampacity: 85, size: 25 },
  { ampacity: 112, size: 35 },
  { ampacity: 138, size: 50 },
  { ampacity: 179, size: 70 },
  { ampacity: 221, size: 95 },
  { ampacity: 261, size: 120 },
  { ampacity: 301, size: 150 },
  { ampacity: 361, size: 185 },
  { ampacity: 424, size: 240 },
  { ampacity: 486, size: 300 },
];

// Busbar sizing table
const BUSBAR_SIZES = [
  { rating: 10, size: 4 },
  { rating: 20, size: 6 },
  { rating: 55, size: 10 },
  { rating: 70, size: 16 },
  { rating: 100, size: 25 },
  { rating: 150, size: 35 },
  { rating: 199, size: 50 },
  { rating: 239, size: 70 },
];

export function calculateLoadSummary(components: ProjectComponent[]): LoadSummary {
  let totalLoad = 0;
  let maxRating = 0;

  components.forEach((comp) => {
    let rating = 0;
    switch (comp.componentType.__kind__) {
      case 'mccb':
        rating = comp.componentType.mccb.rating.value;
        break;
      case 'mcb':
        rating = comp.componentType.mcb.rating.value;
        break;
      case 'contactor':
        rating = comp.componentType.contactor.rating.value;
        break;
      case 'relay':
        rating = comp.componentType.relay.rating.value;
        break;
    }
    totalLoad += rating * comp.quantity;
    maxRating = Math.max(maxRating, rating);
  });

  return {
    totalLoad,
    componentCount: components.length,
    maxRating,
  };
}

export function recommendBusbarSize(totalLoad: number): BusbarRecommendation {
  const requiredCapacity = totalLoad * SAFETY_FACTOR;
  const recommended = BUSBAR_SIZES.find((b) => b.rating >= requiredCapacity);

  return {
    recommendedSize: recommended?.size || BUSBAR_SIZES[BUSBAR_SIZES.length - 1].size,
    safetyFactor: SAFETY_FACTOR,
    isValid: !!recommended,
  };
}

export function recommendMCCBSize(safetyMarginAmperes: number): MCCBRecommendation {
  const recommended = MCCB_RATINGS.find((rating) => rating >= safetyMarginAmperes);

  return {
    rating: recommended || MCCB_RATINGS[MCCB_RATINGS.length - 1],
    isValid: !!recommended,
  };
}

export function recommendCableSize(safetyMarginAmperes: number): CableRecommendation {
  const recommended = CABLE_SIZES.find((cable) => cable.ampacity >= safetyMarginAmperes);

  return {
    size: recommended?.size || CABLE_SIZES[CABLE_SIZES.length - 1].size,
    isValid: !!recommended,
  };
}

export function convertAmperesToKW(amperes: number): number {
  // P(kW) = √3 × V × I × PF / 1000
  // For 3-phase: P = 1.732 × 400 × I × 0.85 / 1000
  return (Math.sqrt(3) * STANDARD_VOLTAGE * amperes * POWER_FACTOR) / 1000;
}

export function convertKWToAmperes(kw: number): number {
  // I = P(kW) × 1000 / (√3 × V × PF)
  return (kw * 1000) / (Math.sqrt(3) * STANDARD_VOLTAGE * POWER_FACTOR);
}

export function calculatePanelSizingSummary(components: ProjectComponent[]): PanelSizingSummary {
  const loadSummary = calculateLoadSummary(components);
  const totalLoadAmperes = loadSummary.totalLoad;
  const totalLoadKW = convertAmperesToKW(totalLoadAmperes);
  const safetyMarginAmperes = totalLoadAmperes * SAFETY_FACTOR;

  const mccb = recommendMCCBSize(safetyMarginAmperes);
  const busbar = recommendBusbarSize(totalLoadAmperes);
  const cable = recommendCableSize(safetyMarginAmperes);

  return {
    totalLoadKW,
    totalLoadAmperes,
    safetyMarginAmperes,
    safetyFactor: SAFETY_FACTOR,
    mccb,
    busbar,
    cable,
    componentCount: loadSummary.componentCount,
  };
}
