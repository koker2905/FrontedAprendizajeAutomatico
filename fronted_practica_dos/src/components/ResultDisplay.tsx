// src/components/ResultDisplay.tsx

import React from 'react';
import type{ PredictionResponse, RetrainResponse } from '../api';

interface ResultDisplayProps {
    // Acepta cualquiera de las dos respuestas posibles
    data: PredictionResponse | RetrainResponse;
    // Bandera para diferenciar si es una respuesta de re-entrenamiento
    isRetrain?: boolean;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ data, isRetrain = false }) => {
    // Manejo de errores generales (si el backend devuelve un objeto con 'error')
    if (data.error) {
        return <div className="result-box error">Error: {data.error}</div>;
    }

    if (isRetrain) {
        // --- Respuesta del servicio de re-entrenamiento (AdminView) ---
        const retrainData = data as RetrainResponse;
        return (
            <div className="result-box success">
                <h3>¡Re-entrenamiento Exitoso!</h3>
                <p><strong>Estado:</strong> {retrainData.status}</p>
                <p><strong>Mensaje:</strong> {retrainData.message}</p>
                <p><em>Las predicciones se han actualizado y deberían ser distintas.</em></p>
            </div>
        );
    }

    // --- Respuesta del servicio de predicción (UserView) ---
    const predictionData = data as PredictionResponse;
    
    // Determina la clase CSS basada en si hay alerta
    const alertClass = predictionData.is_alert ? 'alert' : 'success';

    return (
        <div className={`result-box ${alertClass}`}>
            <h3>Resultado de la Predicción</h3>
            <p>Fecha: <strong>{predictionData.date}</strong></p>
            <p>Stock Predicho: <strong>{predictionData.predicted_stock}</strong></p>
            <p>Stock Mínimo: {predictionData.min_stock}</p>
            
            {/* Muestra la alerta si la estimación es más baja del stock mínimo  */}
            {predictionData.is_alert && (
                <p className="alert-message">⚠️ **ALERTA:** {predictionData.alert_message}</p>
            )}
            
            {!predictionData.is_alert && (
                <p className="success-message">✅ Stock suficiente.</p>
            )}
        </div>
    );
};

export default ResultDisplay;