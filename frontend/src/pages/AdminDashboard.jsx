import React, { useState, useEffect, useContext } from 'react';
import { 
    FiPlus, FiEdit2, FiTrash2, FiAlertTriangle, FiCheckCircle, 
    FiLock, FiUnlock, FiSearch, FiRefreshCw, FiPackage, 
    FiLayers, FiDollarSign, FiX, FiCheck, FiSliders, FiEye, FiImage, FiTrendingUp 
} from 'react-icons/fi';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';

// Imágenes muestra de moda urbana para selección rápida en el modal
const SAMPLE_IMAGES = [
    { label: 'Hoodie Streetwear', url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80' },
    { label: 'Chaqueta Biker', url: 'https://images.unsplash.com/photo-1551028719-0c1db9662902?auto=format&fit=crop&q=80' },
    { label: 'Jeans Urbanos', url: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80' },
    { label: 'Camiseta Oversize', url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80' },
    { label: 'Vestido Urbano', url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80' },
    { label: 'Pantalón Cargo/Chino', url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80' }
];

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);

    // Estados de datos
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filtros y búsqueda
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all'); // all, zero_stock, low_stock, in_stock, blocked

    // Modales
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [productToDelete, setProductToDelete] = useState(null);

    // Formulario de Producto
    const [formData, setFormData] = useState({
        nombre: '',
        descripcion: '',
        precio: '',
        stock: 15,
        categoria_id: 1,
        imagen_url: '',
        activo: 1
    });
    const [formErrors, setFormErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    // Alertas y Toasts
    const [toast, setToast] = useState(null);

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    // Cargar productos y categorías
    const fetchData = async () => {
        try {
            setLoading(true);
            const [prodRes, catRes] = await Promise.all([
                api.get('/products'),
                api.get('/products/categories').catch(() => ({ data: [{ id: 1, nombre: 'Hombre' }, { id: 2, nombre: 'Mujer' }] }))
            ]);
            setProducts(prodRes.data);
            setCategories(catRes.data);
        } catch (error) {
            showToast('Error al conectar con el servidor: ' + (error.response?.data?.error || error.message), 'error');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Cálculo de Métricas y KPIs
    const totalProducts = products.length;
    const zeroStockProducts = products.filter(p => (p.stock || 0) === 0);
    const lowStockProducts = products.filter(p => (p.stock || 0) > 0 && (p.stock || 0) <= 5);
    const inStockProducts = products.filter(p => (p.stock || 0) > 5);
    const blockedProducts = products.filter(p => p.activo === 0);
    const totalInventoryValue = products.reduce((acc, p) => acc + (p.precio * (p.stock || 0)), 0);

    // Manejo de Modales
    const handleOpenCreateModal = () => {
        setEditingProduct(null);
        setFormData({
            nombre: '',
            descripcion: '',
            precio: '',
            stock: 15,
            categoria_id: categories[0]?.id || 1,
            imagen_url: SAMPLE_IMAGES[0].url,
            activo: 1
        });
        setFormErrors({});
        setIsProductModalOpen(true);
    };

    const handleOpenEditModal = (product) => {
        setEditingProduct(product);
        setFormData({
            nombre: product.nombre,
            descripcion: product.descripcion,
            precio: product.precio,
            stock: product.stock !== undefined ? product.stock : 10,
            categoria_id: product.categoria_id,
            imagen_url: product.imagen_url,
            activo: product.activo !== undefined ? product.activo : 1
        });
        setFormErrors({});
        setIsProductModalOpen(true);
    };

    const handleOpenDeleteModal = (product) => {
        setProductToDelete(product);
        setIsDeleteModalOpen(true);
    };

    // Validar Formulario
    const validateForm = () => {
        const errors = {};
        if (!formData.nombre.trim()) errors.nombre = 'El nombre de la prenda es requerido.';
        if (!formData.descripcion.trim()) errors.descripcion = 'La descripción es requerida.';
        if (!formData.precio || isNaN(formData.precio) || Number(formData.precio) <= 0) {
            errors.precio = 'Ingresa un precio válido mayor a 0.';
        }
        if (formData.stock === '' || isNaN(formData.stock) || Number(formData.stock) < 0) {
            errors.stock = 'El stock no puede ser negativo.';
        }
        if (!formData.imagen_url.trim()) errors.imagen_url = 'La URL de la imagen es obligatoria.';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Guardar Producto (Crear o Actualizar)
    const handleSaveProduct = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsSaving(true);
        try {
            const payload = {
                ...formData,
                precio: parseFloat(formData.precio),
                stock: parseInt(formData.stock, 10),
                categoria_id: parseInt(formData.categoria_id, 10),
                activo: parseInt(formData.activo, 10)
            };

            if (editingProduct) {
                // Actualizar
                const res = await api.put(`/products/${editingProduct.id}`, payload);
                setProducts(products.map(p => p.id === editingProduct.id ? (res.data.producto || { ...p, ...payload }) : p));
                showToast(`Producto "${payload.nombre}" actualizado correctamente.`, 'success');
            } else {
                // Crear
                const res = await api.post('/products', payload);
                const nuevo = res.data.producto || { id: res.data.id, ...payload, categoria_nombre: categories.find(c => c.id === payload.categoria_id)?.nombre || 'General' };
                setProducts([nuevo, ...products]);
                showToast(`Nueva prenda "${payload.nombre}" añadida al catálogo.`, 'success');
            }
            setIsProductModalOpen(false);
        } catch (error) {
            showToast('Error al guardar el producto: ' + (error.response?.data?.error || error.message), 'error');
        } finally {
            setIsSaving(false);
        }
    };

    // Toggle de Bloqueo / Activación
    const handleToggleStatus = async (productId, currentStatus) => {
        try {
            await api.patch(`/products/${productId}/toggle-status`);
            const updatedActivo = currentStatus === 1 ? 0 : 1;
            setProducts(products.map(p => p.id === productId ? { ...p, activo: updatedActivo } : p));
            showToast(
                updatedActivo === 1 
                    ? 'Producto desbloqueado. Ahora es visible en la tienda pública.' 
                    : 'Producto bloqueado. Ha sido pausado y ocultado del público.',
                updatedActivo === 1 ? 'success' : 'warning'
            );
        } catch (error) {
            showToast('Error al cambiar el estado del producto: ' + (error.response?.data?.error || error.message), 'error');
        }
    };

    // Ajuste Rápido de Stock (+1, -1, o Reabastecer +10)
    const handleQuickStockUpdate = async (productId, currentStock, delta) => {
        const newStock = Math.max(0, (currentStock || 0) + delta);
        try {
            await api.patch(`/products/${productId}/stock`, { stock: newStock });
            setProducts(products.map(p => p.id === productId ? { ...p, stock: newStock } : p));
            if (newStock === 0) {
                showToast('¡Alerta! Stock actualizado a 0. La prenda ahora figura como AGOTADA.', 'warning');
            } else {
                showToast(`Stock actualizado a ${newStock} unidades.`, 'success');
            }
        } catch (error) {
            showToast('Error al actualizar stock: ' + (error.response?.data?.error || error.message), 'error');
        }
    };

    // Eliminar Producto
    const handleDeleteProduct = async () => {
        if (!productToDelete) return;
        try {
            await api.delete(`/products/${productToDelete.id}`);
            setProducts(products.filter(p => p.id !== productToDelete.id));
            showToast(`Prenda "${productToDelete.nombre}" eliminada definitivamente.`, 'success');
            setIsDeleteModalOpen(false);
            setProductToDelete(null);
        } catch (error) {
            showToast('Error al eliminar producto: ' + (error.response?.data?.error || error.message), 'error');
        }
    };

    // Filtrar Productos
    const filteredProducts = products.filter(product => {
        const matchesSearch = 
            product.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.descripcion.toLowerCase().includes(searchQuery.toLowerCase()) ||
            product.id.toString().includes(searchQuery);

        const matchesCat = 
            selectedCategory === 'all' || 
            product.categoria_id.toString() === selectedCategory ||
            (product.categoria_nombre && product.categoria_nombre.toLowerCase() === selectedCategory.toLowerCase());

        let matchesStatus = true;
        const stock = product.stock || 0;
        if (statusFilter === 'zero_stock') matchesStatus = stock === 0;
        else if (statusFilter === 'low_stock') matchesStatus = stock > 0 && stock <= 5;
        else if (statusFilter === 'in_stock') matchesStatus = stock > 5;
        else if (statusFilter === 'blocked') matchesStatus = product.activo === 0;

        return matchesSearch && matchesCat && matchesStatus;
    });

    return (
        <div className="container mx-auto px-4 lg:px-8 py-8 sm:py-12 animate-fade-in text-white min-h-[85vh]">
            
            {/* TOAST FLOTANTE */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-[120] max-w-md w-full animate-bounce-short">
                    <div className={`p-4 rounded-2xl shadow-2xl border flex items-center gap-3 backdrop-blur-md ${
                        toast.type === 'success' 
                            ? 'bg-zinc-900/95 border-emerald-500/80 text-emerald-300' 
                            : toast.type === 'warning'
                            ? 'bg-zinc-900/95 border-amber-500/80 text-amber-300'
                            : 'bg-zinc-900/95 border-red-500/80 text-red-300'
                    }`}>
                        {toast.type === 'success' && <FiCheckCircle size={22} className="text-emerald-400 shrink-0" />}
                        {toast.type === 'warning' && <FiAlertTriangle size={22} className="text-amber-400 shrink-0" />}
                        {toast.type === 'error' && <FiAlertTriangle size={22} className="text-red-400 shrink-0" />}
                        <p className="text-sm font-semibold flex-1 leading-snug">{toast.message}</p>
                        <button onClick={() => setToast(null)} className="text-zinc-500 hover:text-white transition-colors">
                            <FiX size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* HEADER DEL MÓDULO ADMINISTRATIVO */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-zinc-800">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                            user?.rol === 'admin' 
                                ? 'bg-purple-950/80 text-purple-300 border border-purple-700/60' 
                                : 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60'
                        }`}>
                            ROL: {user?.rol === 'admin' ? 'ADMINISTRADOR GENERAL' : 'AUXILIAR DE INVENTARIO'}
                        </span>
                        <span className="text-xs text-zinc-500 font-medium">| {user?.nombre} ({user?.email})</span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
                        Gestión de Catálogo & Stock
                    </h1>
                    <p className="text-zinc-400 text-sm mt-1">
                        Control integral de inventario, alertas de prendas agotadas, publicación y edición para Urban Style.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => { setRefreshing(true); fetchData(); }}
                        disabled={refreshing}
                        className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white p-3.5 rounded-xl border border-zinc-800 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                        title="Recargar catálogo"
                    >
                        <FiRefreshCw className={refreshing ? 'animate-spin' : ''} size={18} />
                    </button>
                    <button
                        onClick={handleOpenCreateModal}
                        className="bg-white hover:bg-zinc-200 text-black font-extrabold px-6 py-3.5 rounded-xl transition-all shadow-lg flex items-center gap-2.5 text-sm uppercase tracking-wider"
                    >
                        <FiPlus size={20} /> Nueva Prenda
                    </button>
                </div>
            </div>

            {/* BANNER DE ALERTA CRÍTICA CUANDO HAY 0 EN STOCK */}
            {zeroStockProducts.length > 0 && (
                <div className="mt-8 bg-red-950/40 border border-red-800/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
                    <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-red-900/60 border border-red-700/60 flex items-center justify-center text-red-400 shrink-0">
                            <FiAlertTriangle size={24} className="animate-pulse" />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-red-200 uppercase tracking-wide">
                                ¡Atención de Inventario! {zeroStockProducts.length} {zeroStockProducts.length === 1 ? 'prenda tiene' : 'prendas tienen'} 0 unidades en Stock
                            </h3>
                            <p className="text-xs sm:text-sm text-red-300/80 mt-0.5">
                                Los productos con stock en cero figuran como <strong>Agotados</strong> para los clientes. Te recomendamos reabastecer o pausar su publicación.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setStatusFilter(statusFilter === 'zero_stock' ? 'all' : 'zero_stock')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shrink-0 ${
                            statusFilter === 'zero_stock'
                                ? 'bg-red-600 text-white'
                                : 'bg-red-900/60 hover:bg-red-800 text-red-200 border border-red-700'
                        }`}
                    >
                        {statusFilter === 'zero_stock' ? 'Mostrar Todos' : 'Ver Agotados (0 Stock)'}
                    </button>
                </div>
            )}

            {/* TARJETAS DE MÉTRICAS (KPIs) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-8">
                {/* Total Productos */}
                <div 
                    onClick={() => setStatusFilter('all')}
                    className={`bg-zinc-900 border rounded-2xl p-5 cursor-pointer transition-all ${
                        statusFilter === 'all' ? 'border-zinc-500 ring-2 ring-zinc-700' : 'border-zinc-800 hover:border-zinc-700'
                    }`}
                >
                    <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider">Total Catálogo</span>
                        <FiLayers size={18} />
                    </div>
                    <p className="text-3xl font-black text-white">{totalProducts}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Prendas registradas en sistema</p>
                </div>

                {/* Stock en Cero (Agotados) */}
                <div 
                    onClick={() => setStatusFilter('zero_stock')}
                    className={`bg-zinc-900 border rounded-2xl p-5 cursor-pointer transition-all ${
                        zeroStockProducts.length > 0 ? 'border-red-800/80 bg-red-950/20' : 'border-zinc-800'
                    } ${statusFilter === 'zero_stock' ? 'ring-2 ring-red-500' : 'hover:border-red-700'}`}
                >
                    <div className="flex items-center justify-between text-red-400 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider">Agotados (Stock 0)</span>
                        <FiAlertTriangle size={18} />
                    </div>
                    <p className="text-3xl font-black text-red-400">{zeroStockProducts.length}</p>
                    <p className="text-[11px] text-red-300/70 mt-1">Requieren reposición urgente</p>
                </div>

                {/* Stock Bajo (1-5) */}
                <div 
                    onClick={() => setStatusFilter('low_stock')}
                    className={`bg-zinc-900 border rounded-2xl p-5 cursor-pointer transition-all ${
                        lowStockProducts.length > 0 ? 'border-amber-800/80 bg-amber-950/20' : 'border-zinc-800'
                    } ${statusFilter === 'low_stock' ? 'ring-2 ring-amber-500' : 'hover:border-amber-700'}`}
                >
                    <div className="flex items-center justify-between text-amber-400 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider">Stock Bajo (1 a 5)</span>
                        <FiPackage size={18} />
                    </div>
                    <p className="text-3xl font-black text-amber-400">{lowStockProducts.length}</p>
                    <p className="text-[11px] text-amber-300/70 mt-1">Próximos a agotarse</p>
                </div>

                {/* Bloqueados / Pausados */}
                <div 
                    onClick={() => setStatusFilter('blocked')}
                    className={`bg-zinc-900 border rounded-2xl p-5 cursor-pointer transition-all border-zinc-800 ${
                        statusFilter === 'blocked' ? 'ring-2 ring-zinc-500 border-zinc-500' : 'hover:border-zinc-700'
                    }`}
                >
                    <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider">Bloqueados</span>
                        <FiLock size={18} />
                    </div>
                    <p className="text-3xl font-black text-zinc-300">{blockedProducts.length}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Ocultos de la tienda pública</p>
                </div>
            </div>

            {/* BARRA DE HERRAMIENTAS, FILTROS Y BÚSQUEDA */}
            <div className="mt-8 bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                {/* Buscador */}
                <div className="relative flex-1">
                    <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                    <input 
                        type="text"
                        placeholder="Buscar por nombre, descripción o ID de prenda..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-white transition-colors"
                    />
                    {searchQuery && (
                        <button 
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                        >
                            <FiX size={16} />
                        </button>
                    )}
                </div>

                {/* Filtro por Categoría */}
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider hidden sm:inline">Categoría:</span>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-zinc-950 border border-zinc-800 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-white cursor-pointer font-medium"
                    >
                        <option value="all">Todas las Categorías</option>
                        {categories.map(c => (
                            <option key={c.id} value={c.id}>{c.nombre}</option>
                        ))}
                    </select>
                </div>

                {/* Pestañas de Estado Rápido */}
                <div className="flex flex-wrap gap-1.5 border border-zinc-800 p-1 rounded-xl bg-zinc-950">
                    <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                            statusFilter === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
                        }`}
                    >
                        Todos ({totalProducts})
                    </button>
                    <button
                        onClick={() => setStatusFilter('zero_stock')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors flex items-center gap-1.5 ${
                            statusFilter === 'zero_stock' ? 'bg-red-600 text-white' : 'text-red-400 hover:bg-zinc-900'
                        }`}
                    >
                        Stock 0 ({zeroStockProducts.length})
                    </button>
                    <button
                        onClick={() => setStatusFilter('low_stock')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                            statusFilter === 'low_stock' ? 'bg-amber-600 text-white' : 'text-amber-400 hover:bg-zinc-900'
                        }`}
                    >
                        Bajo ({lowStockProducts.length})
                    </button>
                    <button
                        onClick={() => setStatusFilter('blocked')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                            statusFilter === 'blocked' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:bg-zinc-900'
                        }`}
                    >
                        Bloqueados ({blockedProducts.length})
                    </button>
                </div>
            </div>

            {/* TABLA PRINCIPAL DE GESTIÓN */}
            <div className="mt-6 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-2 border-zinc-700 border-t-white"></div>
                        <p className="text-zinc-400 text-sm tracking-widest uppercase">Cargando inventario de Urban Style...</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-20 px-4">
                        <FiPackage size={48} className="mx-auto text-zinc-600 mb-4" />
                        <h3 className="text-lg font-bold text-white mb-1">No se encontraron productos</h3>
                        <p className="text-zinc-400 text-sm max-w-sm mx-auto mb-6">
                            No hay prendas que coincidan con los filtros o el término de búsqueda actual.
                        </p>
                        <button
                            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); setStatusFilter('all'); }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
                        >
                            Restablecer Filtros
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-zinc-950 text-zinc-400 uppercase text-[11px] tracking-wider border-b border-zinc-800">
                                <tr>
                                    <th className="py-4 px-6 font-bold">Prenda / Artículo</th>
                                    <th className="py-4 px-4 font-bold">Categoría</th>
                                    <th className="py-4 px-4 font-bold">Precio</th>
                                    <th className="py-4 px-6 font-bold">Stock e Inventario</th>
                                    <th className="py-4 px-4 font-bold text-center">Estado Tienda</th>
                                    <th className="py-4 px-6 font-bold text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/60">
                                {filteredProducts.map((product) => {
                                    const stock = product.stock || 0;
                                    const isZeroStock = stock === 0;
                                    const isLowStock = stock > 0 && stock <= 5;
                                    const isBlocked = product.activo === 0;

                                    return (
                                        <tr 
                                            key={product.id} 
                                            className={`hover:bg-zinc-800/40 transition-colors ${
                                                isZeroStock ? 'bg-red-950/10' : isBlocked ? 'bg-zinc-950/40 opacity-75' : ''
                                            }`}
                                        >
                                            {/* Prenda / Foto / Nombre */}
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-16 rounded-xl bg-zinc-800 overflow-hidden border border-zinc-700/80 shrink-0 relative">
                                                        <img 
                                                            src={product.imagen_url} 
                                                            alt={product.nombre}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                                e.target.src = SAMPLE_IMAGES[0].url;
                                                            }}
                                                        />
                                                        {isZeroStock && (
                                                            <div className="absolute inset-0 bg-red-950/80 flex items-center justify-center">
                                                                <span className="text-[9px] font-black text-red-300 uppercase tracking-tighter">AGOTADO</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 max-w-xs">
                                                        <p className="font-bold text-white text-base truncate">{product.nombre}</p>
                                                        <p className="text-zinc-500 text-xs truncate max-w-xs">{product.descripcion}</p>
                                                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">ID #{product.id}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Categoría */}
                                            <td className="py-4 px-4 whitespace-nowrap">
                                                <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-zinc-800 border border-zinc-700 text-zinc-300">
                                                    {product.categoria_nombre || (product.categoria_id === 1 ? 'Hombre' : 'Mujer')}
                                                </span>
                                            </td>

                                            {/* Precio */}
                                            <td className="py-4 px-4 whitespace-nowrap">
                                                <span className="text-base font-black text-white">
                                                    ${Number(product.precio).toFixed(2)}
                                                </span>
                                            </td>

                                            {/* Stock y Alerta de Stock Cero */}
                                            <td className="py-4 px-6 whitespace-nowrap">
                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-2">
                                                        {isZeroStock ? (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-black bg-red-950 text-red-400 border border-red-700/80 animate-pulse">
                                                                <FiAlertTriangle size={13} /> AGOTADO (0 en stock)
                                                            </span>
                                                        ) : isLowStock ? (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-amber-950 text-amber-400 border border-amber-700/80">
                                                                <FiAlertTriangle size={13} /> BAJO ({stock} restantes)
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-emerald-950 text-emerald-400 border border-emerald-700/80">
                                                                <FiCheck size={13} /> {stock} disponibles
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Botones de Ajuste Rápido de Stock */}
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => handleQuickStockUpdate(product.id, stock, -1)}
                                                            disabled={stock <= 0}
                                                            className="w-6 h-6 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-bold flex items-center justify-center text-zinc-300 transition-colors"
                                                            title="Restar 1 unidad"
                                                        >
                                                            -1
                                                        </button>
                                                        <button
                                                            onClick={() => handleQuickStockUpdate(product.id, stock, 1)}
                                                            className="w-6 h-6 rounded bg-zinc-800 hover:bg-zinc-700 text-xs font-bold flex items-center justify-center text-zinc-300 transition-colors"
                                                            title="Sumar 1 unidad"
                                                        >
                                                            +1
                                                        </button>
                                                        <button
                                                            onClick={() => handleQuickStockUpdate(product.id, stock, 10)}
                                                            className="px-1.5 h-6 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] font-bold flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                                                            title="Reabastecer con 10 unidades"
                                                        >
                                                            +10
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Estado Tienda (Activo / Bloqueado) */}
                                            <td className="py-4 px-4 text-center whitespace-nowrap">
                                                <button
                                                    onClick={() => handleToggleStatus(product.id, product.activo)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                                        product.activo === 1
                                                            ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-700/60 hover:bg-emerald-900'
                                                            : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700'
                                                    }`}
                                                    title={product.activo === 1 ? 'Clic para Bloquear en tienda' : 'Clic para Activar en tienda'}
                                                >
                                                    {product.activo === 1 ? <FiUnlock size={12} /> : <FiLock size={12} />}
                                                    {product.activo === 1 ? 'ACTIVO' : 'BLOQUEADO'}
                                                </button>
                                            </td>

                                            {/* Acciones */}
                                            <td className="py-4 px-6 text-right whitespace-nowrap">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleOpenEditModal(product)}
                                                        className="p-2.5 rounded-xl bg-zinc-800 hover:bg-white hover:text-black text-zinc-300 transition-all border border-zinc-700/80"
                                                        title="Editar datos de la prenda"
                                                    >
                                                        <FiEdit2 size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleOpenDeleteModal(product)}
                                                        className="p-2.5 rounded-xl bg-zinc-800 hover:bg-red-600 hover:text-white text-zinc-400 hover:border-red-600 transition-all border border-zinc-700/80"
                                                        title="Eliminar prenda"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL DE CREACIÓN / EDICIÓN */}
            {isProductModalOpen && (
                <div 
                    className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
                    onClick={() => setIsProductModalOpen(false)}
                >
                    <div 
                        className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl relative my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header Modal */}
                        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                            <div>
                                <h2 className="text-xl font-black text-white uppercase tracking-tight">
                                    {editingProduct ? 'Editar Prenda' : 'Nueva Prenda en Catálogo'}
                                </h2>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    {editingProduct 
                                        ? `Modificando detalles para el artículo ID #${editingProduct.id}` 
                                        : 'Ingresa las especificaciones de la nueva prenda para Urban Style'}
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsProductModalOpen(false)}
                                className="text-zinc-500 hover:text-white transition-colors p-2 rounded-xl hover:bg-zinc-800"
                            >
                                <FiX size={22} />
                            </button>
                        </div>

                        {/* Formulario */}
                        <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-5">
                            
                            {/* Alerta dinámica si el stock es 0 */}
                            {Number(formData.stock) === 0 && (
                                <div className="bg-red-950/60 border border-red-800 text-red-300 rounded-xl p-3.5 flex items-center gap-3 text-xs">
                                    <FiAlertTriangle size={18} className="shrink-0 text-red-400" />
                                    <span>
                                        <strong>Alerta de Stock 0:</strong> Esta prenda se guardará con estado <strong>Agotado</strong> y no podrá ser agregada al carrito por los compradores.
                                    </span>
                                </div>
                            )}

                            {/* Nombre del Producto */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                    Nombre de la Prenda *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ej: Chaqueta Bomber Streetwear Oversize"
                                    value={formData.nombre}
                                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                                    className={`w-full bg-zinc-950 border ${formErrors.nombre ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white transition-colors`}
                                />
                                {formErrors.nombre && <p className="text-red-400 text-xs mt-1">{formErrors.nombre}</p>}
                            </div>

                            {/* Fila: Categoría, Precio y Stock */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {/* Categoría */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                        Categoría *
                                    </label>
                                    <select
                                        value={formData.categoria_id}
                                        onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white cursor-pointer"
                                    >
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.nombre}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Precio */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                        Precio ($ USD) *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="Ej: 49.99"
                                        value={formData.precio}
                                        onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                                        className={`w-full bg-zinc-950 border ${formErrors.precio ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white transition-colors`}
                                    />
                                    {formErrors.precio && <p className="text-red-400 text-xs mt-1">{formErrors.precio}</p>}
                                </div>

                                {/* Stock */}
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                        Stock Disponible *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="0"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className={`w-full bg-zinc-950 border ${formErrors.stock ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white transition-colors`}
                                    />
                                    {formErrors.stock && <p className="text-red-400 text-xs mt-1">{formErrors.stock}</p>}
                                </div>
                            </div>

                            {/* Imagen URL y Vista Previa */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                    URL de la Imagen *
                                </label>
                                <div className="flex gap-4 items-start">
                                    <div className="flex-1 space-y-2">
                                        <input
                                            type="url"
                                            placeholder="https://images.unsplash.com/..."
                                            value={formData.imagen_url}
                                            onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                                            className={`w-full bg-zinc-950 border ${formErrors.imagen_url ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white transition-colors`}
                                        />
                                        {formErrors.imagen_url && <p className="text-red-400 text-xs">{formErrors.imagen_url}</p>}
                                        
                                        {/* Selector rápido de fotos urbanas */}
                                        <div className="pt-1">
                                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                                <FiImage size={12} /> Galería de muestra rápida:
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {SAMPLE_IMAGES.map((img, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, imagen_url: img.url })}
                                                        className="px-2 py-1 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 rounded-md text-[10px] text-zinc-400 hover:text-white transition-colors"
                                                    >
                                                        {img.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Preview */}
                                    <div className="w-20 h-24 rounded-xl bg-zinc-950 border border-zinc-800 overflow-hidden shrink-0 flex items-center justify-center relative">
                                        {formData.imagen_url ? (
                                            <img 
                                                src={formData.imagen_url} 
                                                alt="Preview" 
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src = SAMPLE_IMAGES[0].url;
                                                }}
                                            />
                                        ) : (
                                            <FiImage size={24} className="text-zinc-600" />
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Descripción */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                                    Descripción de la Prenda *
                                </label>
                                <textarea
                                    rows="3"
                                    placeholder="Describe la composición (algodón, corte, estilo oversize) y detalles de la prenda..."
                                    value={formData.descripcion}
                                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                                    className={`w-full bg-zinc-950 border ${formErrors.descripcion ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white transition-colors resize-none`}
                                ></textarea>
                                {formErrors.descripcion && <p className="text-red-400 text-xs mt-1">{formErrors.descripcion}</p>}
                            </div>

                            {/* Switch de Estado de Publicación */}
                            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-bold text-white">Estado de Publicación en Tienda</p>
                                    <p className="text-xs text-zinc-500">
                                        {formData.activo === 1 
                                            ? 'Visible para todos los clientes en el catálogo.' 
                                            : 'Bloqueado y oculto de la tienda pública (Pausado).'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, activo: formData.activo === 1 ? 0 : 1 })}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                                        formData.activo === 1
                                            ? 'bg-emerald-600 text-white'
                                            : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                                    }`}
                                >
                                    {formData.activo === 1 ? <FiUnlock size={14} /> : <FiLock size={14} />}
                                    {formData.activo === 1 ? 'Activo' : 'Bloqueado'}
                                </button>
                            </div>

                            {/* Botones de acción modal */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
                                <button
                                    type="button"
                                    onClick={() => setIsProductModalOpen(false)}
                                    className="px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-sm transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-7 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-extrabold text-sm uppercase tracking-wider transition-colors shadow-lg disabled:opacity-50 flex items-center gap-2"
                                >
                                    {isSaving ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                                            <span>Guardando...</span>
                                        </>
                                    ) : (
                                        <span>{editingProduct ? 'Actualizar Prenda' : 'Guardar Prenda'}</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
            {isDeleteModalOpen && productToDelete && (
                <div 
                    className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
                    onClick={() => setIsDeleteModalOpen(false)}
                >
                    <div 
                        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-14 h-14 rounded-2xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-400 mx-auto mb-4">
                            <FiTrash2 size={26} />
                        </div>

                        <h3 className="text-xl font-black text-white text-center uppercase tracking-tight mb-2">
                            ¿Eliminar esta prenda?
                        </h3>
                        <p className="text-zinc-400 text-sm text-center leading-relaxed mb-6">
                            Estás a punto de eliminar permanentemente <strong className="text-white">"{productToDelete.nombre}"</strong>. Esta acción no se puede deshacer y retirará el producto del catálogo y de los carritos.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="flex-1 py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-semibold text-sm transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleDeleteProduct}
                                className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-sm transition-colors shadow-lg"
                            >
                                Sí, Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AdminDashboard;
