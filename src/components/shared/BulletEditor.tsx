import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

interface BulletEditorProps {
  bullets: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  ariaPrefix?: string;
}

export function BulletEditor({
  bullets,
  onChange,
  placeholder = 'Led migration to TypeScript, reducing runtime bugs by 35%.',
  addLabel = 'Add bullet',
  ariaPrefix = 'Bullet',
}: BulletEditorProps) {
  const updateBullet = (index: number, value: string) => {
    const next = bullets.map((item, i) => (i === index ? value : item));
    onChange(next);
  };

  const addBullet = () => {
    onChange([...bullets, '']);
  };

  const removeBullet = (index: number) => {
    onChange(bullets.filter((_, i) => i !== index));
  };

  const moveBullet = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= bullets.length) return;
    const next = [...bullets];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="bullet-editor">
      {bullets.map((bullet, index) => (
        <div className="bullet-row" key={index}>
          <span className="bullet-dot" aria-hidden="true">
            •
          </span>
          <textarea
            className="bullet-input"
            rows={2}
            value={bullet}
            onChange={(e) => updateBullet(index, e.target.value)}
            placeholder={placeholder}
            aria-label={`${ariaPrefix} ${index + 1}`}
          />
          <div className="bullet-actions">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => moveBullet(index, -1)}
              disabled={index === 0}
              aria-label={`Move ${ariaPrefix.toLowerCase()} ${index + 1} up`}
              title="Move up"
            >
              <ArrowUp size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => moveBullet(index, 1)}
              disabled={index === bullets.length - 1}
              aria-label={`Move ${ariaPrefix.toLowerCase()} ${index + 1} down`}
              title="Move down"
            >
              <ArrowDown size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-danger-ghost btn-icon"
              onClick={() => removeBullet(index)}
              aria-label={`Delete ${ariaPrefix.toLowerCase()} ${index + 1}`}
              title="Delete bullet"
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}

      <div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={addBullet}>
          <Plus size={14} aria-hidden="true" />
          {addLabel}
        </button>
      </div>
    </div>
  );
}
