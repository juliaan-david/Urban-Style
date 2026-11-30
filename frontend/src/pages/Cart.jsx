import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { FiTrash2, FiMinus, FiPlus, FiArrowRight, FiShoppingBag } from 'react-icons/fi';

const Cart = () => {
    const { cart, updateQuantity, removeFromCart, cartTotal } = useContext(CartContext);
    const navigate = useNavigate();

    if (cart.length === 0) {
        return (
            <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center animate-fade-in text-white">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400 mb-6">
                    <FiShoppingBag size={40} />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">Tu carrito está vacío</h2>
                <p className="text-zinc-400 mb-8 max-w-md text-sm sm:text-base">Parece que aún no has añadido ningún producto. Explora nuestras colecciones y encuentra algo que te guste.</p>
                <NavLink to="/" className="bg-white hover:bg-zinc-200 text-black font-bold py-3 px-8 rounded-xl transition-colors uppercase tracking-wider text-sm">
                    Explorar Productos
                </NavLink>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 lg:px-8 py-8 sm:py-12 animate-fade-in text-white">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-6 sm:mb-8 uppercase tracking-tight">Carrito de Compras</h1>
            
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Cart Items */}
                <div className="lg:w-2/3">
                    <div className="bg-zinc-900 rounded-2xl shadow-xl border border-zinc-800 overflow-hidden">
                        <ul className="divide-y divide-zinc-800">
                            {cart.map((item) => (
                                <li key={item.carrito_id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                                    <img 
                                        src={item.imagen_url} 
                                        alt={item.nombre} 
                                        className="w-24 h-32 object-cover rounded-xl bg-zinc-800 border border-zinc-700"
                                    />
                                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between w-full text-center sm:text-left">
                                        <div className="mb-4 sm:mb-0">
                                            <h3 className="text-base sm:text-lg font-bold text-white mb-1">{item.nombre}</h3>
                                            <p className="text-xs text-zinc-400 mb-2 uppercase tracking-wider">{item.categoria}</p>
                                            <div className="text-lg font-black text-white">${item.precio.toFixed(2)}</div>
                                        </div>
                                        
                                        <div className="flex items-center justify-center gap-4 sm:gap-6">
                                            <div className="flex items-center border border-zinc-700 bg-zinc-800 rounded-xl">
                                                <button 
                                                    onClick={() => updateQuantity(item.carrito_id, item.cantidad - 1)}
                                                    className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-700 rounded-l-xl transition-colors"
                                                    aria-label="Disminuir cantidad"
                                                >
                                                    <FiMinus size={16} />
                                                </button>
                                                <span className="w-10 text-center font-bold text-white">{item.cantidad}</span>
                                                <button 
                                                    onClick={() => updateQuantity(item.carrito_id, item.cantidad + 1)}
                                                    className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-700 rounded-r-xl transition-colors"
                                                    aria-label="Aumentar cantidad"
                                                >
                                                    <FiPlus size={16} />
                                                </button>
                                            </div>
                                            
                                            <button 
                                                onClick={() => removeFromCart(item.carrito_id)}
                                                className="text-zinc-500 hover:text-red-400 p-2 transition-colors rounded-lg hover:bg-zinc-800"
                                                title="Eliminar de la lista"
                                            >
                                                <FiTrash2 size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="lg:w-1/3">
                    <div className="bg-zinc-900 rounded-2xl shadow-xl border border-zinc-800 p-6 sticky top-24">
                        <h3 className="text-lg sm:text-xl font-bold text-white mb-6 uppercase tracking-wider">Resumen del Pedido</h3>
                        
                        <div className="space-y-4 text-zinc-400 text-sm mb-6">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-bold text-white">${cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Envío</span>
                                <span className="text-green-400 font-bold">Gratis</span>
                            </div>
                        </div>
                        
                        <div className="border-t border-zinc-800 pt-4 mb-6">
                            <div className="flex justify-between items-center">
                                <span className="text-base font-bold text-zinc-300">Total</span>
                                <span className="text-2xl font-black text-white">${cartTotal.toFixed(2)}</span>
                            </div>
                            <p className="text-xs text-zinc-500 mt-1">Impuestos incluidos.</p>
                        </div>
                        
                        <button 
                            onClick={() => navigate('/checkout')}
                            className="w-full bg-white hover:bg-zinc-200 text-black font-bold py-4 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 uppercase tracking-wider text-sm"
                        >
                            Proceder al Pago <FiArrowRight />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
