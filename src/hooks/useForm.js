import { useCallback, useState } from 'react';

/**
 * Управление состоянием формы без каррированных обработчиков на каждое поле.
 * Обычные поля с атрибутом name используют общий handleChange,
 * а составные поля обновляются через явный setField(name, value).
 */
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);

  const setField = useCallback((name, value) => {
    setValues((prev) => (prev ? { ...prev, [name]: value } : prev));
  }, []);

  const handleChange = useCallback((event) => {
    const { name, type, value, checked } = event.target;
    if (!name) return;
    const nextValue = type === 'checkbox' ? checked : value;
    setValues((prev) => (prev ? { ...prev, [name]: nextValue } : prev));
  }, []);

  return { values, setValues, setField, handleChange };
}
