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
    
    const [formData, setFormData] = useState({
        nombre: user?.nombre || '',
        direccion: '',
        telefono: '',
        correo: user?.email || '',
        tarjeta: '',
        expiracion: '',
        cvv: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    if (cart.length === 0 && !success) {
        navigate('/carrito');
        return null;
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        
        try {
            await api.post('/orders', {
                usuario_id: user.id, // AuthContext might provide this, but API handles user id via token ideally. Passing just in case.
                total: cartTotal,
                direccion_envio: `${formData.direccion}, Tel: ${formData.telefono}`
            });
            
            // Clear cart
            clearCart(); // Assume this clears local and backend if implemented
            
            setSuccess(true);
            setTimeout(() => {
                alert('¡Compra realizada con éxito! Tu pedido ha sido registrado.');
                navigate('/');
            }, 500);
            
        } catch (error) {
            console.error("Error creating order:", error);
            alert('Hubo un error al procesar tu pedido. Intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="container mx-auto px-4 py-32 text-center animate-fade-in">
                <FiCheckCircle className="mx-auto text-green-500 w-24 h-24 mb-6" />
                <h1 className="text-4xl font-bold text-slate-900 mb-4">¡Gracias por tu compra!</h1>
                <p className="text-xl text-slate-600 mb-8">Tu pedido ha sido procesado exitosamente.</p>
                <div className="w-16 h-16 mx-auto border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 lg:px-8 py-12 animate-fade-in">
            <h1 className="text-3xl font-bold text-slate-900 mb-8">Finalizar Compra</h1>
            
            <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row gap-8">
                
                {/* Forms Section */}
                <div className="lg:w-2/3 space-y-8">
                    
                    {/* Shipping Info */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                        <h2 className="text-xl font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100">1. Datos de Envío</h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Nombre Completo</label>
                                <input type="text" name="nombre" required value={formData.nombre} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                            </div>
                            
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Dirección de Envío</label>
                                <input type="text" name="direccion" required value={formData.direccion} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" placeholder="Calle, Número, Ciudad, CP" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Teléfono</label>
                                <input type="tel" name="telefono" required value={formData.telefono} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Correo Electrónico</label>
                                <input type="email" name="correo" required value={formData.correo} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                        <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                            <h2 className="text-xl font-bold text-slate-900">2. Método de Pago</h2>
                            <div className="flex gap-2 text-slate-400">
                                <FaCcVisa size={32} />
                                <FaCcMastercard size={32} />
                                <FaCcAmex size={32} />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">Número de Tarjeta</label>
                                <div className="relative">
                                    <input type="text" name="tarjeta" required maxLength="16" placeholder="0000 0000 0000 0000" value={formData.tarjeta} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Fecha Expiración</label>
                                <input type="text" name="expiracion" required maxLength="5" placeholder="MM/AA" value={formData.expiracion} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono" />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">CVV</label>
                                <input type="text" name="cvv" required maxLength="4" placeholder="123" value={formData.cvv} onChange={handleChange} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono" />
                            </div>
                        </div>
                        
                        <div className="mt-6 flex items-center text-sm text-slate-500 gap-2">
                            <FiLock /> <span>Tus pagos son procesados de forma segura (Simulación).</span>
                        </div>
                    </div>

                </div>

                {/* Summary Section */}
                <div className="lg:w-1/3">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
                        <h3 className="text-xl font-bold text-slate-900 mb-6">Resumen</h3>
                        
                        <div className="max-h-64 overflow-y-auto mb-6 pr-2 space-y-4">
                            {cart.map((item) => (
                                <div key={item.id || item.cart_item_id} className="flex gap-4">
                                    <img src={item.imagen_url} alt={item.nombre} className="w-16 h-16 object-cover rounded-lg bg-slate-50" />
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-slate-900 line-clamp-1">{item.nombre}</h4>
                                        <p className="text-xs text-slate-500">Cant: {item.cantidad}</p>
                                        <p className="text-sm font-bold text-blue-600">${(item.precio * item.cantidad).toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        <div className="border-t border-slate-100 pt-4 mb-8">
                            <div className="flex justify-between items-center text-lg">
                                <span className="font-bold text-slate-900">Total a Pagar</span>
                                <span className="font-bold text-blue-600">${cartTotal.toFixed(2)}</span>
                            </div>
                        </div>
                        
                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-70 flex justify-center items-center gap-2"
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
