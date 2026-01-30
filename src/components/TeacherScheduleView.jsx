import { useState } from 'react';
import { DAYS, formatHour } from '../utils/constants';
import { exportToPdf } from '../utils/exportPdf';

function TeacherScheduleView({ schedules, teachers, subjects }) {
    const [selectedTeacher, setSelectedTeacher] = useState(teachers[0]?.id || '');
    const [exporting, setExporting] = useState(false);

    if (teachers.length === 0) {
        return (
            <div className="card">
                <div className="alert alert-warning">
                    ⚠️ No hay docentes registrados
                </div>
            </div>
        );
    }

    const teacherSchedules = schedules.filter(s => s.teacherId === selectedTeacher);

    // Get all hours used by this teacher (to build the grid)
    const allHours = new Set();
    teacherSchedules.forEach(s => {
        for (let h = s.startHour; h < s.startHour + s.duration; h++) {
            allHours.add(h);
        }
    });

    // If no schedules, show 6am to 12pm by default
    const hours = allHours.size > 0
        ? Array.from(allHours).sort((a, b) => a - b)
        : [6, 7, 8, 9, 10, 11, 12];

    // Get schedules that START at a specific hour
    const getSchedulesStartingAt = (day, hour) => {
        return teacherSchedules.filter(s => {
            if (s.day !== day) return false;
            return s.startHour === hour;
        });
    };

    // Check if a cell is occupied by a 2-hour block that started in the previous hour
    const isOccupiedByPreviousBlock = (day, hour) => {
        return teacherSchedules.some(s => {
            if (s.day !== day) return false;
            return s.duration === 2 && s.startHour === hour - 1;
        });
    };

    // Calculate total teaching hours
    const totalHours = teacherSchedules.reduce((sum, s) => sum + s.duration, 0);

    const selectedTeacherName = teachers.find(t => t.id === selectedTeacher)?.name || '';

    const handleExportPdf = async () => {
        setExporting(true);
        try {
            await exportToPdf(
                'teacher-schedule-table',
                `horario-docente-${selectedTeacherName.replace(/\s+/g, '-').toLowerCase()}`,
                `Horario de ${selectedTeacherName} - Total: ${totalHours} horas`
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
                    <label className="form-label" style={{ marginBottom: 0 }}>Seleccionar Docente:</label>
                    <select
                        className="form-select"
                        style={{ width: 'auto' }}
                        value={selectedTeacher}
                        onChange={(e) => setSelectedTeacher(e.target.value)}
                    >
                        {teachers.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>

                    <div className="stats-grid" style={{ marginBottom: 0, marginLeft: 'auto' }}>
                        <div className="stat-card">
                            <div className="stat-value">{totalHours}</div>
                            <div className="stat-label">Horas de clase</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Horario de {selectedTeacherName}</h2>
                    {teacherSchedules.length > 0 && (
                        <button
                            className="btn btn-secondary"
                            onClick={handleExportPdf}
                            disabled={exporting}
                            style={{ marginLeft: 'auto' }}
                        >
                            {exporting ? '📄 Exportando...' : '📄 Exportar PDF'}
                        </button>
                    )}
                </div>

                {teacherSchedules.length === 0 ? (
                    <div className="list-empty">
                        Este docente no tiene horarios asignados
                    </div>
                ) : (
                    <div id="teacher-schedule-table" className="schedule-table">
                        <div className="print-only" style={{ marginBottom: '1rem', display: 'none' }}>
                            <strong>Total de horas: {totalHours}</strong>
                        </div>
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
                                            const subject = subjects.find(s => s.id === schedule.subjectId);

                                            return (
                                                <td
                                                    key={`${day.id}-${hour}`}
                                                    rowSpan={schedule.duration}
                                                    className="schedule-cell-filled"
                                                    title={`Grupos: ${schedule.groups.join(', ')}`}
                                                >
                                                    <div className="schedule-block">
                                                        <span className="schedule-block-subject">
                                                            {subject?.name || 'Sin asignatura'}
                                                        </span>
                                                        <span className="schedule-block-groups">
                                                            👥 {schedule.groups.join(', ')}
                                                        </span>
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
                )}
            </div>
        </div>
    );
}

export default TeacherScheduleView;
