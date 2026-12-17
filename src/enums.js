// Значения перечислений контракта API (api-contracts-v1.md, раздел 13.4).
// Все проверки статусов, типов и уровней в компонентах используют эти константы,
// чтобы не дублировать строковые литералы по проекту.

export const ProjectType = Object.freeze({
  PET_PROJECT: 'PET_PROJECT',
  HACKATHON: 'HACKATHON',
  STUDY_PROJECT: 'STUDY_PROJECT',
});

export const ProjectState = Object.freeze({
  DRAFT: 'DRAFT',
  RECRUITING: 'RECRUITING',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
});

export const ApplicationStatus = Object.freeze({
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  WITHDRAWN: 'WITHDRAWN',
  CLOSED: 'CLOSED',
});

export const CloseReason = Object.freeze({
  ACCEPTED_ANOTHER_ROLE: 'ACCEPTED_ANOTHER_ROLE',
  ROLE_FILLED: 'ROLE_FILLED',
  ROLE_CLOSED: 'ROLE_CLOSED',
  RECRUITMENT_CLOSED: 'RECRUITMENT_CLOSED',
  PROJECT_CANCELLED: 'PROJECT_CANCELLED',
});

export const SkillLevel = Object.freeze({
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
});

export const RequirementType = Object.freeze({
  REQUIRED: 'REQUIRED',
  NICE_TO_HAVE: 'NICE_TO_HAVE',
});

export const ProjectRelation = Object.freeze({
  OWNER: 'OWNER',
  MEMBER: 'MEMBER',
  NONE: 'NONE',
});

export const MatchStatus = Object.freeze({
  MATCHED: 'MATCHED',
  LEVEL_TOO_LOW: 'LEVEL_TOO_LOW',
  MISSING: 'MISSING',
});

export const DEFAULT_PROJECT_TYPE = ProjectType.PET_PROJECT;
export const DEFAULT_SKILL_LEVEL = SkillLevel.BEGINNER;
export const EDITABLE_ROLES_STATES = Object.freeze([ProjectState.DRAFT, ProjectState.RECRUITING]);

export const isProjectFinished = (state) =>
  state === ProjectState.COMPLETED || state === ProjectState.CANCELLED;
