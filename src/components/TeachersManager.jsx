import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

function TeachersManager({ teachers, onUpdate, schedules }) {
    const [newName, setNewName] = useState('');

    const handleAdd = (e) => {
        e.preventDefault();
        const trimmedName = newName.trim();
        if (!trimmedName) return;

        const exists = teachers.some(t => t.name.toLowerCase() === trimmedName.toLowerCase());
        if (exists) {
            alert('Ya existe un docente con este nombre');
            return;
        }

        onUpdate([...teachers, { id: uuidv4(), name: trimmedName }]);
        setNewName('');
    };

    const handleDelete = (id) => {
        const isUsed = schedules.some(s => s.teacherId === id);
        if (isUsed) {
            alert('No se puede eliminar el docente porque tiene horarios asignados');
            return;
        }
        onUpdate(teachers.filter(t => t.id !== id));
    };

    return (
        <div className="two-column">
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Registrar Docente</h2>
                </div>
                <form onSubmit={handleAdd}>
                    <div className="form-inline">
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Nombre del docente"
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
                    <h2 className="card-title">Lista de Docentes</h2>
                    <span className="stat-value">{teachers.length}</span>
                </div>
                {teachers.length === 0 ? (
                    <div className="list-empty">
                        No hay docentes registrados
                    </div>
                ) : (
                    <div className="list">
                        {teachers.map(teacher => (
                            <div key={teacher.id} className="list-item">
                                <span className="list-item-name">👨‍🏫 {teacher.name}</span>
                                <button
                                    className="btn btn-danger btn-sm"
                                    onClick={() => handleDelete(teacher.id)}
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

export default TeachersManager;
