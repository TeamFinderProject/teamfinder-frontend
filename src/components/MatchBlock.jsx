import { Link } from 'react-router-dom';
import { MatchStatus } from '../enums.js';
import { formatMatchItemDetail, formatMatchSummary } from '../labels.js';

export const matchSummaryText = formatMatchSummary;

function Item({ item }) {
  const ok = item.status === MatchStatus.MATCHED;
  const detail = formatMatchItemDetail(item);

  return (
    <li className={ok ? 'match__item match__item--ok' : 'match__item match__item--fail'}>
      <span aria-hidden="true">{ok ? '✓' : '✕'}</span> {item.skill} <span className="muted">{detail}</span>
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
          В профиле нет навыков — сравнивать не с чем. <Link to="/profile">Заполнить профиль</Link>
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
        {match.roleTypeMatchesInterest && <span className="text-ok small">Роль совпадает с интересующей</span>}
      </div>
    </div>
  );
}
