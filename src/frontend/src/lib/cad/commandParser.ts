// Command parsing utility for AutoCAD-style commands
import type { ToolMode } from './tools';

export interface ParsedCommand {
  success: boolean;
  toolMode?: ToolMode;
  error?: string;
}

const COMMAND_MAP: Record<string, ToolMode> = {
  // Line commands
  'LINE': 'line',
  'L': 'line',
  
  // Rectangle commands
  'RECT': 'rectangle',
  'RECTANGLE': 'rectangle',
  'REC': 'rectangle',
  
  // Circle commands
  'CIRCLE': 'circle',
  
  // Move commands
  'MOVE': 'move',
  'M': 'move',
  
  // Copy commands
  'COPY': 'copy',
  'CO': 'copy',
  
  // Rotate commands
  'ROTATE': 'rotate',
  'RO': 'rotate',
  
  // Delete commands
  'DELETE': 'delete',
  'DEL': 'delete',
  
  // Select commands
  'SELECT': 'select',
  'S': 'select',
  
  // Pan commands
  'PAN': 'pan',
  'P': 'pan',
};

export function parseCommand(input: string): ParsedCommand {
  const normalized = input.trim().toUpperCase();
  
  if (!normalized) {
    return {
      success: false,
      error: 'Please enter a command',
    };
  }
  
  const toolMode = COMMAND_MAP[normalized];
  
  if (toolMode) {
    return {
      success: true,
      toolMode,
    };
  }
  
  return {
    success: false,
    error: `Unknown command: ${input}`,
  };
}
