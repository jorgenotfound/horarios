import { useState } from 'react';
import { ALL_GROUPS, DAYS, getHoursForGroup, formatHour, getGroupConfig } from '../utils/constants';
import { exportToPdf } from '../utils/exportPdf';

function GroupScheduleView({ schedules, teachers, subjects, onUpdate }) {
    const [selectedGroup, setSelectedGroup] = useState(ALL_GROUPS[0]);
    const [exporting, setExporting] = useState(false);

    const config = getGroupConfig(selectedGroup);
    const hours = getHoursForGroup(selectedGroup);

    // Get schedules that START at a specific hour for this group
    const getSchedulesStartingAt = (day, hour) => {
        return schedules.filter(s => {
            if (!s.groups.includes(selectedGroup)) return false;
            if (s.day !== day) return false;
            return s.startHour === hour;
        });
    };

    // Check if a cell is occupied by a 2-hour block that started in the previous hour
    const isOccupiedByPreviousBlock = (day, hour) => {
        return schedules.some(s => {
            if (!s.groups.includes(selectedGroup)) return false;
            if (s.day !== day) return false;
            return s.duration === 2 && s.startHour === hour - 1;
        });
    };

    const handleDeleteSchedule = (scheduleId) => {
        if (confirm('¿Está seguro de eliminar este horario?')) {
            onUpdate(schedules.filter(s => s.id !== scheduleId));
        }
    };

    // Calculate total hours assigned
    const totalHours = schedules
        .filter(s => s.groups.includes(selectedGroup))
        .reduce((sum, s) => sum + s.duration, 0);

    const handleExportPdf = async () => {
        setExporting(true);
        try {
            await exportToPdf(
                'group-schedule-table',
                `horario-grupo-${selectedGroup.toLowerCase()}`,
                `Horario del Grupo ${selectedGroup}`
            );
        } catch (error) {
            alert('Error al exportar el PDF. Por favor intente de nuevo.');
        } finally {
            setExporting(false);
        }
    };

    return (
        <div className="schedule-container">
            <div className="card">
                <div className="schedule-selector">
                    <label className="form-label" style={{ marginBottom: 0 }}>Seleccionar Grupo:</label>
                    <select
                        className="form-select"
                        style={{ width: 'auto' }}
                        value={selectedGroup}
                        onChange={(e) => setSelectedGroup(e.target.value)}
                    >
                        {ALL_GROUPS.map(g => (
                            <option key={g} value={g}>Grupo {g}</option>
                        ))}
                    </select>

                    <div className="stats-grid" style={{ marginBottom: 0, marginLeft: 'auto' }}>
                        <div className="stat-card">
                            <div className="stat-value">{totalHours}/{config?.hoursPerWeek || 0}</div>
                            <div className="stat-label">Horas asignadas</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Horario del Grupo {selectedGroup}</h2>
                    <button
                        className="btn btn-secondary"
                        onClick={handleExportPdf}
                        disabled={exporting}
                        style={{ marginLeft: 'auto' }}
                    >
                        {exporting ? '📄 Exportando...' : '📄 Exportar PDF'}
                    </button>
                </div>

                <div id="group-schedule-table" className="schedule-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Hora</th>
                                {DAYS.map(day => (
                                    <th key={day.id}>{day.name}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {hours.map(hour => (
                                <tr key={hour}>
                                    <td className="hour-cell">{formatHour(hour)}</td>
                                    {DAYS.map(day => {
                                        // Check if this cell is part of a 2-hour block from previous row
                                        if (isOccupiedByPreviousBlock(day.id, hour)) {
                                            return null; // Don't render, rowSpan from above covers it
                                        }

                                        const startingSchedules = getSchedulesStartingAt(day.id, hour);

                                        if (startingSchedules.length === 0) {
                                            return <td key={`${day.id}-${hour}`} className="empty-cell"></td>;
                                        }

                                        const schedule = startingSchedules[0];
                                        const teacher = teachers.find(t => t.id === schedule.teacherId);
                                        const subject = subjects.find(s => s.id === schedule.subjectId);

                                        return (
                                            <td
                                                key={`${day.id}-${hour}`}
                                                rowSpan={schedule.duration}
                                                className="schedule-cell-filled"
                                                onClick={() => handleDeleteSchedule(schedule.id)}
                                                title="Clic para eliminar"
                                            >
                                                <div className="schedule-block">
                                                    <span className="schedule-block-subject">
                                                        {subject?.name || 'Sin asignatura'}
                                                    </span>
                                                    <span className="schedule-block-teacher">
                                                        {teacher?.name || 'Sin docente'}
                                                    </span>
                                                    {schedule.groups.length > 1 && (
                                                        <span className="schedule-block-groups">
                                                            Grupos: {schedule.groups.join(', ')}
                                                        </span>
                                                    )}
                                                    <span className="schedule-block-duration">
                                                        {schedule.duration}h
                                                    </span>
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default GroupScheduleView;
