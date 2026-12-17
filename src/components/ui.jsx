import { useEffect, useRef } from 'react';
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
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
