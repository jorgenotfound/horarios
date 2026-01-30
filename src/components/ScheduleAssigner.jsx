import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ALL_GROUPS, DAYS, getHoursForGroup, formatHour, DURATIONS, getGroupConfig } from '../utils/constants';
import { getScheduleConflicts, isValidTimeSlot } from '../utils/validation';

function ScheduleAssigner({ teachers, subjects, schedules, onUpdate }) {
    const [form, setForm] = useState({
        teacherId: '',
        subjectId: '',
        groups: [],
        day: 'monday',
        startHour: 6,
        duration: 1,
    });
    const [conflicts, setConflicts] = useState([]);

    const handleChange = (field, value) => {
        const newForm = { ...form, [field]: value };
        setForm(newForm);

        // Check conflicts in real-time
        if (newForm.teacherId && newForm.groups.length > 0) {
            const foundConflicts = getScheduleConflicts(schedules, newForm);
            setConflicts(foundConflicts);
        } else {
            setConflicts([]);
        }
    };

    const toggleGroup = (groupId) => {
        const newGroups = form.groups.includes(groupId)
            ? form.groups.filter(g => g !== groupId)
            : [...form.groups, groupId];
        handleChange('groups', newGroups);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.teacherId || !form.subjectId || form.groups.length === 0) {
            alert('Por favor complete todos los campos');
            return;
        }

        // Validate time slots for all groups
        for (const groupId of form.groups) {
            if (!isValidTimeSlot(groupId, form.startHour, form.duration)) {
                alert(`El horario excede las horas permitidas para el grupo ${groupId}`);
                return;
            }
        }

        // Check for conflicts
        const foundConflicts = getScheduleConflicts(schedules, form);
        if (foundConflicts.length > 0) {
            setConflicts(foundConflicts);
            return;
        }

        const newSchedule = {
            id: uuidv4(),
            ...form,
        };

        onUpdate([...schedules, newSchedule]);

        // Reset form
        setForm({
            teacherId: '',
            subjectId: '',
            groups: [],
            day: 'monday',
            startHour: 6,
            duration: 1,
        });
        setConflicts([]);
    };

    // Get hours based on first selected group (or default to grade 6-9)
    const availableHours = form.groups.length > 0
        ? getHoursForGroup(form.groups[0])
        : Array.from({ length: 6 }, (_, i) => 6 + i);

    return (
        <div className="two-column">
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Asignar Horario</h2>
                </div>

                {teachers.length === 0 || subjects.length === 0 ? (
                    <div className="alert alert-warning">
                        ⚠️ Primero debe registrar docentes y asignaturas
                    </div>
                ) : (
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Docente</label>
                            <select
                                className="form-select"
                                value={form.teacherId}
                                onChange={(e) => handleChange('teacherId', e.target.value)}
                            >
                                <option value="">Seleccionar docente...</option>
                                {teachers.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Asignatura</label>
                            <select
                                className="form-select"
                                value={form.subjectId}
                                onChange={(e) => handleChange('subjectId', e.target.value)}
                            >
                                <option value="">Seleccionar asignatura...</option>
                                {subjects.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Grupos (puede seleccionar varios)</label>
                            <div className="checkbox-group">
                                {ALL_GROUPS.map(groupId => {
                                    const config = getGroupConfig(groupId);
                                    return (
                                        <label
                                            key={groupId}
                                            className={`checkbox-item ${form.groups.includes(groupId) ? 'checked' : ''}`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={form.groups.includes(groupId)}
                                                onChange={() => toggleGroup(groupId)}
                                            />
                                            {groupId} ({config?.hoursPerWeek}h/sem)
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Día</label>
                                <select
                                    className="form-select"
                                    value={form.day}
                                    onChange={(e) => handleChange('day', e.target.value)}
                                >
                                    {DAYS.map(d => (
                                        <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Hora inicio</label>
                                <select
                                    className="form-select"
                                    value={form.startHour}
                                    onChange={(e) => handleChange('startHour', parseInt(e.target.value))}
                                >
                                    {availableHours.map(h => (
                                        <option key={h} value={h}>{formatHour(h)}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Duración</label>
                                <select
                                    className="form-select"
                                    value={form.duration}
                                    onChange={(e) => handleChange('duration', parseInt(e.target.value))}
                                >
                                    {DURATIONS.map(d => (
                                        <option key={d.value} value={d.value}>{d.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {conflicts.length > 0 && (
                            <div className="alert alert-error">
                                <span>❌ Conflictos detectados:</span>
                                <div className="conflicts-list">
                                    {conflicts.map((c, i) => (
                                        <div key={i}>• {c.message}</div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={conflicts.length > 0}
                            style={{ marginTop: 'var(--spacing-md)', width: '100%' }}
                        >
                            📅 Asignar Horario
                        </button>
                    </form>
                )}
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Horarios Asignados</h2>
                    <span className="stat-value">{schedules.length}</span>
                </div>

                {schedules.length === 0 ? (
                    <div className="list-empty">
                        No hay horarios asignados
                    </div>
                ) : (
                    <div className="list">
                        {schedules.map(schedule => {
                            const teacher = teachers.find(t => t.id === schedule.teacherId);
                            const subject = subjects.find(s => s.id === schedule.subjectId);
                            const dayName = DAYS.find(d => d.id === schedule.day)?.name;

                            return (
                                <div key={schedule.id} className="list-item">
                                    <div>
                                        <div className="list-item-name">
                                            📚 {subject?.name || 'Sin asignatura'}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                            👨‍🏫 {teacher?.name || 'Sin docente'} •
                                            📅 {dayName} {formatHour(schedule.startHour)} •
                                            👥 {schedule.groups.join(', ')} •
                                            ⏱️ {schedule.duration}h
                                        </div>
                                    </div>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => onUpdate(schedules.filter(s => s.id !== schedule.id))}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default ScheduleAssigner;
