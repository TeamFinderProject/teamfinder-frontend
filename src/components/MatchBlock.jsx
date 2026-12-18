import { Link } from 'react-router-dom';
import { MatchStatus } from '../enums.js';
import { formatMatchItemDetail, formatMatchSummary } from '../labels.js';

export const matchSummaryText = formatMatchSummary;

function StatusIcon({ ok }) {
  return (
    <span className={ok ? 'match__icon match__icon--ok' : 'match__icon match__icon--fail'} aria-hidden="true">
      {ok ? (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 6.25L4.85 8.6L9.5 3.6"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M3.4 3.4L8.6 8.6M8.6 3.4L3.4 8.6"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}

function Item({ item }) {
  const ok = item.status === MatchStatus.MATCHED;
  const detail = formatMatchItemDetail(item);

  return (
    <li className={ok ? 'match__item match__item--ok' : 'match__item match__item--fail'}>
      <StatusIcon ok={ok} />
      <span className="match__skill">{item.skill}</span>
      {detail && <span className="muted">{detail}</span>}
    </li>
  );
}

/** Объяснимое соответствие роли (RULE-MATCH-01…06): по навыкам, без процентов. */
export default function MatchBlock({ match }) {
  if (!match.profileHasSkills) {
    return (
      <div className="match">
        <strong>Соответствие роли</strong>
        <p className="muted small">
          В профиле нет навыков — сравнивать не с чем.{' '}
          <Link className="inline-link" to="/profile">
            Заполнить профиль →
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="match">
      <strong>Соответствие роли</strong>
      {match.required.length > 0 && (
        <>
          <span className="match__group">Обязательные навыки</span>
          <ul className="match__list">
            {match.required.map((i) => (
              <Item key={i.skillId} item={i} />
            ))}
          </ul>
        </>
      )}
      {match.niceToHave.length > 0 && (
        <>
          <span className="match__group">Желательные навыки</span>
          <ul className="match__list">
            {match.niceToHave.map((i) => (
              <Item key={i.skillId} item={i} />
            ))}
          </ul>
        </>
      )}
      <div className="match__footer">
        <strong>Итог: {matchSummaryText(match.summary)}</strong>
        {match.roleTypeMatchesInterest && (
          <span className="match__interest">
            <StatusIcon ok />
            Роль совпадает с интересующей
          </span>
        )}
      </div>
    </div>
  );
}
