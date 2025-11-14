// src/components/HomeView.tsx

import React from 'react';

interface HomeViewProps {
    // Define el tipo para la función que cambia la vista
    setView: (view: 'home' | 'user' | 'admin') => void;
}

const HomeView: React.FC<HomeViewProps> = ({ setView }) => {
    return (
        <div className="role-selector">
            <h2>Seleccione su Rol</h2>
            <button onClick={() => setView('user')}>Acceso Usuario (Predicción)</button>
            <button onClick={() => setView('admin')}>Acceso Administrador (Re-entrenamiento)</button>
        </div>
    );
};

export default HomeView;