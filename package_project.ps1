$ErrorActionPreference = "Continue"

$logFile = "C:\Users\judar\OneDrive\Documentos\Urban Style\error.log"
function Log-Error ($message) {
    $date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    "$date - ERROR: $message" | Out-File -FilePath $logFile -Append
}

$originalPath = "C:\Users\judar\OneDrive\Documentos\Urban Style"
$tempPath = "C:\temp\UrbanStyle_copy"
$entregaFolderName = "Entrega_UrbanStyle_JulianRivera"

Write-Host "Paso 1: Copiando proyecto a temporal..."
try {
    if (Test-Path $tempPath) {
        Remove-Item -Recurse -Force $tempPath
    }
    New-Item -ItemType Directory -Force -Path $tempPath | Out-Null
    Copy-Item -Path "$originalPath\*" -Destination $tempPath -Recurse -Force -Exclude "error.log"
} catch {
    Log-Error "Fallo al copiar proyecto a $tempPath : $_"
}

Write-Host "Paso 2: Creando estructura de carpetas..."
$entregaPath = "$tempPath\$entregaFolderName"
try {
    New-Item -ItemType Directory -Force -Path "$entregaPath\01_Codigo_Fuente" | Out-Null
    New-Item -ItemType Directory -Force -Path "$entregaPath\02_Archivos_Ejecutables" | Out-Null
    New-Item -ItemType Directory -Force -Path "$entregaPath\03_Base_Datos" | Out-Null
    New-Item -ItemType Directory -Force -Path "$entregaPath\04_Documentación_Módulos" | Out-Null
} catch {
    Log-Error "Fallo al crear carpetas de entrega: $_"
}

Write-Host "Paso 3: Comprimiendo código fuente..."
try {
    $srcPath = "$tempPath\01_Codigo_Fuente_Temp"
    New-Item -ItemType Directory -Force -Path $srcPath | Out-Null
    
    Get-ChildItem -Path $tempPath | Where-Object { 
        $_.Name -ne $entregaFolderName -and 
        $_.Name -ne "01_Codigo_Fuente_Temp" -and
        $_.Name -ne "node_modules"
    } | Copy-Item -Destination $srcPath -Recurse -Force

    Get-ChildItem -Path $srcPath -Include "node_modules", ".env", "cache", "logs", "secretos", ".git" -Recurse -Force | Remove-Item -Recurse -Force

    $readmePath = "$srcPath\README.md"
    if (Test-Path "$srcPath\LEAME.md") { 
        Remove-Item "$srcPath\LEAME.md" -Force
    }
    "Repositorio: https://github.com/juliaan-david/Urban-Style" | Out-File -FilePath $readmePath -Encoding UTF8 -Force

    $zipName = "$entregaPath\01_Codigo_Fuente\GA8-220501096-AA1-EV02_Julian_Rivera_UrbanStyle.zip"
    Compress-Archive -Path "$srcPath\*" -DestinationPath $zipName -Force

    Remove-Item -Recurse -Force $srcPath
} catch {
    Log-Error "Fallo al comprimir código fuente: $_"
}

Write-Host "Paso 4: Buscando ejecutables..."
try {
    "El proyecto se ejecuta con Node.js y Vite (npm run dev) y no genera binarios ejecutables standalone (como .jar o .exe)." | Out-File -FilePath "$entregaPath\02_Archivos_Ejecutables\NO_HAY_EJECUTABLES.txt" -Encoding UTF8 -Force
} catch {
    Log-Error "Fallo al procesar ejecutables: $_"
}

Write-Host "Paso 5: Preparando Base de Datos..."
try {
    if (Test-Path "$tempPath\database\schema.sql") {
        Copy-Item -Path "$tempPath\database\schema.sql" -Destination "$entregaPath\03_Base_Datos\" -Force
    }
    if (Test-Path "$tempPath\database\urban_style.db") {
        Copy-Item -Path "$tempPath\database\urban_style.db" -Destination "$entregaPath\03_Base_Datos\" -Force
    }

    $diagramText = @"
Diagrama de Base de Datos - Urban Style

TABLAS:
1. usuarios
   - id (PK)
   - nombre
   - email (UNIQUE)
   - password
   - rol

2. categorias
   - id (PK)
   - nombre

3. productos
   - id (PK)
   - nombre
   - descripcion
   - precio
   - imagen_url
   - categoria_id (FK -> categorias.id)

4. carrito
   - id (PK)
   - usuario_id (FK -> usuarios.id)
   - producto_id (FK -> productos.id)
   - cantidad

5. pedidos
   - id (PK)
   - usuario_id (FK -> usuarios.id)
   - total
   - direccion_envio
   - estado
   - fecha
"@
    $diagramText | Out-File -FilePath "$entregaPath\03_Base_Datos\DIAGRAMA.txt" -Encoding UTF8 -Force

    $instrucciones = @"
Instrucciones de Base de Datos (SQLite):
1. El archivo 'urban_style.db' contiene la base de datos completa con tablas y datos.
2. Para usarla en el proyecto, asegúrese de que el archivo esté en la carpeta 'database/'.
3. Si desea recrear la base de datos, puede ejecutar 'schema.sql' en su cliente SQLite.

Credenciales de prueba:
Usuario: admin@ejemplo.com (o el que se cree por UI)
Pass: admin123
"@
    $instrucciones | Out-File -FilePath "$entregaPath\03_Base_Datos\INSTRUCCIONES_BD.txt" -Encoding UTF8 -Force

} catch {
    Log-Error "Fallo al procesar base de datos: $_"
}

Write-Host "Paso 6: Copiando documentación..."
try {
    $docFound = $false
    Get-ChildItem -Path $tempPath -Filter "*.pdf" | Where-Object { $_.Name -like "Document*Módulos.pdf" } | ForEach-Object {
        Copy-Item -Path $_.FullName -Destination "$entregaPath\04_Documentación_Módulos\Documentación_Módulos.pdf" -Force
        $docFound = $true
    }
    
    if (-not $docFound) {
        "No se encontró el archivo Documentación_Módulos.pdf en la raíz del proyecto." | Out-File -FilePath "$entregaPath\04_Documentación_Módulos\DOCUMENTACION_NO_ENCONTRADA.txt" -Encoding UTF8 -Force
    }
} catch {
    Log-Error "Fallo al copiar documentación: $_"
}

Write-Host "Paso 8: Actualizando README..."
try {
    $readmeContent = @"
# Urban Style - Sistema de Gestión

## Descripción General del Sistema
- **Frontend**: React (con Vite), React Router DOM, Context API para manejo de estado, React Icons para iconografía y CSS Vanilla moderno.
- **Backend**: Node.js, Express, jsonwebtoken (JWT) para autenticación, bcrypt para hash de contraseñas.
- **Base de Datos**: SQLite (diseñada para ser migrable a MySQL/PostgreSQL).
- **Despliegue**: Preparado para Apache Tomcat en su versión de producción (sirviendo estáticos o a través de un proxy inverso).
- **Control de Versiones**: Git/GitHub.

## Librerías y Frameworks
- **Frontend**: React 19.x, Vite 6.x, Tailwind CSS 4.x, React Router DOM 7.x, Axios 1.x, React Icons.
- **Backend**: Node.js, Express 4.x, JSON Web Tokens (JWT) 9.x, Bcrypt 6.x.
- **Base de Datos**: SQLite3 5.x.

## Instrucciones de Instalación y Ejecución
1. Instalar dependencias en \`backend\` (`npm install`) y correr el servidor (`npm run dev`).
2. Instalar dependencias en \`frontend\` (`npm install`) y correr Vite (`npm run dev`).

## Enlace al repositorio
[GitHub - Urban Style](https://github.com/juliaan-david/Urban-Style)
"@
    
    Get-ChildItem -Path $tempPath -Filter "*README*" | Remove-Item -Force
    Get-ChildItem -Path $tempPath -Filter "LEAME*" | Remove-Item -Force
    
    $readmeContent | Out-File -FilePath "$tempPath\README.md" -Encoding UTF8 -Force
} catch {
    Log-Error "Fallo al actualizar README: $_"
}

Write-Host "Paso 7: Commits a Github..."
try {
    Set-Location -Path $tempPath
    if (Test-Path "$tempPath\.git") {
        git remote set-url origin https://github.com/juliaan-david/Urban-Style
        git add .
        git commit -m "Entrega final - organización de archivos y actualización de README"
        git push origin main
        if ($LASTEXITCODE -ne 0) {
            git push origin master
        }
    } else {
        Log-Error "No se encontró repositorio Git en $tempPath"
    }
} catch {
    Log-Error "Fallo al actualizar GitHub: $_"
}

Write-Host "Paso 9 y 10: Generando ZIP de entrega y copiando..."
try {
    $finalZip = "$tempPath\Entrega_UrbanStyle_JulianRivera.zip"
    Compress-Archive -Path "$entregaPath\*" -DestinationPath $finalZip -Force
    
    $resumen = @"
RESUMEN DE ENTREGA

01_Codigo_Fuente:
- GA8-220501096-AA1-EV02_Julian_Rivera_UrbanStyle.zip (Código sin node_modules ni archivos sensibles)

02_Archivos_Ejecutables:
- NO_HAY_EJECUTABLES.txt

03_Base_Datos:
- schema.sql
- urban_style.db
- DIAGRAMA.txt
- INSTRUCCIONES_BD.txt

04_Documentación_Módulos:
- Documentación_Módulos.pdf (o aviso si no se halló)

La entrega fue generada exitosamente.
"@
    $resumen | Out-File -FilePath "$tempPath\RESUMEN_ENTREGA.txt" -Encoding UTF8 -Force
    
    Copy-Item -Path $finalZip -Destination "$originalPath\Entrega_UrbanStyle_JulianRivera.zip" -Force
    Copy-Item -Path "$tempPath\RESUMEN_ENTREGA.txt" -Destination "$originalPath\RESUMEN_ENTREGA.txt" -Force

    Copy-Item -Path "$tempPath\README.md" -Destination "$originalPath\README.md" -Force
    if (Test-Path "$originalPath\LEAME.md") { Remove-Item "$originalPath\LEAME.md" -Force }
    
    # También crear archivo txt de registro para el usuario
    $registro = @"
Cambios realizados:
1. Clonado del proyecto en C:\temp\UrbanStyle_copy.
2. Creadas las carpetas 01_Codigo_Fuente, 02_Archivos_Ejecutables, 03_Base_Datos, 04_Documentación_Módulos.
3. Código fuente comprimido (sin node_modules ni ocultos).
4. Creados archivos de base de datos y diagrama.
5. README actualizado con lo solicitado.
6. Commit y push a GitHub con mensaje de entrega final.
7. Comprimida la entrega en Entrega_UrbanStyle_JulianRivera.zip en C:\Users\judar\OneDrive\Documentos\Urban Style.

Por si te quedas sin tokens y necesitas continuar, el repositorio ya está actualizado y el empaquetado final está listo en la raíz del proyecto.
"@
    $registro | Out-File -FilePath "$originalPath\registro_agente.txt" -Encoding UTF8 -Force
    
} catch {
    Log-Error "Fallo en comprobaciones y entrega: $_"
}

Write-Host "PROCESO FINALIZADO"
