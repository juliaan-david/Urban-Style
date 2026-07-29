import React, { useState, useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FiMail, FiLock } from 'react-icons/fi';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const res = await login(email, password);
        if (res.success) {
            navigate('/');
        } else {
            setError(res.error || 'Ocurrió un error al iniciar sesión');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2">
                {/* Image Side */}
                <div className="hidden lg:block relative bg-slate-100">
                    <img 
                        src="/img/login_logout_crear_cuenta.png" 
                        alt="Urban Style" 
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex flex-col justify-end p-8">
                        <h2 className="text-3xl font-bold text-white mb-2">Urban Style</h2>
                        <p className="text-slate-200">Tu destino para la moda más actual.</p>
                    </div>
                </div>

                {/* Form Side */}
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                    {/* Mobile Image */}
                    <div className="lg:hidden mb-8 rounded-xl overflow-hidden shadow-md h-48 relative">
                         <img 
                            src="/img/login_logout_crear_cuenta.png" 
                            alt="Urban Style" 
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Bienvenido de vuelta</h1>
                        <p className="text-slate-500">Por favor, inicia sesión en tu cuenta</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center mb-6">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electrónico</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <FiMail />
                                </div>
                                <input 
                                    type="email" 
                                    required
                                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" 
                                    placeholder="tu@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <FiLock />
                                </div>
                                <input 
                                    type="password" 
                                    required
                                    className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" 
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                        >
                            Iniciar Sesión
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-slate-600">
                        ¿No tienes cuenta?{' '}
                        <NavLink to="/register" className="font-semibold text-blue-600 hover:text-blue-500">
                            Regístrate
                        </NavLink>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
