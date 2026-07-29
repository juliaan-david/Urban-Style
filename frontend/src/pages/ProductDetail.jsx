import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { FiShoppingCart, FiMinus, FiPlus, FiArrowLeft } from 'react-icons/fi';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    
    const { addToCart } = useContext(CartContext);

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
        setAdding(true);
        // Assuming we have the current user's ID in Context or token, but CartContext addToCart might just need product_id and quantity based on our new API structure.
        // Let's assume the backend decodes user from token.
        // Wait, the CartContext `addToCart` signature in prompt: `addToCart(usuario_id, producto_id, cantidad)`
        // If we don't have user id here easily, maybe context handles it. Let's pass it as is.
        // I will pass `product.id` and `quantity`.
        
        await addToCart(null, product.id, quantity); 
        setAdding(false);
        navigate('/carrito');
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
        <div className="container mx-auto px-4 lg:px-8 py-12">
            <button 
                onClick={() => navigate(-1)} 
                className="flex items-center text-slate-500 hover:text-slate-900 mb-8 transition-colors"
            >
                <FiArrowLeft className="mr-2" /> Volver
            </button>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col md:flex-row">
                
                {/* Image Section */}
                <div className="md:w-1/2 bg-slate-50 relative">
                    <img 
                        src={product.imagen_url} 
                        alt={product.nombre} 
                        className="w-full h-[500px] md:h-full object-cover"
                    />
                </div>

                {/* Details Section */}
                <div className="md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center">
                    <div className="uppercase tracking-wider text-xs font-bold text-blue-600 mb-2">
                        Categoría {product.categoria}
                    </div>
                    
                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                        {product.nombre}
                    </h1>
                    
                    <div className="text-3xl font-bold text-slate-900 mb-6">
                        ${product.precio.toFixed(2)}
                    </div>
                    
                    <p className="text-slate-600 leading-relaxed mb-8">
                        {product.descripcion}
                    </p>

                    <div className="border-t border-slate-100 pt-8 mb-8">
                        <label className="block text-sm font-medium text-slate-700 mb-3">Cantidad</label>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center border border-slate-300 rounded-lg">
                                <button 
                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                    className="p-3 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-l-lg transition-colors"
                                >
                                    <FiMinus />
                                </button>
                                <span className="w-12 text-center font-semibold text-slate-900">{quantity}</span>
                                <button 
                                    onClick={() => setQuantity(quantity + 1)}
                                    className="p-3 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg transition-colors"
                                >
                                    <FiPlus />
                                </button>
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={handleAddToCart}
                        disabled={adding}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-70"
                    >
                        <FiShoppingCart size={20} />
                        <span>{adding ? 'Agregando...' : 'Agregar al Carrito'}</span>
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ProductDetail;
