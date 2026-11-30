import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { FaCcVisa, FaCcMastercard, FaCcAmex } from 'react-icons/fa';
import { FiLock, FiCheckCircle } from 'react-icons/fi';

const Checkout = () => {
    const { cart, cartTotal, clearCart } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [nombre, setNombre] = useState(user?.nombre || '');
    const [direccion, setDireccion] = useState('');
    const [telefono, setTelefono] = useState('');
    const [correo, setCorreo] = useState(user?.email || '');
    const [tarjeta, setTarjeta] = useState('');
    const [expiracion, setExpiracion] = useState('');
    const [cvv, setCvv] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    if (success) {
        return (
            <div className="container mx-auto px-4 py-20 sm:py-32 text-center animate-fade-in text-white">
                <FiCheckCircle className="mx-auto text-green-400 mb-6" size={80} />
                <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">¡Gracias por tu compra!</h1>
                <p className="text-base sm:text-xl text-zinc-400 mb-8">Tu pedido ha sido procesado exitosamente.</p>
                <button
                    onClick={() => navigate('/')}
                    className="bg-white hover:bg-zinc-200 text-black font-bold py-3 px-8 rounded-xl transition-colors uppercase tracking-wider text-sm"
                >
                    Volver al inicio
                </button>
            </div>
        );
    }

    if (cart.length === 0) {
        navigate('/carrito');
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            await api.post('/orders', {
                usuario_id: user.id,
                total: cartTotal,
                direccion_envio: `${direccion}, Tel: ${telefono}`
            });
            await clearCart(user.id);
            setSuccess(true);
        } catch (err) {
            console.error("Error creating order:", err);
            setError('Hubo un error al procesar tu pedido. Intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 lg:px-8 py-8 sm:py-12 animate-fade-in text-white">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-6 sm:mb-8 uppercase tracking-tight">Finalizar Compra</h1>
            
            <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
                
                {/* Forms Section */}
                <div className="lg:w-2/3 space-y-8">
                    
                    {/* Shipping Info */}
                    <div className="bg-zinc-900 rounded-2xl shadow-xl border border-zinc-800 p-6 sm:p-8">
                        <h2 className="text-lg sm:text-xl font-bold text-white mb-6 pb-4 border-b border-zinc-800 uppercase tracking-wider">1. Datos de Envío</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">Nombre Completo</label>
                                <input type="text" required value={nombre} onChange={e => setNombre(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white placeholder-zinc-500 text-sm sm:text-base" />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">Dirección de Envío</label>
                                <input type="text" required value={direccion} onChange={e => setDireccion(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white placeholder-zinc-500 text-sm sm:text-base" placeholder="Calle, Número, Ciudad, CP" />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">Teléfono</label>
                                <input type="tel" required value={telefono} onChange={e => setTelefono(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white placeholder-zinc-500 text-sm sm:text-base" />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">Correo Electrónico</label>
                                <input type="email" required value={correo} onChange={e => setCorreo(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white placeholder-zinc-500 text-sm sm:text-base" />
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-zinc-900 rounded-2xl shadow-xl border border-zinc-800 p-6 sm:p-8">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-zinc-800">
                            <h2 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wider">2. Método de Pago</h2>
                            <div className="flex gap-2 text-zinc-400">
                                <FaCcVisa size={28} />
                                <FaCcMastercard size={28} />
                                <FaCcAmex size={28} />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">Número de Tarjeta</label>
                                <input type="text" required maxLength="16" placeholder="0000 0000 0000 0000" value={tarjeta} onChange={e => setTarjeta(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white font-mono placeholder-zinc-500 text-sm sm:text-base" />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">Fecha Expiración</label>
                                <input type="text" required maxLength="5" placeholder="MM/AA" value={expiracion} onChange={e => setExpiracion(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white font-mono placeholder-zinc-500 text-sm sm:text-base" />
                            </div>

                            <div>
                                <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-2">CVV</label>
                                <input type="text" required maxLength="4" placeholder="123" value={cvv} onChange={e => setCvv(e.target.value)} className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-white focus:border-white outline-none transition-all text-white font-mono placeholder-zinc-500 text-sm sm:text-base" />
                            </div>
                        </div>
                        
                        <div className="mt-6 flex items-center text-xs sm:text-sm text-zinc-400 gap-2">
                            <FiLock className="shrink-0 text-zinc-300" /> <span>Tus pagos son procesados de forma segura (Simulación).</span>
                        </div>
                    </div>

                </div>

                {/* Summary Section */}
                <div className="lg:w-1/3">
                    <div className="bg-zinc-900 rounded-2xl shadow-xl border border-zinc-800 p-6 sticky top-24">
                        <h3 className="text-lg sm:text-xl font-bold text-white mb-6 uppercase tracking-wider">Resumen</h3>
                        
                        <div className="max-h-64 overflow-y-auto mb-6 pr-2 space-y-4 divide-y divide-zinc-800">
                            {cart.map((item) => (
                                <div key={item.carrito_id} className="flex gap-4 pt-4 first:pt-0">
                                    <img src={item.imagen_url} alt={item.nombre} className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-xl bg-zinc-800 border border-zinc-700 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="text-xs sm:text-sm font-semibold text-white truncate">{item.nombre}</h4>
                                        <p className="text-xs text-zinc-400">Cant: {item.cantidad}</p>
                                        <p className="text-xs sm:text-sm font-bold text-white">${(item.precio * item.cantidad).toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="border-t border-zinc-800 pt-4 mb-6">
                            <div className="flex justify-between items-center text-base sm:text-lg">
                                <span className="font-bold text-zinc-300">Total a Pagar</span>
                                <span className="font-black text-2xl text-white">${cartTotal.toFixed(2)}</span>
                            </div>
                        </div>
                        
                        {error && (
                            <div className="mb-4 bg-red-950/80 border border-red-800 text-red-300 rounded-xl px-4 py-3 text-xs sm:text-sm">
                                {error}
                            </div>
                        )}

                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white hover:bg-zinc-200 text-black font-bold py-4 px-6 rounded-xl shadow-lg transition-all duration-300 disabled:opacity-50 flex justify-center items-center gap-2 uppercase tracking-wider text-sm"
                        >
                            {loading ? <span className="animate-pulse">Procesando...</span> : `Pagar $${cartTotal.toFixed(2)}`}
                        </button>
                    </div>
                </div>

            </form>
        </div>
    );
};

export default Checkout;
