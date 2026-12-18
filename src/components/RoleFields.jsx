import { useState } from 'react';
import { RequirementType } from '../enums.js';
import { formatSkillLevelLower, SKILL_LEVEL_OPTIONS } from '../labels.js';
import { FieldError, Select } from './ui.jsx';

let nextDraftId = 1;

export const emptyRole = () => ({
  draftId: `role-draft-${nextDraftId++}`,
  roleTypeId: '',
  title: '',
  description: '',
  capacity: 1,
  requirements: [],
});

/** Приводит роль из формы к телу RoleInput контракта (7.3). */
export function toRoleInput(role) {
  return {
    roleTypeId: Number(role.roleTypeId) || 0,
    title: role.title.trim() || null,
    description: role.description.trim() || null,
    capacity: Number(role.capacity) || 0,
    requirements: role.requirements.map((r) => ({
      skillId: Number(r.skillId),
      type: r.type,
      minimumLevel: r.minimumLevel || null,
    })),
  };
}

/** Из роли API — в состояние формы. */
export function fromRole(role) {
  return {
    roleTypeId: String(role.roleTypeId),
    title: role.title === role.roleTypeName ? '' : role.title,
    description: role.description ?? '',
    capacity: role.capacity,
    requirements: role.requirements.map((r) => ({
      skillId: String(r.skillId),
      type: r.type,
      minimumLevel: r.minimumLevel ?? '',
    })),
  };
}

/**
 * Поля одной роли проекта: тип из справочника (RULE-ROLE-04), уточнение названия, описание, места,
 * обязательные и желательные навыки. Навык выбирается один раз на роль (RULE-ROLE-02).
 * onRoleChange получает обновлённый объект роли (отдельно от DOM-события onChange).
 * prefix — путь поля для ошибок сервера, например "roles[1]".
 */
export default function RoleFields({
  role,
  onRoleChange,
  skills,
  roleTypes,
  locked = false,
  error,
  prefix = '',
  minCapacity = 1,
}) {
  const updateField = (field, value) => onRoleChange({ ...role, [field]: value });
  const handleFieldChange = (event) => updateField(event.target.name, event.target.value);
  const path = (field) => (prefix ? `${prefix}.${field}` : field);
  const lowerBound = Math.max(1, minCapacity);
  const roleTypeOptions = roleTypes.map((t) => ({ value: String(t.id), label: t.name }));

  return (
    <div className="role-fields">
      <div className="grid-2">
        <div className="field">
          <span className="field__label">
            Тип роли {locked && <span className="lock">заблокировано</span>}
          </span>
          <Select
            name="roleTypeId"
            value={role.roleTypeId}
            placeholder="Выберите из справочника"
            options={roleTypeOptions}
            disabled={locked}
            ariaLabel="Тип роли"
            onChange={handleFieldChange}
          />
          <FieldError error={error} field={path('roleTypeId')} />
        </div>
        <label className="field">
          <span className="field__label">Уточнение названия (необязательно)</span>
          <input
            className="input"
            name="title"
            value={role.title}
            maxLength={150}
            placeholder="Например, «Backend на Go»"
            onChange={handleFieldChange}
          />
          <FieldError error={error} field={path('title')} />
        </label>
      </div>

      <label className="field">
        <span className="field__label">Описание</span>
        <input
          className="input"
          name="description"
          value={role.description}
          maxLength={2000}
          placeholder="Чем будет заниматься участник"
          onChange={handleFieldChange}
        />
      </label>

      <div className="field field--narrow">
        <span className="field__label">Количество мест</span>
        <div className="stepper">
          <button
            type="button"
            className="btn stepper__btn"
            aria-label="Меньше"
            disabled={Number(role.capacity) <= lowerBound}
            onClick={() => updateField('capacity', Number(role.capacity) - 1)}
          >
            −
          </button>
          <input
            className="input stepper__value"
            name="capacity"
            type="number"
            inputMode="numeric"
            aria-label="Количество мест"
            min={lowerBound}
            max={50}
            value={role.capacity}
            onChange={handleFieldChange}
          />
          <button
            type="button"
            className="btn stepper__btn"
            aria-label="Больше"
            disabled={Number(role.capacity) >= 50}
            onClick={() => updateField('capacity', Number(role.capacity) + 1)}
          >
            +
          </button>
          {minCapacity > 0 && <span className="muted small">занято {minCapacity} — меньше сделать нельзя</span>}
        </div>
        <FieldError error={error} field={path('capacity')} />
      </div>

      <RequirementsEditor
        title="Обязательные навыки"
        type={RequirementType.REQUIRED}
        role={role}
        skills={skills}
        locked={locked}
        onRequirementsChange={(nextRequirements) => updateField('requirements', nextRequirements)}
      />
      <RequirementsEditor
        title="Желательные навыки"
        type={RequirementType.NICE_TO_HAVE}
        role={role}
        skills={skills}
        locked={locked}
        onRequirementsChange={(nextRequirements) => updateField('requirements', nextRequirements)}
      />
      <FieldError error={error} field={path('requirements')} />
    </div>
  );
}

function RequirementsEditor({ title, type, role, skills, locked, onRequirementsChange }) {
  const [skillId, setSkillId] = useState('');
  const [level, setLevel] = useState('');
  const items = role.requirements.filter((r) => r.type === type);
  const used = new Set(role.requirements.map((r) => String(r.skillId)));
  const skillName = (id) => skills.find((s) => String(s.id) === String(id))?.name ?? `#${id}`;
  const availableSkillOptions = skills
    .filter((s) => !used.has(String(s.id)))
    .map((s) => ({ value: String(s.id), label: s.name }));

  const add = () => {
    if (!skillId) return;
    onRequirementsChange([
      ...role.requirements,
      { skillId, type, minimumLevel: type === RequirementType.REQUIRED ? level : '' },
    ]);
    setSkillId('');
    setLevel('');
  };

  return (
    <div className="requirements">
      <span className="field__label">
        {title} {locked && <span className="lock">заблокировано</span>}
      </span>
      <div className="chips">
        {items.length === 0 && <span className="muted small">Не указаны</span>}
        {items.map((r) => (
          <span key={r.skillId} className="chip">
            {skillName(r.skillId)}
            {r.minimumLevel && <span className="muted"> · от «{formatSkillLevelLower(r.minimumLevel)}»</span>}
            {!locked && (
              <button
                type="button"
                className="chip__remove"
                aria-label={`Убрать ${skillName(r.skillId)}`}
                onClick={() => onRequirementsChange(role.requirements.filter((x) => x.skillId !== r.skillId))}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </span>
        ))}
      </div>
      {!locked && (
        <div className="inline-form">
          <Select
            className="inline-form__grow"
            value={skillId}
            placeholder="Навык из справочника"
            options={availableSkillOptions}
            onValueChange={setSkillId}
            ariaLabel="Навык"
          />
          {type === RequirementType.REQUIRED && (
            <Select
              className="inline-form__compact"
              value={level}
              placeholder="Мин. уровень — любой"
              options={SKILL_LEVEL_OPTIONS}
              onValueChange={setLevel}
              ariaLabel="Минимальный уровень"
            />
          )}
          <button type="button" className="btn" onClick={add} disabled={!skillId}>
            Добавить
          </button>
        </div>
      )}
    </div>
  );
}
