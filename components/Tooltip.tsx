import React from 'react';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  className?: string;
  width?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ 
  content, 
  children, 
  position = 'top', 
  align = 'center',
  className = '',
  width = 'w-48'
}) => {
  // Vertical Position (Top/Bottom)
  let positionStyles = '';
  let arrowStyles = '';
  let alignmentStyles = '';
  let arrowAlignmentStyles = '';

  if (position === 'top') {
    positionStyles = 'bottom-full mb-3';
    arrowStyles = '-bottom-1.5 border-r border-b';
  } else if (position === 'bottom') {
    positionStyles = 'top-full mt-3';
    arrowStyles = '-top-1.5 border-l border-t';
  } else if (position === 'left') {
    positionStyles = 'right-full mr-3 top-1/2 -translate-y-1/2';
    arrowStyles = '-right-1.5 top-1/2 -translate-y-1/2 border-t border-r';
  } else if (position === 'right') {
    positionStyles = 'left-full ml-3 top-1/2 -translate-y-1/2';
    arrowStyles = '-left-1.5 top-1/2 -translate-y-1/2 border-b border-l';
  }

  // Horizontal Alignment (Start/Center/End) - Only for Top/Bottom positions
  if (position === 'top' || position === 'bottom') {
    if (align === 'center') {
        alignmentStyles = 'left-1/2 -translate-x-1/2';
        arrowAlignmentStyles = 'left-1/2 -translate-x-1/2';
    } else if (align === 'start') {
        alignmentStyles = 'left-0';
        arrowAlignmentStyles = 'left-4';
    } else if (align === 'end') {
        alignmentStyles = 'right-0';
        arrowAlignmentStyles = 'right-4';
    }
  }

  const transformTransition = 
    position === 'top' ? 'group-hover:-translate-y-1' : 
    position === 'bottom' ? 'group-hover:translate-y-1' :
    position === 'left' ? 'group-hover:-translate-x-1' :
    'group-hover:translate-x-1';

  return (
    <div className={`relative group flex flex-col items-center ${className} z-[100]`}>
      {children}
      <div className={`absolute ${positionStyles} ${alignmentStyles} px-4 py-3 bg-slate-900/95 backdrop-blur-md border border-slate-500/50 rounded-xl text-xs text-slate-200 ${width} text-center opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-[0_0_15px_rgba(0,0,0,0.5)] pointer-events-none transform ${transformTransition}`}>
        {content}
        {/* Arrow */}
        <div className={`absolute w-3 h-3 bg-slate-900 border-slate-500/50 rotate-45 ${arrowStyles} ${arrowAlignmentStyles}`}></div>
      </div>
    </div>
  );
};