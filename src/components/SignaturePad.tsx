/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Eraser, Check, AlertCircle } from 'lucide-react';

interface SignaturePadProps {
  value: string; // Base64 image data URL
  onChange: (value: string) => void;
}

export default function SignaturePad({ value, onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(!value);

  useEffect(() => {
    // If we have an incoming base64 value, draw it on the canvas if empty
    if (value && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setIsEmpty(false);
        };
        img.src = value;
      }
    }
  }, [value]);

  // Handle resizing canvas dynamically on mount and window resize
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          // Adjust internal resolution to match element width
          canvas.width = Math.floor(rect.width);
          canvas.height = Math.floor(rect.height || 150);
          
          if (value) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              const img = new Image();
              img.onload = () => {
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              };
              img.src = value;
            }
          } else {
            clearCanvas();
          }
        }
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    // Prevent scrolling for touch events
    if ('touches' in e) {
      e.preventDefault();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(coords.x, coords.y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a'; // Slate-900

    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if ('touches' in e) {
      e.preventDefault();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const coords = getCoordinates(e);
    ctx.lineTo(coords.x, coords.y);
    ctx.stroke();
    setIsEmpty(false);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    saveSignature();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw signature guide line
    ctx.strokeStyle = '#e2e8f0'; // slate-200
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(10, canvas.height - 25);
    ctx.lineTo(canvas.width - 10, canvas.height - 25);
    ctx.stroke();
    ctx.setLineDash([]); // Reset
    
    setIsEmpty(true);
    onChange('');
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Export signature as base64 png
    const dataUrl = canvas.toDataURL('image/png');
    onChange(dataUrl);
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-slate-700 flex items-center gap-1.5">
          <span>持卡人簽名 (Cardholder Signature)</span>
          <span className="text-rose-500">*</span>
        </label>
        <button
          type="button"
          onClick={clearCanvas}
          className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition-colors"
          title="清除簽名"
          id="btn-clear-sig"
        >
          <Eraser className="w-3 h-3" />
          <span>重簽</span>
        </button>
      </div>

      <div className="relative border border-slate-300 rounded-lg overflow-hidden bg-slate-50 shadow-inner group">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-36 cursor-crosshair touch-none"
          style={{ display: 'block' }}
          id="signature-canvas"
        />

        {isEmpty && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-slate-400">
            <span className="text-xs">請使用滑鼠或手指在此處簽名</span>
            <span className="text-[10px] text-slate-300 mt-1">Please sign here</span>
          </div>
        )}

        {!isEmpty && (
          <div className="absolute top-2 right-2 bg-emerald-500 text-white rounded-full p-1 text-[10px] pointer-events-none flex items-center gap-1 px-1.5 py-0.5 shadow">
            <Check className="w-3 h-3" />
            <span>已簽名</span>
          </div>
        )}
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500 flex items-center gap-1">
        <AlertCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
        <span>請確認與信用卡背面簽名一致。</span>
      </p>
    </div>
  );
}
