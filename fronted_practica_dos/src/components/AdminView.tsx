// src/components/AdminView.tsx

import React, { useState } from 'react';
import { retrainModel} from '../api';
import type { RetrainResponse } from '../api';

import ResultDisplay from './ResultDisplay';

interface AdminViewProps {
    setView: (view: 'home' | 'user' | 'admin') => void;
}

const AdminView: React.FC<AdminViewProps> = ({ setView }) => {
    const [file, setFile] = useState<File | null>(null);
    const [result, setResult] = useState<RetrainResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Asegura que hay archivos y toma el primero
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
        } else {
            setFile(null);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setResult(null);

        if (!file) {
            setResult({ error: "Por favor, seleccione un archivo JSON o CSV.", status: 'fail', message: '' });
            return;
        }

        setLoading(true);

        const reader = new FileReader();
        reader.onload = async (event: ProgressEvent<FileReader>) => {
            try {
                // 1. Verificar si event.target existe
                if (!event.target) {
                    throw new Error("Error al leer el archivo: El objetivo del evento es nulo.");
                }

                // 2. Asegurar que el resultado de la lectura no es nulo/array buffer
                const result = event.target.result;

                if (typeof result !== 'string') {
                    throw new Error("El archivo no se pudo leer como texto.");
                }
                
                // Asumimos que el archivo es un JSON con la estructura esperada: { new_data: [...] }
                const fileContent = JSON.parse(result); 
                
                // 3. Llamamos a la API
                // Debes asegurarte de que fileContent tiene la estructura { new_data: any[] }
                if (!fileContent || !Array.isArray(fileContent.new_data)) {
                    throw new Error("El archivo JSON no tiene el formato '{\"new_data\": [...]}' esperado.");
                }

                const data = await retrainModel(fileContent);
                setResult(data);
                
            } catch (error) {
                console.error(error);
                setResult({ 
                    error: `Error: No se pudo procesar el archivo o conectar con el servicio. ${error}`,
                    status: 'fail',
                    message: 'Error de procesamiento.'
                });
            } finally {
                setLoading(false);
            }
        };
        reader.readAsText(file); // Lee el contenido del archivo como texto
    };

    return (
        <div className="view-content">
            <h2>Carga de Datos y Re-entrenamiento</h2>
            <p>Sube un archivo con nuevos registros para re-entrenar el modelo.</p>
            <form onSubmit={handleSubmit}>
                <label>Seleccionar archivo de nuevos registros (.json recomendado):
                    <input type="file" onChange={handleFileChange} accept=".json, .csv" required />
                </label>
                
                <button type="submit" disabled={loading}>
                    {loading ? 'Re-entrenando...' : 'Cargar y Re-entrenar'}
                </button>
                <button type="button" onClick={() => setView('home')}>Volver</button>
            </form>

            {result && <ResultDisplay data={result} isRetrain={true} />}
        </div>
    );
};

export default AdminView;