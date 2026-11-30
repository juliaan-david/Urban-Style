import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { FiShoppingCart, FiMinus, FiPlus, FiArrowLeft, FiCheck, FiAlertTriangle } from 'react-icons/fi';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [added, setAdded] = useState(false);
    
    const { addToCart } = useContext(CartContext);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await api.get(`/products/${id}`);
                setProduct(response.data);
            } catch (error) {
                console.error("Error fetching product details:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setAdding(true);
        await addToCart(product.id, quantity);
        setAdding(false);
        setAdded(true);
        setTimeout(() => setAdded(false), 2500);
    };

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-20 flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <h2 className="text-2xl font-bold text-slate-800">Producto no encontrado</h2>
                <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline">Volver</button>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 lg:px-8 py-8 sm:py-12 animate-fade-in text-white">
            <button 
                onClick={() => navigate(-1)} 
                className="flex items-center text-zinc-400 hover:text-white mb-6 sm:mb-8 transition-colors font-medium text-sm"
            >
                <FiArrowLeft className="mr-2" /> Volver
            </button>

            <div className="bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-800 overflow-hidden flex flex-col md:flex-row">
                
                {/* Image Section */}
                <div className="md:w-1/2 bg-zinc-800 relative">
                    <img 
                        src={product.imagen_url} 
                        alt={product.nombre} 
                        className="w-full h-72 sm:h-96 md:h-full object-cover"
                    />
                </div>

                {/* Details Section */}
                <div className="md:w-1/2 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center">
                    <div className="uppercase tracking-widest text-xs font-bold text-zinc-400 mb-2">
                        Categoría {product.categoria}
                    </div>
                    
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-3">
                        {product.nombre}
                    </h1>
                    
                    <div className="text-2xl sm:text-3xl font-black text-white mb-6">
                        ${product.precio.toFixed(2)}
                    </div>
                    
                    <p className="text-zinc-400 leading-relaxed mb-6 sm:mb-8 text-sm sm:text-base">
                        {product.descripcion}
                    </p>

                    {/* Stock Alert Status */}
                    {product.stock === 0 || product.activo === 0 ? (
                        <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-800 text-red-300 flex items-center gap-3">
                            <FiAlertTriangle className="text-red-400 shrink-0" size={20} />
                            <div>
                                <p className="font-bold text-sm uppercase tracking-wide">Prenda Agotada (0 en Stock)</p>
                                <p className="text-xs text-red-300/80">Este artículo no está disponible para compra en este momento.</p>
                            </div>
                        </div>
                    ) : product.stock <= 5 ? (
                        <div className="mb-4 text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                            <FiAlertTriangle size={14} /> ¡Últimas {product.stock} unidades disponibles en inventario!
                        </div>
                    ) : null}

                    {/* Quantity Selector (Solo si hay stock disponible) */}
                    {product.stock > 0 && product.activo !== 0 && (
                        <div className="border-t border-zinc-800 pt-6 mb-6">
                            <label className="block text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-3">Cantidad</label>
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center border border-zinc-700 bg-zinc-800 rounded-xl">
                                    <button 
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="p-3 text-zinc-300 hover:text-white hover:bg-zinc-700 rounded-l-xl transition-colors"
                                        aria-label="Disminuir cantidad"
                                    >
                                        <FiMinus />
                                    </button>
                                    <span className="w-12 text-center font-bold text-white">{quantity}</span>
                                    <button 
                                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                        className="p-3 text-zinc-300 hover:text-white hover:bg-zinc-700 rounded-r-xl transition-colors"
                                        aria-label="Aumentar cantidad"
                                    >
                                        <FiPlus />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Toast notification */}
                    <div className={`overflow-hidden transition-all duration-500 ${added ? 'max-h-20 opacity-100 mb-4' : 'max-h-0 opacity-0'}`}>
                        <div className="flex items-center gap-3 bg-green-950/80 border border-green-800 text-green-300 rounded-xl px-4 py-3">
                            <FiCheck className="text-green-400 shrink-0" size={18} />
                            <span className="text-sm font-medium">¡Producto añadido al carrito correctamente!</span>
                        </div>
                    </div>

                    <button 
                        onClick={handleAddToCart}
                        disabled={adding || added || product.stock === 0 || product.activo === 0}
                        className={`w-full font-bold py-4 px-8 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base uppercase tracking-wider ${
                            product.stock === 0 || product.activo === 0
                                ? 'bg-zinc-800 text-zinc-500 border border-zinc-700'
                                : added 
                                ? 'bg-green-600 hover:bg-green-500 text-white' 
                                : 'bg-white hover:bg-zinc-200 text-black'
                        }`}
                    >
                        {product.stock === 0 || product.activo === 0 ? (
                            <span>Prenda Agotada</span>
                        ) : added ? (
                            <>
                                <FiCheck size={20} />
                                <span>¡Añadido!</span>
                            </>
                        ) : (
                            <>
                                <FiShoppingCart size={20} />
                                <span>{adding ? 'Agregando...' : 'Agregar al Carrito'}</span>
                            </>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ProductDetail;
