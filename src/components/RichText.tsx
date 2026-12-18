import React from 'react';

interface RichTextProps {
  text: string;
}

/**
 * Lightweight inline formatter supporting **bold** and `code` spans safely without dangerouslySetInnerHTML.
 */
export const RichText: React.FC<RichTextProps> = ({ text }) => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return <code key={idx}>{part.slice(1, -1)}</code>;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
