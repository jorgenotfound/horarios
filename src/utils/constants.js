// School schedule constants based on business rules

export const GRADES_CONFIG = [
    { grade: 6, groups: ['6a'], hoursPerWeek: 30, hoursPerDay: 6 },
    { grade: 7, groups: ['7a'], hoursPerWeek: 30, hoursPerDay: 6 },
    { grade: 8, groups: ['8a'], hoursPerWeek: 30, hoursPerDay: 6 },
    { grade: 9, groups: ['9a'], hoursPerWeek: 30, hoursPerDay: 6 },
    { grade: 10, groups: ['10a', '10b'], hoursPerWeek: 35, hoursPerDay: 7 },
    { grade: 11, groups: ['11a', '11b'], hoursPerWeek: 35, hoursPerDay: 7 },
];

export const ALL_GROUPS = GRADES_CONFIG.flatMap(g => g.groups);

export const DAYS = [
    { id: 'monday', name: 'Lunes' },
    { id: 'tuesday', name: 'Martes' },
    { id: 'wednesday', name: 'Miércoles' },
    { id: 'thursday', name: 'Jueves' },
    { id: 'friday', name: 'Viernes' },
];

export const getGroupConfig = (groupId) => {
    const gradeNum = parseInt(groupId.replace(/[a-z]/g, ''));
    return GRADES_CONFIG.find(g => g.grade === gradeNum);
};

export const getHoursForGroup = (groupId) => {
    const config = getGroupConfig(groupId);
    if (!config) return [];

    const hours = [];
    for (let i = 0; i < config.hoursPerDay; i++) {
        hours.push(6 + i); // Starting from 6 AM
    }
    return hours;
};

export const formatHour = (hour) => {
    const suffix = hour < 12 ? 'AM' : 'PM';
    const displayHour = hour <= 12 ? hour : hour - 12;
    return `${displayHour}:00 ${suffix}`;
};

export const DURATIONS = [
    { value: 1, label: '1 hora' },
    { value: 2, label: '2 horas' },
];
