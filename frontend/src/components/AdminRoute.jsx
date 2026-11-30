import React, { useContext } from 'react';
import { Navigate, Outlet, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FiShield, FiAlertTriangle, FiArrowLeft, FiUserCheck } from 'react-icons/fi';

const AdminRoute = () => {
    const { user, token, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh] bg-zinc-950">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-2 border-zinc-700 border-t-white"></div>
                    <p className="text-zinc-500 text-xs tracking-widest uppercase font-semibold">Verificando permisos...</p>
                </div>
            </div>
        );
    }

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const isStaff = user && (user.rol === 'admin' || user.rol === 'auxiliar');

    if (!isStaff) {
        return (
            <div className="container mx-auto px-4 py-20 flex justify-center items-center min-h-[70vh]">
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 sm:p-12 max-w-lg w-full text-center shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-orange-500 to-red-600"></div>
                    
                    <div className="w-16 h-16 bg-red-950/60 border border-red-800/80 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-400">
                        <FiAlertTriangle size={32} />
                    </div>

                    <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tight">Acceso Restringido</h2>
                    <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                        Este módulo está reservado exclusivamente para los roles de <strong className="text-white">Administrador</strong> y <strong className="text-white">Auxiliar de Inventario</strong> de Urban Style.
                    </p>

                    <div className="bg-zinc-950/80 rounded-xl p-4 border border-zinc-800/80 mb-8 text-left">
                        <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-zinc-500 font-medium">Usuario conectado:</span>
                            <span className="text-white font-semibold">{user?.nombre || 'Desconocido'}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs mb-1">
                            <span className="text-zinc-500 font-medium">Correo:</span>
                            <span className="text-zinc-400">{user?.email}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-zinc-500 font-medium">Rol actual:</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-300 uppercase tracking-wider">
                                {user?.rol || 'usuario'}
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <Link 
                            to="/" 
                            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-3 px-5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2 border border-zinc-700"
                        >
                            <FiArrowLeft size={16} /> Volver a la Tienda
                        </Link>
                        <Link 
                            to="/login" 
                            className="flex-1 bg-white hover:bg-zinc-200 text-black font-bold py-3 px-5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                        >
                            <FiUserCheck size={16} /> Cambiar Cuenta
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return <Outlet />;
};

export default AdminRoute;
