import { X } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';

interface TagInputProps {
  id?: string;
  tags: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  ariaLabel?: string;
}

export function TagInput({ id, tags, onChange, placeholder, ariaLabel }: TagInputProps) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const commitTokens = (raw: string) => {
    const incoming = raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    const existingLower = new Set(tags.map((t) => t.toLowerCase()));
    const next = [...tags];
    for (const token of incoming) {
      if (!existingLower.has(token.toLowerCase())) {
        next.push(token);
        existingLower.add(token.toLowerCase());
      }
    }
    onChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      if (draft.trim()) {
        commitTokens(draft);
        setDraft('');
      }
      return;
    }

    if (event.key === 'Backspace' && !draft && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const handleChange = (value: string) => {
    if (value.includes(',')) {
      const parts = value.split(',');
      const complete = parts.slice(0, -1).join(',');
      const remainder = parts[parts.length - 1] ?? '';
      commitTokens(complete);
      setDraft(remainder);
      return;
    }
    setDraft(value);
  };

  const handleBlur = () => {
    if (draft.trim()) {
      commitTokens(draft);
      setDraft('');
    }
  };

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
    inputRef.current?.focus();
  };

  return (
    <div
      className="tag-input-box"
      onClick={() => inputRef.current?.focus()}
      role="presentation"
    >
      {tags.map((tag, index) => (
        <span className="tag-chip" key={`${tag}-${index}`}>
          {tag}
          <button
            type="button"
            className="tag-remove"
            onClick={(e) => {
              e.stopPropagation();
              removeTag(index);
            }}
            aria-label={`Remove ${tag}`}
          >
            <X size={12} aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        type="text"
        className="tag-input-field"
        value={draft}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        placeholder={tags.length === 0 ? placeholder ?? 'Type and press Enter or comma' : ''}
        aria-label={ariaLabel}
      />
    </div>
  );
}
