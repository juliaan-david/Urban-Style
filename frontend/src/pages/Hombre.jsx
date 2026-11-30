import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';

const ProductCard = ({ product }) => (
    <NavLink to={`/producto/${product.id}`} className="group block bg-zinc-900 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-zinc-800">
        <div className="relative aspect-[3/4] overflow-hidden bg-zinc-800">
            <img 
                src={product.imagen_url} 
                alt={product.nombre} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                loading="lazy"
            />
        </div>
        <div className="p-5">
            <h3 className="text-lg font-bold text-white mb-1 truncate">{product.nombre}</h3>
            <p className="text-sm text-zinc-400 mb-3">{product.categoria}</p>
            <div className="flex items-center justify-between">
                <span className="text-xl font-black text-white">${product.precio.toFixed(2)}</span>
                <span className="text-sm font-bold text-zinc-500 group-hover:text-white transition-colors uppercase tracking-wider">Ver &rarr;</span>
            </div>
        </div>
    </NavLink>
);

const Hombre = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products/category/Hombre');
                setProducts(response.data);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <div className="container mx-auto px-4 lg:px-8 py-10 sm:py-16 animate-fade-in text-white">
            <div className="mb-10 text-center">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white mb-3 uppercase">Colección Hombre</h1>
                <p className="text-zinc-400 text-sm sm:text-base max-w-2xl mx-auto">Descubre nuestra exclusiva selección de moda masculina diseñada para ti.</p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="animate-pulse bg-zinc-900 rounded-2xl h-[380px] border border-zinc-800"></div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-xl text-zinc-400 font-medium">No hay productos disponibles en esta categoría.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Hombre;
