import { useEffect, useRef, useState } from 'react';
import { ApplicationStatus, ProjectState } from '../enums.js';
import { formatApplicationStatus, PROJECT_STATES, PROJECT_TYPES } from '../labels.js';

export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function ProjectTypeBadge({ type }) {
  return <Badge tone="accent">{PROJECT_TYPES[type] ?? type}</Badge>;
}

export function ProjectStateBadge({ state }) {
  const tone = {
    [ProjectState.RECRUITING]: 'ok',
    [ProjectState.IN_PROGRESS]: 'ok',
    [ProjectState.DRAFT]: 'neutral',
    [ProjectState.COMPLETED]: 'neutral',
    [ProjectState.CANCELLED]: 'fail',
  }[state];
  return <Badge tone={tone}>{PROJECT_STATES[state] ?? state}</Badge>;
}

export function ApplicationStatusBadge({ status, closeReason }) {
  const tone =
    {
      [ApplicationStatus.PENDING]: 'accent',
      [ApplicationStatus.ACCEPTED]: 'ok',
      [ApplicationStatus.REJECTED]: 'fail',
    }[status] ?? 'neutral';
  return <Badge tone={tone}>{formatApplicationStatus(status, closeReason)}</Badge>;
}

/** Заполненность роли везде в одном формате «занято / всего» (FR-ROLE-07). */
export function Seats({ occupied, capacity }) {
  const full = occupied >= capacity;
  return <span className={full ? 'seats seats--full' : 'seats'}>{`${occupied} / ${capacity}`}</span>;
}

/** Сообщение об ошибке API: текст message от сервера (FR-UX-04). */
export function ErrorNote({ error }) {
  if (!error) return null;
  return (
    <div className="note note--error" role="alert">
      {error.message}
    </div>
  );
}

/** Ошибка конкретного поля из errors ответа VALIDATION_ERROR. */
export function FieldError({ error, field }) {
  const messages = error?.errors?.[field];
  if (!messages?.length) return null;
  return <span className="field__error">{messages.join(' ')}</span>;
}

/**
 * Кастомный выпадающий список вместо системного <select>:
 * аккуратная стрелка-шеврон и стилизованное меню в палитре приложения.
 */
export function Select({
  name,
  value,
  options,
  placeholder,
  onChange,
  onValueChange,
  disabled = false,
  ariaLabel,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const stringValue = value === undefined || value === null ? '' : String(value);
  const allOptions =
    placeholder !== undefined
      ? [{ value: '', label: placeholder, isPlaceholder: true }, ...options]
      : options;
  const selected = allOptions.find((opt) => String(opt.value) === stringValue);
  const isPlaceholder = !selected || (placeholder !== undefined && stringValue === '');

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (disabled && open) setOpen(false);
  }, [disabled, open]);

  const choose = (event, nextValue) => {
    event.preventDefault();
    event.stopPropagation();
    const normalized = String(nextValue);
    setOpen(false);
    onValueChange?.(normalized);
    onChange?.({ target: { name, type: 'select-one', value: normalized } });
  };

  return (
    <div ref={rootRef} className={`select ${open ? 'select--open' : ''} ${className}`.trim()}>
      <button
        type="button"
        className={`input select__trigger ${isPlaceholder ? 'select__trigger--placeholder' : ''}`.trim()}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
      >
        <span className="select__label">{selected?.label ?? placeholder ?? 'Выберите'}</span>
        <svg className="select__chevron" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M4 6.25L8 10.25L12 6.25"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul className="select__menu" role="listbox" aria-label={ariaLabel}>
          {allOptions.map((opt) => {
            const active = String(opt.value) === stringValue;
            return (
              <li key={String(opt.value)} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`select__option ${active ? 'select__option--active' : ''} ${opt.isPlaceholder ? 'select__option--placeholder' : ''}`.trim()}
                  onClick={(event) => choose(event, opt.value)}
                >
                  <span>{opt.label}</span>
                  {active && (
                    <svg className="select__check" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 4.75"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__window" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <button type="button" className="modal__close" aria-label="Закрыть" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
