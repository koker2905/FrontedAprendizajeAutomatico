// src/components/UserView.tsx

import React, { useState } from 'react';
import { predictStock} from '../api';
import type { PredictionResponse } from '../api';
import ResultDisplay from './ResultDisplay';

interface UserViewProps {
    setView: (view: 'home' | 'user' | 'admin') => void;
}

const UserView: React.FC<UserViewProps> = ({ setView }) => {
    const [date, setDate] = useState<string>('');
    const [productCode, setProductCode] = useState<string>('');
    const [allProducts, setAllProducts] = useState<boolean>(false);
    const [result, setResult] = useState<PredictionResponse | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);

        const code = allProducts ? null : productCode;
        
        // Validación básica
        if (!date || (!allProducts && !productCode)) {
            setResult({ 
                date: date, predicted_stock: 0, min_stock: 0, 
                is_alert: true, alert_message: "Error de validación. Revise los campos.", 
                error: "Validation Error" 
            });
            setLoading(false);
            return;
        }

        try {
            const payload = { date, product_code: code };
            const data = await predictStock(payload);
            setResult(data);
        } catch (error) {
            console.error(error);
            setResult({ 
                date: date, predicted_stock: 0, min_stock: 0, 
                is_alert: true, alert_message: "Error de conexión o en el servicio.", 
                error: (error as Error).message
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="view-content">
            <h2>Predicción de Stock</h2>
            <form onSubmit={handleSubmit}>
                <label>Fecha a predecir:
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
                </label>

                <label>
                    Predecir para todos los productos:
                    <input type="checkbox" checked={allProducts} onChange={(e) => {
                        setAllProducts(e.target.checked);
                        if (e.target.checked) setProductCode(''); 
                    }} />
                </label>

                <label>Código de Producto:
                    <input 
                        type="text" 
                        value={productCode} 
                        onChange={(e) => setProductCode(e.target.value)}
                        disabled={allProducts}
                        placeholder={allProducts ? 'Campo deshabilitado' : 'Ingrese código'}
                        required={!allProducts}
                    />
                </label>
                
                <button type="submit" disabled={loading}>
                    {loading ? 'Prediciendo...' : 'Predecir Stock'}
                </button>
                <button type="button" onClick={() => setView('home')}>Volver</button>
            </form>

            {result && <ResultDisplay data={result} />}
        </div>
    );
};

export default UserView;