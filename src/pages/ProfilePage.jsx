import { useEffect, useState } from 'react';
import { getProfile, saveProfile } from '../api/endpoints.js';
import RequestState from '../components/RequestState.jsx';
import TelegramBlock from '../components/TelegramBlock.jsx';
import { ErrorNote, FieldError, Select } from '../components/ui.jsx';
import { DEFAULT_SKILL_LEVEL } from '../enums.js';
import { useApi, useDictionaries } from '../hooks/useApi.js';
import { useForm } from '../hooks/useForm.js';
import { SKILL_LEVEL_OPTIONS } from '../labels.js';

/** S-02. Профиль: о себе, интересующие роли, навыки с уровнями (UC-03). Сохраняется целиком PUT /api/profile. */
export default function ProfilePage() {
  const { status, data, error: loadError, reload } = useApi(getProfile, []);
  const { skills, roleTypes } = useDictionaries();
  const { values: form, setValues: setForm, handleChange } = useForm(null);
  const [newSkill, setNewSkill] = useState({ skillId: '', level: DEFAULT_SKILL_LEVEL });
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        displayName: data.displayName,
        bio: data.bio ?? '',
        githubUrl: data.githubUrl ?? '',
        portfolioUrl: data.portfolioUrl ?? '',
        interestedRoleTypeIds: data.interestedRoleTypes.map((r) => r.id),
        skills: data.skills.map((s) => ({ skillId: s.skillId, level: s.level })),
      });
    }
  }, [data, setForm]);

  if (status !== 'ready' || !form) return <RequestState status={status} error={loadError} onRetry={reload} />;

  const handleFieldChange = (event) => {
    setSaved(false);
    handleChange(event);
  };
  const skillName = (id) => skills.find((s) => s.id === id)?.name ?? `#${id}`;
  const used = new Set(form.skills.map((s) => s.skillId));
  const availableSkillOptions = skills
    .filter((s) => !used.has(s.id))
    .map((s) => ({ value: String(s.id), label: s.name }));

  const toggleRole = (id) => {
    setSaved(false);
    setForm((f) => ({
      ...f,
      interestedRoleTypeIds: f.interestedRoleTypeIds.includes(id)
        ? f.interestedRoleTypeIds.filter((x) => x !== id)
        : [...f.interestedRoleTypeIds, id],
    }));
  };

  const addSkill = () => {
    if (!newSkill.skillId) return;
    setSaved(false);
    // RULE-PROF-02: уже добавленный навык не предлагается повторно.
    setForm((f) => ({ ...f, skills: [...f.skills, { skillId: Number(newSkill.skillId), level: newSkill.level }] }));
    setNewSkill({ skillId: '', level: DEFAULT_SKILL_LEVEL });
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await saveProfile({
        displayName: form.displayName.trim(),
        bio: form.bio.trim() || null,
        githubUrl: form.githubUrl.trim() || null,
        portfolioUrl: form.portfolioUrl.trim() || null,
        interestedRoleTypeIds: form.interestedRoleTypeIds,
        skills: form.skills,
      });
      setSaved(true);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="page" onSubmit={submit} noValidate>
      <h1 className="page__title">Профиль</h1>

      <div className="card">
        <label className="field">
          <span className="field__label">Имя</span>
          <input className="input" name="displayName" value={form.displayName} onChange={handleFieldChange} />
          <FieldError error={error} field="displayName" />
        </label>
        <label className="field">
          <span className="field__label">О себе</span>
          <textarea className="input textarea" name="bio" rows={2} value={form.bio} onChange={handleFieldChange} />
        </label>
        <div className="grid-2">
          <label className="field">
            <span className="field__label">GitHub (необязательно)</span>
            <input
              className="input"
              name="githubUrl"
              value={form.githubUrl}
              placeholder="https://github.com/username"
              onChange={handleFieldChange}
            />
            <FieldError error={error} field="githubUrl" />
          </label>
          <label className="field">
            <span className="field__label">Портфолио (необязательно)</span>
            <input
              className="input"
              name="portfolioUrl"
              value={form.portfolioUrl}
              placeholder="https://..."
              onChange={handleFieldChange}
            />
            <FieldError error={error} field="portfolioUrl" />
          </label>
        </div>
      </div>

      <div className="card">
        <h2 className="card__title">Интересующие роли</h2>
        <div className="chips">
          {roleTypes.map((r) => {
            const active = form.interestedRoleTypeIds.includes(r.id);
            return (
              <button
                key={r.id}
                type="button"
                className={active ? 'chip chip--toggle chip--active' : 'chip chip--toggle'}
                aria-pressed={active}
                onClick={() => toggleRole(r.id)}
              >
                {r.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card">
        <h2 className="card__title">Навыки</h2>
        {form.skills.length === 0 && (
          <p className="muted">Добавьте навыки — по ним считается соответствие ролям проектов.</p>
        )}
        <ul className="rows">
          {form.skills.map((s) => (
            <li key={s.skillId} className="row">
              <strong>{skillName(s.skillId)}</strong>
              <Select
                className="row__action select--compact"
                value={s.level}
                options={SKILL_LEVEL_OPTIONS}
                ariaLabel={`Уровень ${skillName(s.skillId)}`}
                onValueChange={(nextLevel) => {
                  setSaved(false);
                  setForm((f) => ({
                    ...f,
                    skills: f.skills.map((x) => (x.skillId === s.skillId ? { ...x, level: nextLevel } : x)),
                  }));
                }}
              />
              <button
                type="button"
                className="chip__remove"
                aria-label={`Удалить ${skillName(s.skillId)}`}
                onClick={() => {
                  setSaved(false);
                  setForm((f) => ({ ...f, skills: f.skills.filter((x) => x.skillId !== s.skillId) }));
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
        <div className="inline-form">
          <Select
            className="inline-form__grow"
            value={newSkill.skillId}
            placeholder="Навык из справочника"
            options={availableSkillOptions}
            onValueChange={(nextSkillId) => setNewSkill((n) => ({ ...n, skillId: nextSkillId }))}
            ariaLabel="Навык из справочника"
          />
          <Select
            className="inline-form__compact"
            value={newSkill.level}
            options={SKILL_LEVEL_OPTIONS}
            onValueChange={(nextLevel) => setNewSkill((n) => ({ ...n, level: nextLevel }))}
            ariaLabel="Уровень"
          />
          <button type="button" className="btn" onClick={addSkill} disabled={!newSkill.skillId}>
            Добавить
          </button>
        </div>
      </div>

      <TelegramBlock />

      <ErrorNote error={error} />
      <div className="actions">
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? 'Сохраняем…' : 'Сохранить'}
        </button>
        {saved && <span className="text-ok small">Профиль сохранён</span>}
      </div>
    </form>
  );
}
