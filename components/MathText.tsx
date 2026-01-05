import React, { useMemo } from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  // Memoize the parsing so we don't re-compute on every render unless text changes
  const parts = useMemo(() => {
    // Regex to split by $$...$$ (Display Mode) or $...$ (Inline Mode)
    // Capturing groups () ensure the delimiters are included in the result array
    return text.split(/(\$\$[\s\S]+?\$\$|\$[^\$]+?\$)/g);
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith('$$') && part.endsWith('$$')) {
          // Block/Display Math
          const math = part.slice(2, -2);
          try {
            const html = katex.renderToString(math, {
              displayMode: true,
              throwOnError: false,
            });
            return (
              <span 
                key={index} 
                dangerouslySetInnerHTML={{ __html: html }} 
                className="block my-2"
              />
            );
          } catch (e) {
            return <span key={index} className="text-red-400">{part}</span>;
          }
        } else if (part.startsWith('$') && part.endsWith('$')) {
          // Inline Math
          const math = part.slice(1, -1);
          try {
            const html = katex.renderToString(math, {
              displayMode: false,
              throwOnError: false,
            });
            return (
              <span 
                key={index} 
                dangerouslySetInnerHTML={{ __html: html }} 
              />
            );
          } catch (e) {
            return <span key={index} className="text-red-400">{part}</span>;
          }
        } else {
          // Plain Text
          return <span key={index}>{part}</span>;
        }
      })}
    </span>
  );
};