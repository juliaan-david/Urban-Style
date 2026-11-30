import React, { useContext, useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiMenu, FiX, FiUser, FiPackage, FiSliders } from 'react-icons/fi';
import { FaFacebook, FaInstagram, FaTwitter, FaTiktok } from 'react-icons/fa';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import api from '../services/api';

const Layout = () => {
    const { user, logout } = useContext(AuthContext);
    const { cartCount } = useContext(CartContext);
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [showOrders, setShowOrders] = useState(false);
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const userMenuRef = useRef(null);

    const isStaff = user && (user.rol === 'admin' || user.rol === 'auxiliar');

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const activeStyle = ({ isActive }) =>
        isActive ? "text-white font-bold" : "text-slate-400 hover:text-white transition-colors font-medium";

    const handleLogout = () => {
        setIsUserMenuOpen(false);
        logout();
        navigate('/logout');
    };

    const handleShowOrders = async () => {
        setIsUserMenuOpen(false);
        setShowOrders(true);
        setOrdersLoading(true);
        try {
            const res = await api.get(`/orders/${user.id}`);
            setOrders(res.data);
        } catch (e) {
            setOrders([]);
        } finally {
            setOrdersLoading(false);
        }
    };

    const handleUserIconClick = () => {
        if (!user) {
            navigate('/login');
        } else {
            setIsUserMenuOpen(!isUserMenuOpen);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-zinc-950 font-sans selection:bg-zinc-800 selection:text-white">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-black border-b border-zinc-900 shadow-xl">
                <div className="container mx-auto px-4 lg:px-8 h-20 flex items-center justify-between">
                    {/* Logo */}
                    <NavLink to="/" className="text-2xl md:text-3xl font-black tracking-tighter text-white">
                        URBAN<span className="text-zinc-500">STYLE</span>
                    </NavLink>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center space-x-10 text-sm tracking-widest">
                        <NavLink to="/" className={activeStyle}>HOME</NavLink>
                        <NavLink to="/hombre" className={activeStyle}>HOMBRE</NavLink>
                        <NavLink to="/mujer" className={activeStyle}>MUJER</NavLink>
                        {isStaff && (
                            <NavLink to="/admin" className={({ isActive }) => 
                                isActive 
                                    ? "text-amber-400 font-extrabold flex items-center gap-1.5" 
                                    : "text-zinc-400 hover:text-amber-300 transition-colors font-semibold flex items-center gap-1.5"
                            }>
                                <FiSliders size={14} /> ADMIN PANEL
                            </NavLink>
                        )}
                    </nav>

                    {/* Desktop Right actions */}
                    <div className="hidden md:flex items-center space-x-6 text-white relative">
                        <NavLink to="/carrito" className="relative hover:text-zinc-400 transition-colors">
                            <FiShoppingCart size={22} />
                            {cartCount > 0 && (
                                <span className="absolute -top-2 -right-2 bg-white text-black text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                                    {cartCount}
                                </span>
                            )}
                        </NavLink>
                        
                        <div className="relative" ref={userMenuRef}>
                            <button 
                                onClick={handleUserIconClick}
                                className="hover:text-zinc-400 transition-colors flex items-center"
                                aria-label="Menú de usuario"
                            >
                                <FiUser size={22} />
                            </button>
                            
                            {/* User Dropdown */}
                            {isUserMenuOpen && user && (
                                <div className="absolute right-0 mt-6 w-60 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl py-2 z-50">
                                    <div className="px-4 py-3 border-b border-zinc-800">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <p className="text-sm font-semibold text-white truncate">{user.nombre}</p>
                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                                user.rol === 'admin' ? 'bg-purple-900/60 text-purple-300' : user.rol === 'auxiliar' ? 'bg-cyan-900/60 text-cyan-300' : 'bg-zinc-800 text-zinc-400'
                                            }`}>
                                                {user.rol || 'usuario'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                                    </div>
                                    <div className="py-2">
                                        {isStaff && (
                                            <NavLink
                                                to="/admin"
                                                onClick={() => setIsUserMenuOpen(false)}
                                                className="w-full text-left px-4 py-2 text-sm text-amber-400 hover:bg-zinc-800 hover:text-amber-300 transition-colors flex items-center gap-2 font-bold"
                                            >
                                                <FiSliders size={15} /> Panel Administrador
                                            </NavLink>
                                        )}
                                        <button
                                            onClick={handleShowOrders}
                                            className="w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors flex items-center gap-2"
                                        >
                                            <FiPackage size={14} /> Mis Pedidos
                                        </button>
                                    </div>
                                    <div className="py-2 border-t border-zinc-800">
                                        <button 
                                            onClick={handleLogout} 
                                            className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-zinc-800 hover:text-red-400 transition-colors font-medium"
                                        >
                                            Cerrar Sesión
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Mobile Right Actions (Carrito + Menú Hamburguesa) */}
                    <div className="flex md:hidden items-center space-x-4 text-white">
                        <NavLink to="/carrito" className="relative hover:text-zinc-400 transition-colors p-1" aria-label="Carrito de compras">
                            <FiShoppingCart size={22} />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-white text-black text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                                    {cartCount}
                                </span>
                            )}
                        </NavLink>
                        <button 
                            className="text-white hover:text-zinc-400 transition-colors p-1 focus:outline-none" 
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            aria-label="Abrir menú de navegación"
                        >
                            {isMobileMenuOpen ? <FiX size={26} /> : <FiMenu size={26} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Drawer */}
                {isMobileMenuOpen && (
                    <div className="md:hidden bg-zinc-950/98 backdrop-blur-md border-t border-zinc-900 max-h-[calc(100vh-5rem)] overflow-y-auto">
                        <div className="px-6 py-6 space-y-6 flex flex-col text-sm tracking-widest">
                            <NavLink to="/" onClick={() => setIsMobileMenuOpen(false)} className={activeStyle}>HOME</NavLink>
                            <NavLink to="/hombre" onClick={() => setIsMobileMenuOpen(false)} className={activeStyle}>HOMBRE</NavLink>
                            <NavLink to="/mujer" onClick={() => setIsMobileMenuOpen(false)} className={activeStyle}>MUJER</NavLink>
                            
                            <NavLink to="/carrito" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-3 text-zinc-300 hover:text-white pt-4 border-t border-zinc-900 transition-colors">
                                <FiShoppingCart size={20} />
                                <span>CARRITO ({cartCount})</span>
                            </NavLink>
                            
                            <div className="pt-6 border-t border-zinc-900">
                                {user ? (
                                    <div className="flex flex-col space-y-4">
                                        <div className="pb-1">
                                            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Conectado como</p>
                                            <p className="text-white font-bold text-base truncate">{user.nombre}</p>
                                            <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                                        </div>
                                        <button 
                                            onClick={() => { setIsMobileMenuOpen(false); handleShowOrders(); }}
                                            className="text-left text-zinc-300 hover:text-white transition-colors flex items-center gap-2 py-2"
                                        >
                                            <FiPackage size={16} /> Mis Pedidos
                                        </button>
                                        {isStaff && (
                                            <NavLink
                                                to="/admin"
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="text-left text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2 py-2 font-bold"
                                            >
                                                <FiSliders size={16} /> PANEL ADMINISTRATIVO
                                            </NavLink>
                                        )}
                                        <button 
                                            onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }} 
                                            className="text-left text-red-500 font-medium pt-2 hover:text-red-400 transition-colors"
                                        >
                                            CERRAR SESIÓN
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col space-y-3">
                                        <NavLink 
                                            to="/login" 
                                            onClick={() => setIsMobileMenuOpen(false)} 
                                            className="text-white font-semibold flex items-center gap-3 py-3 bg-zinc-900 hover:bg-zinc-800 px-4 rounded-xl transition-colors justify-center border border-zinc-800"
                                        >
                                            <FiUser size={18}/> INICIAR SESIÓN / REGISTRARSE
                                        </NavLink>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-grow bg-zinc-950 text-white flex flex-col">
                <Outlet />
            </main>

            {/* Footer */}
            <footer className="bg-black text-zinc-400 py-16 border-t border-zinc-900 mt-auto">
                <div className="container mx-auto px-4 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
                    <div className="col-span-1 md:col-span-2">
                        <h3 className="text-2xl font-black text-white tracking-tighter mb-4">URBAN<span className="text-zinc-500">STYLE</span></h3>
                        <p className="text-sm leading-relaxed max-w-sm text-zinc-500">
                            Tu identidad en cada prenda. Descubre el mejor streetwear diseñado para destacar sin importar a donde vayas.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Colecciones</h3>
                        <ul className="space-y-4 text-sm">
                            <li><NavLink to="/" className="hover:text-white transition-colors">Home</NavLink></li>
                            <li><NavLink to="/hombre" className="hover:text-white transition-colors">Hombre</NavLink></li>
                            <li><NavLink to="/mujer" className="hover:text-white transition-colors">Mujer</NavLink></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest">Síguenos</h3>
                        <div className="flex space-x-6">
                            <a href="#" className="text-zinc-500 hover:text-white transition-colors transform hover:scale-110"><FaFacebook size={22} /></a>
                            <a href="#" className="text-zinc-500 hover:text-white transition-colors transform hover:scale-110"><FaInstagram size={22} /></a>
                            <a href="#" className="text-zinc-500 hover:text-white transition-colors transform hover:scale-110"><FaTwitter size={22} /></a>
                            <a href="#" className="text-zinc-500 hover:text-white transition-colors transform hover:scale-110"><FaTiktok size={22} /></a>
                        </div>
                    </div>
                </div>
                <div className="container mx-auto px-4 lg:px-8 mt-16 pt-8 border-t border-zinc-900 text-center text-[10px] text-zinc-600 tracking-[0.2em] uppercase">
                    &copy; {new Date().getFullYear()} Urban Style. Todos los derechos reservados.
                </div>
            </footer>

            {/* Orders Modal */}
            {showOrders && (
                <div
                    className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setShowOrders(false)}
                >
                    <div
                        className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                            <div className="flex items-center gap-3">
                                <FiPackage className="text-white" size={20} />
                                <h2 className="text-lg font-bold text-white">Mis Pedidos</h2>
                            </div>
                            <button
                                onClick={() => setShowOrders(false)}
                                className="text-zinc-500 hover:text-white transition-colors"
                            >
                                <FiX size={22} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="overflow-y-auto flex-1 p-6">
                            {ordersLoading ? (
                                <div className="flex justify-center py-12">
                                    <div className="w-8 h-8 border-2 border-zinc-600 border-t-white rounded-full animate-spin"></div>
                                </div>
                            ) : orders.length === 0 ? (
                                <div className="text-center py-12">
                                    <FiPackage className="mx-auto text-zinc-600 mb-4" size={48} />
                                    <p className="text-zinc-400 font-medium">Aún no tienes pedidos</p>
                                    <p className="text-zinc-600 text-sm mt-1">Tus compras aparecerán aquí</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {orders.map(order => (
                                        <div key={order.id} className="bg-zinc-800 rounded-xl p-4 border border-zinc-700">
                                            <div className="flex items-center justify-between mb-3">
                                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Pedido #{order.id}</span>
                                                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${order.estado === 'completado' ? 'bg-green-900/50 text-green-400' : 'bg-yellow-900/50 text-yellow-400'}`}>
                                                    {order.estado}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-white font-bold text-lg">${Number(order.total).toFixed(2)}</p>
                                                    <p className="text-zinc-500 text-xs mt-1">{order.direccion_envio}</p>
                                                </div>
                                                <p className="text-zinc-500 text-xs text-right">
                                                    {new Date(order.fecha).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Layout;
