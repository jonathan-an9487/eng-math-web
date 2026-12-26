import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({
  latex,
  display = false,
  className = '',
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  if (display) {
    return (
      <div
        className={`overflow-x-auto py-1 ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders mixed Chinese/English text with embedded **bold**, $$...$$ (display), and $...$ (inline) LaTeX.
 */
function renderInlineMath(segment: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t-${idx++}`}>
          {segment.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }
    if (match[1] !== undefined) {
      nodes.push(
        <MathFormula key={`${keyPrefix}-d-${idx++}`} latex={match[1].trim()} display />
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <MathFormula key={`${keyPrefix}-i-${idx++}`} latex={match[2].trim()} display={false} />
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < segment.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-e-${idx++}`}>
        {segment.slice(lastIndex)}
      </React.Fragment>
    );
  }
  return nodes;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const rendered = useMemo(() => {
    const parts: React.ReactNode[] = [];
    const boldRegex = /\*\*([^*]+?)\*\*/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let idx = 0;

    while ((match = boldRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(...renderInlineMath(text.slice(lastIndex, match.index), `p${idx++}`));
      }
      parts.push(
        <strong key={`b-${idx}`} className="font-semibold text-m3-on-surface">
          {renderInlineMath(match[1], `b${idx++}`)}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(...renderInlineMath(text.slice(lastIndex), `p${idx++}`));
    }
    return parts;
  }, [text]);

  return <span className={className}>{rendered}</span>;
};
