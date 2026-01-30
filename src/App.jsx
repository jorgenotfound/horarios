import { useState, useEffect } from 'react';
import { loadData, saveData, exportToJSON, importFromJSON } from './utils/storage';
import TeachersManager from './components/TeachersManager';
import SubjectsManager from './components/SubjectsManager';
import ScheduleAssigner from './components/ScheduleAssigner';
import GroupScheduleView from './components/GroupScheduleView';
import TeacherScheduleView from './components/TeacherScheduleView';

const TABS = [
    { id: 'teachers', label: '👨‍🏫 Docentes' },
    { id: 'subjects', label: '📚 Asignaturas' },
    { id: 'assign', label: '📅 Asignar Horario' },
    { id: 'group-view', label: '👥 Ver por Grupo' },
    { id: 'teacher-view', label: '👨‍🏫 Ver por Docente' },
];

function App() {
    const [activeTab, setActiveTab] = useState('teachers');
    const [data, setData] = useState(() => loadData());

    useEffect(() => {
        saveData(data);
    }, [data]);

    const handleImport = async (e) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const importedData = await importFromJSON(file);
                setData(importedData);
                alert('Datos importados correctamente');
            } catch (error) {
                alert(error.message);
            }
        }
        e.target.value = '';
    };

    const handleExport = () => {
        exportToJSON(data);
    };

    const updateData = (key, value) => {
        setData(prev => ({ ...prev, [key]: value }));
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'teachers':
                return (
                    <TeachersManager
                        teachers={data.teachers}
                        onUpdate={(teachers) => updateData('teachers', teachers)}
                        schedules={data.schedules}
                    />
                );
            case 'subjects':
                return (
                    <SubjectsManager
                        subjects={data.subjects}
                        onUpdate={(subjects) => updateData('subjects', subjects)}
                        schedules={data.schedules}
                    />
                );
            case 'assign':
                return (
                    <ScheduleAssigner
                        teachers={data.teachers}
                        subjects={data.subjects}
                        schedules={data.schedules}
                        onUpdate={(schedules) => updateData('schedules', schedules)}
                    />
                );
            case 'group-view':
                return (
                    <GroupScheduleView
                        schedules={data.schedules}
                        teachers={data.teachers}
                        subjects={data.subjects}
                        onUpdate={(schedules) => updateData('schedules', schedules)}
                    />
                );
            case 'teacher-view':
                return (
                    <TeacherScheduleView
                        schedules={data.schedules}
                        teachers={data.teachers}
                        subjects={data.subjects}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <>
            <header className="app-header">
                <div className="header-content">
                    <h1 className="app-title">
                        <span className="app-title-icon">🏫</span>
                        Horarios Escolares
                    </h1>
                    <div className="header-actions">
                        <div className="file-input-wrapper">
                            <button className="btn btn-secondary">
                                📥 Importar JSON
                            </button>
                            <input type="file" accept=".json" onChange={handleImport} />
                        </div>
                        <button className="btn btn-secondary" onClick={handleExport}>
                            📤 Exportar JSON
                        </button>
                    </div>
                </div>
            </header>

            <main className="app-container">
                <nav className="nav-tabs">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>

                {renderContent()}
            </main>
        </>
    );
}

export default App;
