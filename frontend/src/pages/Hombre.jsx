import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';

const ProductCard = ({ product }) => (
    <NavLink to={`/producto/${product.id}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
        <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
            <img 
                src={product.imagen_url} 
                alt={product.nombre} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
            />
        </div>
        <div className="p-5">
            <h3 className="text-lg font-semibold text-slate-900 mb-1 truncate">{product.nombre}</h3>
            <p className="text-sm text-slate-500 mb-3">{product.categoria}</p>
            <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-blue-600">${product.precio.toFixed(2)}</span>
                <span className="text-sm font-medium text-slate-600 group-hover:text-blue-600 transition-colors">Ver Detalles &rarr;</span>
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
        <div className="container mx-auto px-4 lg:px-8 py-12 animate-fade-in">
            <div className="mb-10 text-center">
                <h1 className="text-4xl font-bold text-slate-900 mb-4">Colección Hombre</h1>
                <p className="text-slate-500 max-w-2xl mx-auto">Descubre nuestra exclusiva selección de moda masculina diseñada para ti.</p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="animate-pulse bg-white rounded-2xl h-[400px]"></div>
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-xl text-slate-600">No hay productos disponibles en esta categoría.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Hombre;
