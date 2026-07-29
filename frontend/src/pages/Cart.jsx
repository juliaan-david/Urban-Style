import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { FiTrash2, FiMinus, FiPlus, FiArrowRight, FiShoppingBag } from 'react-icons/fi';

const Cart = () => {
    const { cart, updateQuantity, removeFromCart, cartTotal } = useContext(CartContext);
    const navigate = useNavigate();

    if (cart.length === 0) {
        return (
            <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center animate-fade-in">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6">
                    <FiShoppingBag size={48} />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Tu carrito está vacío</h2>
                <p className="text-slate-500 mb-8 max-w-md">Parece que aún no has añadido ningún producto. Explora nuestras colecciones y encuentra algo que te guste.</p>
                <NavLink to="/" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-xl transition-colors">
                    Explorar Productos
                </NavLink>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 lg:px-8 py-12 animate-fade-in">
            <h1 className="text-3xl font-bold text-slate-900 mb-8">Carrito de Compras</h1>
            
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Cart Items */}
                <div className="lg:w-2/3">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <ul className="divide-y divide-slate-100">
                            {cart.map((item) => (
                                <li key={item.id || item.cart_item_id} className="p-6 flex flex-col sm:flex-row items-center gap-6">
                                    <img 
                                        src={item.imagen_url} 
                                        alt={item.nombre} 
                                        className="w-24 h-32 object-cover rounded-lg bg-slate-50"
                                    />
                                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between w-full">
                                        <div className="mb-4 sm:mb-0">
                                            <h3 className="text-lg font-semibold text-slate-900 mb-1">{item.nombre}</h3>
                                            <p className="text-sm text-slate-500 mb-2">{item.categoria}</p>
                                            <div className="text-lg font-bold text-blue-600">${item.precio.toFixed(2)}</div>
                                        </div>
                                        
                                        <div className="flex items-center gap-6">
                                            <div className="flex items-center border border-slate-200 rounded-lg">
                                                <button 
                                                    onClick={() => updateQuantity(item.id || item.cart_item_id, item.cantidad - 1)}
                                                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-l-lg transition-colors"
                                                >
                                                    <FiMinus size={16} />
                                                </button>
                                                <span className="w-10 text-center font-semibold text-slate-900">{item.cantidad}</span>
                                                <button 
                                                    onClick={() => updateQuantity(item.id || item.cart_item_id, item.cantidad + 1)}
                                                    className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg transition-colors"
                                                >
                                                    <FiPlus size={16} />
                                                </button>
                                            </div>
                                            
                                            <button 
                                                onClick={() => removeFromCart(item.id || item.cart_item_id)}
                                                className="text-slate-400 hover:text-red-500 p-2 transition-colors"
                                                title="Eliminar"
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
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
                        <h3 className="text-xl font-bold text-slate-900 mb-6">Resumen del Pedido</h3>
                        
                        <div className="space-y-4 text-slate-600 mb-6">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-semibold text-slate-900">${cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Envío</span>
                                <span className="text-green-600 font-medium">Gratis</span>
                            </div>
                        </div>
                        
                        <div className="border-t border-slate-100 pt-4 mb-8">
                            <div className="flex justify-between items-center">
                                <span className="text-lg font-bold text-slate-900">Total</span>
                                <span className="text-2xl font-bold text-blue-600">${cartTotal.toFixed(2)}</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-2">Impuestos incluidos.</p>
                        </div>
                        
                        <button 
                            onClick={() => navigate('/checkout')}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2"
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
