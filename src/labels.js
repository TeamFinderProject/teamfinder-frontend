// Подписи для значений перечислений из src/enums.js и чистые функции форматирования строк.
import {
  ApplicationStatus,
  CloseReason,
  MatchStatus,
  ProjectState,
  ProjectType,
  SkillLevel,
} from './enums.js';

export const PROJECT_TYPES = Object.freeze({
  [ProjectType.PET_PROJECT]: 'Pet-проект',
  [ProjectType.HACKATHON]: 'Хакатон',
  [ProjectType.STUDY_PROJECT]: 'Учебный проект',
});

export const PROJECT_STATES = Object.freeze({
  [ProjectState.DRAFT]: 'Черновик',
  [ProjectState.RECRUITING]: 'Набор команды',
  [ProjectState.IN_PROGRESS]: 'Проект в работе',
  [ProjectState.COMPLETED]: 'Завершён',
  [ProjectState.CANCELLED]: 'Отменён',
});

export const APPLICATION_STATUSES = Object.freeze({
  [ApplicationStatus.PENDING]: 'Ожидает решения',
  [ApplicationStatus.ACCEPTED]: 'Принята',
  [ApplicationStatus.REJECTED]: 'Отклонена',
  [ApplicationStatus.WITHDRAWN]: 'Отозвана',
  [ApplicationStatus.CLOSED]: 'Закрыта',
});

export const CLOSE_REASONS = Object.freeze({
  [CloseReason.ACCEPTED_ANOTHER_ROLE]: 'вы приняты на другую роль проекта',
  [CloseReason.ROLE_FILLED]: 'все места заняты',
  [CloseReason.ROLE_CLOSED]: 'набор на роль закрыт',
  [CloseReason.RECRUITMENT_CLOSED]: 'набор окончен',
  [CloseReason.PROJECT_CANCELLED]: 'проект отменён',
});

export const SKILL_LEVELS = Object.freeze({
  [SkillLevel.BEGINNER]: 'Начинающий',
  [SkillLevel.INTERMEDIATE]: 'Средний',
  [SkillLevel.ADVANCED]: 'Продвинутый',
});

const toOptions = (dict) =>
  Object.freeze(Object.entries(dict).map(([value, label]) => Object.freeze({ value, label })));

export const PROJECT_TYPE_OPTIONS = toOptions(PROJECT_TYPES);
export const SKILL_LEVEL_OPTIONS = toOptions(SKILL_LEVELS);

/** Допустимые переходы проекта для владельца (13.2 контракта). */
export const STATE_ACTIONS = Object.freeze({
  [ProjectState.DRAFT]: [
    { action: 'publish', label: 'Открыть набор', kind: 'primary' },
    { action: 'cancel', label: 'Отменить проект', kind: 'danger', confirm: 'Отменить черновик?' },
  ],
  [ProjectState.RECRUITING]: [
    {
      action: 'start',
      label: 'Перевести в работу',
      kind: 'primary',
      confirm: 'Набор закроется, все ожидающие заявки будут закрыты. Продолжить?',
    },
    {
      action: 'cancel',
      label: 'Отменить проект',
      kind: 'danger',
      confirm: 'Проект будет отменён, все ожидающие заявки закрыты. Продолжить?',
    },
  ],
  [ProjectState.IN_PROGRESS]: [
    { action: 'complete', label: 'Завершить проект', kind: 'primary', confirm: 'Завершить проект? Это необратимо.' },
    { action: 'cancel', label: 'Отменить проект', kind: 'danger', confirm: 'Отменить проект? Это необратимо.' },
  ],
  [ProjectState.COMPLETED]: [],
  [ProjectState.CANCELLED]: [],
});

export const formatSkillLevelLower = (level) =>
  level && SKILL_LEVELS[level] ? SKILL_LEVELS[level].toLowerCase() : '';

export const formatApplicationStatus = (status, closeReason) => {
  if (status === ApplicationStatus.CLOSED && closeReason) {
    return `Закрыта: ${CLOSE_REASONS[closeReason] ?? closeReason}`;
  }
  return APPLICATION_STATUSES[status] ?? status;
};

export const formatMatchSummary = (summary) =>
  `${summary.requiredMatched} из ${summary.requiredTotal} обязательных · ${summary.niceToHaveMatched} из ${summary.niceToHaveTotal} желательных`;

export const formatMatchItemDetail = (item) => {
  if (item.status === MatchStatus.MISSING) return '— нет в профиле';
  if (item.minimumLevel) {
    return `— уровень ${formatSkillLevelLower(item.userLevel)}, требуется ${formatSkillLevelLower(item.minimumLevel)}`;
  }
  if (item.userLevel) return `— уровень ${formatSkillLevelLower(item.userLevel)}`;
  return '';
};

export const formatRequirementList = (requirements) =>
  requirements
    .map((req) =>
      req.minimumLevel ? `${req.skillName} (от «${formatSkillLevelLower(req.minimumLevel)}»)` : req.skillName,
    )
    .join(', ');

export const formatMissingSkills = (items) =>
  items
    .map((item) => (item.status === MatchStatus.LEVEL_TOO_LOW ? `${item.skill} (уровень)` : item.skill))
    .join(', ');

export const formatCandidateSkills = (skills) =>
  skills.map((skill) => `${skill.name} — ${formatSkillLevelLower(skill.level)}`).join(' · ');

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

export const formatDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    : '';
