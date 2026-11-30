import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';
import { FiArrowRight } from 'react-icons/fi';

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

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const response = await api.get('/products');
                const shuffled = response.data.sort(() => 0.5 - Math.random());
                setFeaturedProducts(shuffled.slice(0, 4));
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeatured();
    }, []);

    return (
        <div className="animate-fade-in bg-zinc-950 min-h-screen text-white">
            
            {/* Hero / Main Title Section */}
            <section className="pt-12 sm:pt-20 md:pt-24 pb-8 sm:pb-12 px-4 lg:px-8 text-center max-w-full overflow-hidden">
                <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight sm:tracking-tighter uppercase mb-6 drop-shadow-2xl break-words">
                    MODA URBANA<br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-500">TU IDENTIDAD</span>
                </h1>
            </section>

            {/* Trends Section (3 Columns) */}
            <section className="container mx-auto px-4 lg:px-8 pb-16 sm:pb-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Column 1 */}
                    <div className="flex flex-col items-center group cursor-pointer">
                        <div className="w-full aspect-[3/4] overflow-hidden rounded-lg mb-6 relative">
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10 duration-500"></div>
                            <img src="/img/home_libre.png" alt="Libre" className="w-full h-full object-cover grayscale-[50%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-widest uppercase">LIBRE</h2>
                    </div>

                    {/* Column 2 */}
                    <div className="flex flex-col items-center group cursor-pointer mt-0 md:mt-12">
                        <div className="w-full aspect-[3/4] overflow-hidden rounded-lg mb-6 relative">
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10 duration-500"></div>
                            <img src="/img/home_autentico.png" alt="Auténtico" className="w-full h-full object-cover grayscale-[50%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-widest uppercase">AUTÉNTICO</h2>
                    </div>

                    {/* Column 3 */}
                    <div className="flex flex-col items-center group cursor-pointer">
                        <div className="w-full aspect-[3/4] overflow-hidden rounded-lg mb-6 relative">
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10 duration-500"></div>
                            <img src="/img/home_original.png" alt="Original" className="w-full h-full object-cover grayscale-[50%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black tracking-widest uppercase">ORIGINAL</h2>
                    </div>
                </div>

                <div className="mt-12 sm:mt-20 max-w-3xl mx-auto text-center px-2">
                    <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-light text-zinc-400 leading-relaxed">
                        Explora lo ultimo en ropa urbana streetwear diseñada para destacar, sin importar a donde vayas.
                    </p>
                </div>
            </section>

            {/* Collections Access */}
            <section className="py-16 sm:py-24 bg-black border-y border-zinc-900">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <NavLink to="/hombre" className="group relative min-h-[280px] h-[35vh] md:h-[60vh] overflow-hidden rounded-2xl flex items-center justify-center p-4">
                            <div className="absolute inset-0 bg-zinc-900"></div>
                            <img src="https://images.unsplash.com/photo-1516826957135-700ede19c111?q=80&w=1000&auto=format&fit=crop" alt="Colección Hombre" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 mix-blend-luminosity"/>
                            <div className="relative z-10 flex flex-col items-center text-center">
                                <h3 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4 text-white drop-shadow-lg">Hombre</h3>
                                <span className="bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-zinc-200 transition-colors">
                                    Ver Colección <FiArrowRight />
                                </span>
                            </div>
                        </NavLink>

                        <NavLink to="/mujer" className="group relative min-h-[280px] h-[35vh] md:h-[60vh] overflow-hidden rounded-2xl flex items-center justify-center p-4">
                            <div className="absolute inset-0 bg-zinc-900"></div>
                            <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop" alt="Colección Mujer" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 mix-blend-luminosity"/>
                            <div className="relative z-10 flex flex-col items-center text-center">
                                <h3 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4 text-white drop-shadow-lg">Mujer</h3>
                                <span className="bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-widest text-xs flex items-center gap-2 hover:bg-zinc-200 transition-colors">
                                    Ver Colección <FiArrowRight />
                                </span>
                            </div>
                        </NavLink>
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-24 bg-zinc-950">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="text-center mb-16 flex flex-col items-center">
                        <h2 className="text-3xl md:text-5xl font-black tracking-tighter uppercase mb-4">Lo Más Top</h2>
                        <div className="w-24 h-1 bg-white mb-6"></div>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="animate-pulse bg-zinc-900 rounded-2xl h-[450px]"></div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {featuredProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};


export default Home;
