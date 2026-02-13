import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from '@/components/ui/card';
import CadCanvasKonva, { type CadCanvasHandle } from './CadCanvasKonva';
import CadToolbar from './CadToolbar';
import CadLayersPanel from './CadLayersPanel';
import CadSymbolPalette from './CadSymbolPalette';
import CadSettingsBar from './CadSettingsBar';
import CadViewportControls from './CadViewportControls';
import CadHistoryControls from './CadHistoryControls';
import CadCommandBar from './CadCommandBar';
import type { CadDrawing, CadPoint } from '../../lib/cad/model';
import { createEmptyDrawing } from '../../lib/cad/model';
import type { ToolMode } from '../../lib/cad/tools';
import type { ViewportState } from '../../lib/cad/viewport';
import { DEFAULT_VIEWPORT } from '../../lib/cad/viewport';
import type { HistoryState } from '../../lib/cad/history';
import { createHistory, undo, redo, pushHistory, canUndo, canRedo } from '../../lib/cad/history';
import { deleteEntity, rotateEntity } from '../../lib/cad/editOperations';

interface CadWorkspaceProps {
  projectId: number;
  initialDrawing?: CadDrawing;
  onDrawingChange?: (drawing: CadDrawing) => void;
}

export default function CadWorkspace({ projectId, initialDrawing, onDrawingChange }: CadWorkspaceProps) {
  const [drawing, setDrawing] = useState<CadDrawing>(initialDrawing || createEmptyDrawing());
  const [history, setHistory] = useState<HistoryState>(createHistory(drawing));
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [viewport, setViewport] = useState<ViewportState>(DEFAULT_VIEWPORT);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [cursorWorldPoint, setCursorWorldPoint] = useState<CadPoint | null>(null);
  const [lineStartPoint, setLineStartPoint] = useState<CadPoint | null>(null);
  const [lineInputMode, setLineInputMode] = useState<'idle' | 'length' | 'angle'>('idle');
  
  const canvasRef = useRef<CadCanvasHandle>(null);
  
  // Two-key sequence detection state
  const lastKeyRef = useRef<string | null>(null);
  const keyTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Update drawing from history
  useEffect(() => {
    setDrawing(history.present);
  }, [history]);

  // Notify parent of drawing changes
  useEffect(() => {
    if (onDrawingChange) {
      onDrawingChange(drawing);
    }
  }, [drawing, onDrawingChange]);

  // Update drawing when initialDrawing changes
  useEffect(() => {
    if (initialDrawing) {
      setDrawing(initialDrawing);
      setHistory(createHistory(initialDrawing));
    }
  }, [initialDrawing]);

  const handleDrawingChange = useCallback((newDrawing: CadDrawing) => {
    setHistory((prev) => pushHistory(prev, newDrawing));
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((prev) => undo(prev));
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((prev) => redo(prev));
  }, []);

  const handleCommandSubmit = useCallback((newToolMode: ToolMode) => {
    setToolMode(newToolMode);
  }, []);

  const handleLineStartPointChange = useCallback((point: CadPoint | null) => {
    setLineStartPoint(point);
    if (point) {
      setLineInputMode('length');
    } else {
      setLineInputMode('idle');
    }
  }, []);

  const handleLineNumericInput = useCallback((length: number, angle: number) => {
    if (canvasRef.current) {
      canvasRef.current.commitLineFromNumeric(length, angle);
    }
    setLineStartPoint(null);
    setLineInputMode('idle');
  }, []);

  const handleClearLineInput = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.cancelOperation();
    }
    setLineStartPoint(null);
    setLineInputMode('idle');
  }, []);

  // Throttle cursor coordinate updates to reduce re-renders
  const throttledSetCursorWorldPoint = useCallback((point: CadPoint | null) => {
    setCursorWorldPoint(point);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts when typing in input/textarea/contenteditable
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Escape: Cancel operation
      if (e.key === 'Escape') {
        e.preventDefault();
        if (canvasRef.current) {
          canvasRef.current.cancelOperation();
        }
        setLineStartPoint(null);
        setLineInputMode('idle');
        return;
      }

      // Undo: Ctrl/Cmd + Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (canUndo(history)) {
          handleUndo();
        }
        return;
      }

      // Redo: Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z
      if (((e.ctrlKey || e.metaKey) && e.key === 'y') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        if (canRedo(history)) {
          handleRedo();
        }
        return;
      }

      // Delete: Delete or Backspace
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedEntityId) {
        e.preventDefault();
        const newDrawing = deleteEntity(drawing, selectedEntityId);
        handleDrawingChange(newDrawing);
        setSelectedEntityId(null);
        return;
      }

      // Single-key shortcuts
      const key = e.key.toLowerCase();

      // V - Select
      if (key === 'v') {
        e.preventDefault();
        setToolMode('select');
        return;
      }

      // H - Pan
      if (key === 'h') {
        e.preventDefault();
        setToolMode('pan');
        return;
      }

      // L - Line
      if (key === 'l') {
        e.preventDefault();
        setToolMode('line');
        lastKeyRef.current = null;
        if (keyTimerRef.current) {
          clearTimeout(keyTimerRef.current);
          keyTimerRef.current = null;
        }
        return;
      }

      // M - Move
      if (key === 'm') {
        e.preventDefault();
        setToolMode('move');
        lastKeyRef.current = null;
        if (keyTimerRef.current) {
          clearTimeout(keyTimerRef.current);
          keyTimerRef.current = null;
        }
        return;
      }

      // Two-key sequences: RO (Rotate) and CO (Copy)
      // R key - could be start of RO sequence
      if (key === 'r') {
        e.preventDefault();
        lastKeyRef.current = 'r';
        if (keyTimerRef.current) {
          clearTimeout(keyTimerRef.current);
        }
        keyTimerRef.current = setTimeout(() => {
          lastKeyRef.current = null;
          keyTimerRef.current = null;
        }, 1000); // 1 second timeout for sequence
        return;
      }

      // O key - complete RO or CO sequence
      if (key === 'o') {
        e.preventDefault();
        if (lastKeyRef.current === 'r') {
          // RO - Rotate
          setToolMode('rotate');
          lastKeyRef.current = null;
          if (keyTimerRef.current) {
            clearTimeout(keyTimerRef.current);
            keyTimerRef.current = null;
          }
        } else if (lastKeyRef.current === 'c') {
          // CO - Copy
          setToolMode('copy');
          lastKeyRef.current = null;
          if (keyTimerRef.current) {
            clearTimeout(keyTimerRef.current);
            keyTimerRef.current = null;
          }
        }
        return;
      }

      // C key - could be start of CO sequence OR activate Circle
      if (key === 'c') {
        e.preventDefault();
        // Check if this is part of a sequence or standalone
        lastKeyRef.current = 'c';
        if (keyTimerRef.current) {
          clearTimeout(keyTimerRef.current);
        }
        keyTimerRef.current = setTimeout(() => {
          // If timeout expires without 'O', activate Circle tool
          if (lastKeyRef.current === 'c') {
            setToolMode('circle');
          }
          lastKeyRef.current = null;
          keyTimerRef.current = null;
        }, 500); // 500ms timeout - if O not pressed, activate circle
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (keyTimerRef.current) {
        clearTimeout(keyTimerRef.current);
      }
    };
  }, [history, handleUndo, handleRedo, selectedEntityId, drawing, handleDrawingChange]);

  return (
    <div className="flex flex-col h-full gap-2 p-2">
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-2">
        <CadToolbar toolMode={toolMode} onToolChange={setToolMode} />
        <div className="flex items-center gap-2">
          <CadHistoryControls
            canUndo={canUndo(history)}
            canRedo={canRedo(history)}
            onUndo={handleUndo}
            onRedo={handleRedo}
          />
          <CadViewportControls viewport={viewport} onViewportChange={setViewport} />
          <CadSettingsBar
            settings={drawing.settings}
            onSettingsChange={(settings) => {
              handleDrawingChange({ ...drawing, settings });
            }}
          />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex gap-2 min-h-0">
        {/* Left sidebar */}
        <div className="w-64 flex flex-col gap-2">
          <Card className="flex-1 overflow-auto">
            <CadLayersPanel drawing={drawing} onDrawingChange={handleDrawingChange} />
          </Card>
          <Card className="flex-1 overflow-auto">
            <CadSymbolPalette />
          </Card>
        </div>

        {/* Canvas */}
        <Card className="flex-1 overflow-hidden">
          <CadCanvasKonva
            ref={canvasRef}
            drawing={drawing}
            onDrawingChange={handleDrawingChange}
            toolMode={toolMode}
            viewport={viewport}
            onViewportChange={setViewport}
            selectedEntityId={selectedEntityId}
            onSelectEntity={setSelectedEntityId}
            onCursorWorldPointChange={throttledSetCursorWorldPoint}
            onLineStartPointChange={handleLineStartPointChange}
          />
        </Card>
      </div>

      {/* Bottom command bar */}
      <CadCommandBar
        onCommandSubmit={handleCommandSubmit}
        onLineNumericInput={handleLineNumericInput}
        lineInputMode={lineInputMode}
        lineStartPoint={lineStartPoint}
        cursorWorldPoint={cursorWorldPoint}
        onClearLineInput={handleClearLineInput}
      />
    </div>
  );
}
