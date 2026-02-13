import { Calculator, AlertTriangle } from 'lucide-react';
import type { ProjectComponent } from '../../backend';
import { calculatePanelSizingSummary } from '../../lib/calculations/electrical';

interface CalculationsPanelProps {
  components: ProjectComponent[];
}

export default function CalculationsPanel({ components }: CalculationsPanelProps) {
  if (components.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Calculator className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-lg">Auto Calculations</h3>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          Add components to see calculations
        </div>
      </div>
    );
  }

  const summary = calculatePanelSizingSummary(components);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 pb-2 border-b border-border">
        <Calculator className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-lg">Auto Calculations</h3>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {/* Load Summary */}
        <div className="space-y-4">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Load Summary
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Total Load</span>
              <span className="text-xl font-bold text-primary">{summary.totalLoadKW.toFixed(2)} kW</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Current</span>
              <span className="text-xl font-bold">{summary.totalLoadAmperes.toFixed(1)} A</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Safety Margin</span>
              <span className="text-xl font-bold text-accent">{summary.safetyMarginAmperes.toFixed(1)} A</span>
            </div>
          </div>
        </div>

        {/* MCCB Sizing */}
        <div className="space-y-4 border-l border-border pl-6">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            MCCB Sizing
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Recommended</span>
              <span className="text-xl font-bold text-accent">{summary.mccb.rating} A</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status</span>
              <span
                className={`text-xs font-medium px-2 py-1 rounded ${
                  summary.mccb.isValid
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}
              >
                {summary.mccb.isValid ? 'Valid' : 'Review'}
              </span>
            </div>
            {!summary.mccb.isValid && (
              <div className="flex items-start gap-1 text-xs text-yellow-400">
                <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                <span>Exceeds standard ratings</span>
              </div>
            )}
          </div>
        </div>

        {/* Busbar Sizing */}
        <div className="space-y-4 border-l border-border pl-6">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Busbar Sizing
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Recommended</span>
              <span className="text-xl font-bold text-accent">{summary.busbar.recommendedSize} mm²</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status</span>
              <span
                className={`text-xs font-medium px-2 py-1 rounded ${
                  summary.busbar.isValid
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}
              >
                {summary.busbar.isValid ? 'Valid' : 'Review'}
              </span>
            </div>
            {!summary.busbar.isValid && (
              <div className="flex items-start gap-1 text-xs text-yellow-400">
                <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                <span>Exceeds standard sizes</span>
              </div>
            )}
          </div>
        </div>

        {/* Cable Sizing */}
        <div className="space-y-4 border-l border-border pl-6">
          <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Cable Sizing
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-sm text-muted-foreground">Recommended</span>
              <span className="text-xl font-bold text-accent">{summary.cable.size} mm²</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status</span>
              <span
                className={`text-xs font-medium px-2 py-1 rounded ${
                  summary.cable.isValid
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                }`}
              >
                {summary.cable.isValid ? 'Valid' : 'Review'}
              </span>
            </div>
            {!summary.cable.isValid && (
              <div className="flex items-start gap-1 text-xs text-yellow-400">
                <AlertTriangle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                <span>Exceeds standard sizes</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-border">
        <p className="text-xs text-muted-foreground">
          * Calculations based on 3-phase 400V system with 0.85 power factor and 25% safety margin
        </p>
      </div>
    </div>
  );
}
