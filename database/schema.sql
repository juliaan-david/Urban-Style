CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    rol TEXT DEFAULT 'usuario'
);

CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    precio REAL NOT NULL,
    imagen_url TEXT NOT NULL,
    categoria_id INTEGER,
    stock INTEGER DEFAULT 15,
    activo INTEGER DEFAULT 1,
    FOREIGN KEY(categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS carrito (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER,
    producto_id INTEGER,
    cantidad INTEGER DEFAULT 1,
    FOREIGN KEY(usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY(producto_id) REFERENCES productos(id)
);

CREATE TABLE IF NOT EXISTS pedidos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER,
    total REAL NOT NULL,
    direccion_envio TEXT NOT NULL,
    estado TEXT DEFAULT 'completado',
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(usuario_id) REFERENCES usuarios(id)
);

INSERT OR IGNORE INTO categorias (id, nombre) VALUES (1, 'Hombre'), (2, 'Mujer');

INSERT OR IGNORE INTO productos (id, nombre, descripcion, precio, imagen_url, categoria_id) VALUES
(1, 'Camiseta Básica Negra', 'Camiseta de algodón 100% en color negro', 15.99, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80', 1),
(2, 'Pantalón Chino Beige', 'Pantalón chino de corte ajustado en color beige', 35.50, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80', 1),
(3, 'Chaqueta de Cuero', 'Chaqueta de cuero sintético estilo biker', 89.99, 'https://images.unsplash.com/photo-1551028719-0c1db9662902?auto=format&fit=crop&q=80', 1),
(4, 'Sudadera con Capucha Gris', 'Sudadera cómoda con capucha y bolsillo canguro', 29.99, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80', 1),
(5, 'Vestido Floral de Verano', 'Ligero vestido con estampado floral para verano', 45.00, 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&q=80', 2),
(6, 'Blusa Blanca Elegante', 'Blusa de seda blanca ideal para la oficina', 39.99, 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&q=80', 2),
(7, 'Jeans de Tiro Alto', 'Vaqueros azules clásicos de tiro alto', 49.99, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80', 2),
(8, 'Falda Plisada Midi', 'Falda plisada color mostaza de corte midi', 34.50, 'https://images.unsplash.com/photo-1582142306909-195724d33ffc?auto=format&fit=crop&q=80', 2);
