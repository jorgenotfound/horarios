import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

function SubjectsManager({ subjects, onUpdate, schedules }) {
    const [newName, setNewName] = useState('');

    const handleAdd = (e) => {
        e.preventDefault();
        const trimmedName = newName.trim();
        if (!trimmedName) return;

        const exists = subjects.some(s => s.name.toLowerCase() === trimmedName.toLowerCase());
        if (exists) {
            alert('Ya existe una asignatura con este nombre');
            return;
        }

        onUpdate([...subjects, { id: uuidv4(), name: trimmedName }]);
        setNewName('');
    };

    const handleDelete = (id) => {
        const isUsed = schedules.some(s => s.subjectId === id);
        if (isUsed) {
            alert('No se puede eliminar la asignatura porque tiene horarios asignados');
            return;
        }
        onUpdate(subjects.filter(s => s.id !== id));
    };

    return (
        <div className="two-column">
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Registrar Asignatura</h2>
                </div>
                <form onSubmit={handleAdd}>
                    <div className="form-inline">
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Nombre de la asignatura"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary">
                            ➕ Agregar
                        </button>
                    </div>
                </form>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Lista de Asignaturas</h2>
                    <span className="stat-value">{subjects.length}</span>
                </div>
                {subjects.length === 0 ? (
                    <div className="list-empty">
                        No hay asignaturas registradas
                    </div>
                ) : (
                    <div className="list">
                        {subjects.map(subject => (
                            <div key={subject.id} className="list-item">
                                <span className="list-item-name">📚 {subject.name}</span>
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleDelete(subject.id)}
                                >
                                    🗑️ Eliminar
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SubjectsManager;
