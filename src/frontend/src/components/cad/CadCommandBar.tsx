import React, { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { parseCommand } from '../../lib/cad/commandParser';
import type { ToolMode } from '../../lib/cad/tools';
import type { CadPoint } from '../../lib/cad/model';

interface CadCommandBarProps {
  onCommandSubmit: (toolMode: ToolMode) => void;
  onLineNumericInput?: (length: number, angle: number) => void;
  lineInputMode?: 'idle' | 'length' | 'angle';
  lineStartPoint?: CadPoint | null;
  cursorWorldPoint?: CadPoint | null;
  onClearLineInput?: () => void;
}

export default function CadCommandBar({
  onCommandSubmit,
  onLineNumericInput,
  lineInputMode = 'idle',
  lineStartPoint,
  cursorWorldPoint,
  onClearLineInput,
}: CadCommandBarProps) {
  const [commandInput, setCommandInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // LINE numeric input state
  const [lineLength, setLineLength] = useState('');
  const [lineAngle, setLineAngle] = useState('');

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Reset history index when not navigating
  useEffect(() => {
    if (historyIndex === -1) {
      // Keep index at -1 when not navigating
    }
  }, [historyIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle Escape
    if (e.key === 'Escape') {
      e.preventDefault();
      setCommandInput('');
      setErrorMessage('');
      setLineLength('');
      setLineAngle('');
      if (onClearLineInput) {
        onClearLineInput();
      }
      return;
    }

    // Handle Up/Down arrow for history navigation
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setCommandInput(commandHistory[commandHistory.length - 1 - newIndex]);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCommandInput(commandHistory[commandHistory.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCommandInput('');
      }
      return;
    }

    // Handle Enter
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // LINE numeric input flow
      if (lineInputMode === 'length') {
        const length = parseFloat(lineLength);
        if (isNaN(length) || length <= 0) {
          setErrorMessage('Invalid length. Please enter a positive number.');
          return;
        }
        setErrorMessage('');
        // Move to angle input - don't call the callback yet
        return;
      }

      if (lineInputMode === 'angle') {
        const length = parseFloat(lineLength);
        const angle = parseFloat(lineAngle);
        
        if (isNaN(length) || length <= 0) {
          setErrorMessage('Invalid length. Please enter a positive number.');
          return;
        }
        
        if (isNaN(angle)) {
          setErrorMessage('Invalid angle. Please enter a number.');
          return;
        }
        
        setErrorMessage('');
        if (onLineNumericInput) {
          onLineNumericInput(length, angle);
        }
        
        // Reset LINE input state
        setLineLength('');
        setLineAngle('');
        return;
      }

      // Normal command parsing
      const trimmed = commandInput.trim();
      if (!trimmed) return;

      const result = parseCommand(trimmed);
      
      if (result.success && result.toolMode) {
        // Add to history in uppercase
        const upperCommand = trimmed.toUpperCase();
        setCommandHistory((prev) => [...prev, upperCommand]);
        setHistoryIndex(-1); // Reset history navigation
        setCommandInput('');
        setErrorMessage('');
        onCommandSubmit(result.toolMode);
      } else {
        setErrorMessage(result.error || 'Unknown command');
      }
    }
  };

  const getPlaceholder = (): string => {
    if (lineInputMode === 'length') {
      return 'Enter length (mm):';
    }
    if (lineInputMode === 'angle') {
      return 'Enter angle (degrees):';
    }
    return 'Command: LINE, RECT, CIRCLE, MOVE, COPY, ROTATE, DELETE...';
  };

  const getCurrentValue = (): string => {
    if (lineInputMode === 'length') {
      return lineLength;
    }
    if (lineInputMode === 'angle') {
      return lineAngle;
    }
    return commandInput;
  };

  const handleInputChange = (value: string) => {
    if (lineInputMode === 'length') {
      setLineLength(value);
    } else if (lineInputMode === 'angle') {
      setLineAngle(value);
    } else {
      setCommandInput(value);
      setHistoryIndex(-1); // Reset history navigation when typing
    }
    setErrorMessage('');
  };

  return (
    <Card className="w-full p-2 bg-[#1a1a1a] border-border">
      <div className="flex items-center gap-4">
        {/* Command Input */}
        <div className="flex-1">
          <Input
            ref={inputRef}
            type="text"
            value={getCurrentValue()}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="bg-black text-white border-gray-700 font-mono"
          />
          {errorMessage && (
            <div className="text-xs text-destructive mt-1">{errorMessage}</div>
          )}
          {lineInputMode === 'length' && lineStartPoint && (
            <div className="text-xs text-muted-foreground mt-1">
              Start point: X: {lineStartPoint.x.toFixed(2)} mm, Y: {lineStartPoint.y.toFixed(2)} mm
            </div>
          )}
        </div>

        {/* Cursor Coordinates */}
        {cursorWorldPoint && (
          <div className="text-xs text-muted-foreground font-mono whitespace-nowrap">
            X: {cursorWorldPoint.x.toFixed(2)} mm  Y: {cursorWorldPoint.y.toFixed(2)} mm
          </div>
        )}

        {/* Command History */}
        {commandHistory.length > 0 && (
          <div className="w-48">
            <div className="text-xs text-muted-foreground mb-1">Recent:</div>
            <ScrollArea className="h-16 border border-gray-700 rounded bg-black">
              <div className="p-2 space-y-1">
                {commandHistory.slice(-5).reverse().map((cmd, idx) => (
                  <div key={idx} className="text-xs text-gray-400 font-mono">
                    {cmd}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>
    </Card>
  );
}
