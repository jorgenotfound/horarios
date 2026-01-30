import { getGroupConfig } from './constants';

/**
 * Check if a teacher has a conflict at a specific time slot
 */
export const hasTeacherConflict = (schedules, teacherId, day, startHour, duration, excludeScheduleId = null) => {
    const endHour = startHour + duration;

    return schedules.some(schedule => {
        if (excludeScheduleId && schedule.id === excludeScheduleId) return false;
        if (schedule.teacherId !== teacherId) return false;
        if (schedule.day !== day) return false;

        const scheduleEnd = schedule.startHour + schedule.duration;
        // Check for overlap
        return startHour < scheduleEnd && endHour > schedule.startHour;
    });
};

/**
 * Check if a group has a conflict at a specific time slot
 */
export const hasGroupConflict = (schedules, groupId, day, startHour, duration, excludeScheduleId = null) => {
    const endHour = startHour + duration;

    return schedules.some(schedule => {
        if (excludeScheduleId && schedule.id === excludeScheduleId) return false;
        if (!schedule.groups.includes(groupId)) return false;
        if (schedule.day !== day) return false;

        const scheduleEnd = schedule.startHour + schedule.duration;
        // Check for overlap
        return startHour < scheduleEnd && endHour > schedule.startHour;
    });
};

/**
 * Check if adding hours would exceed the weekly limit for a group
 */
export const exceedsWeeklyLimit = (schedules, groupId, additionalHours, excludeScheduleId = null) => {
    const config = getGroupConfig(groupId);
    if (!config) return true;

    const currentHours = schedules
        .filter(s => {
            if (excludeScheduleId && s.id === excludeScheduleId) return false;
            return s.groups.includes(groupId);
        })
        .reduce((total, s) => total + s.duration, 0);

    return (currentHours + additionalHours) > config.hoursPerWeek;
};

/**
 * Get all conflicts for a proposed schedule
 */
export const getScheduleConflicts = (schedules, { teacherId, groups, day, startHour, duration }, excludeScheduleId = null) => {
    const conflicts = [];

    // Check teacher conflict
    if (hasTeacherConflict(schedules, teacherId, day, startHour, duration, excludeScheduleId)) {
        conflicts.push({
            type: 'teacher',
            message: 'El docente ya tiene una clase programada en este horario'
        });
    }

    // Check group conflicts
    groups.forEach(groupId => {
        if (hasGroupConflict(schedules, groupId, day, startHour, duration, excludeScheduleId)) {
            conflicts.push({
                type: 'group',
                message: `El grupo ${groupId} ya tiene una clase programada en este horario`
            });
        }
    });

    // Check weekly limits
    groups.forEach(groupId => {
        if (exceedsWeeklyLimit(schedules, groupId, duration, excludeScheduleId)) {
            const config = getGroupConfig(groupId);
            conflicts.push({
                type: 'limit',
                message: `El grupo ${groupId} excedería el límite de ${config?.hoursPerWeek} horas semanales`
            });
        }
    });

    return conflicts;
};

/**
 * Check if the end hour is valid for the group
 */
export const isValidTimeSlot = (groupId, startHour, duration) => {
    const config = getGroupConfig(groupId);
    if (!config) return false;

    const endHour = startHour + duration;
    const maxEndHour = 6 + config.hoursPerDay;

    return startHour >= 6 && endHour <= maxEndHour;
};
