import React, { useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FiCheckCircle } from 'react-icons/fi';

const Logout = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        // Ejecutar logout (limpiar tokens y estado)
        logout();

        // Redirigir al login después de 3 segundos
        const timer = setTimeout(() => {
            navigate('/login');
        }, 3000);

        return () => clearTimeout(timer);
    }, [logout, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center animate-fade-in">
                
                <div className="mb-6 mx-auto w-48 h-48 rounded-full overflow-hidden shadow-lg border-4 border-white relative">
                    <img 
                        src="/img/login_logout_crear_cuenta.png" 
                        alt="Despedida Urban Style" 
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-blue-600/10 mix-blend-overlay"></div>
                </div>

                <div className="flex justify-center mb-4">
                    <FiCheckCircle className="text-green-500 w-12 h-12" />
                </div>
                
                <h1 className="text-2xl font-bold text-slate-900 mb-2">
                    ¡Has cerrado sesión exitosamente!
                </h1>
                
                <p className="text-slate-500 mb-6">
                    Esperamos verte pronto por aquí.
                </p>

                <div className="flex items-center justify-center space-x-2 text-sm text-slate-400">
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <span>Serás redirigido en unos segundos...</span>
                </div>
            </div>
        </div>
    );
};

export default Logout;
