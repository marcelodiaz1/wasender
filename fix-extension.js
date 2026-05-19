const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'out');

// Función recursiva para renombrar archivos y carpetas que empiezan con "_"
function renameUnderscoresRecursive(currentPath) {
  if (!fs.existsSync(currentPath)) return;

  const items = fs.readdirSync(currentPath);

  items.forEach(item => {
    let itemPath = path.join(currentPath, item);
    let targetName = item;

    // Si el archivo o carpeta empieza con "_", cambiamos el guion por una "x"
    if (item.startsWith('_')) {
      targetName = 'x' + item.slice(1);
      const newPath = path.join(currentPath, targetName);
      fs.renameSync(itemPath, newPath);
      console.log(`✅ Renombrado: ${item} -> ${targetName}`);
      itemPath = newPath; // Actualizamos la ruta para seguir procesando si es carpeta
    }

    // Si es una carpeta, entramos recursivamente para revisar su interior
    if (fs.statSync(itemPath).isDirectory()) {
      renameUnderscoresRecursive(itemPath);
    }
  });
}

// Función para buscar y reemplazar texto en archivos HTML, JS y CSS
function fixContentReferences(currentPath) {
  if (!fs.existsSync(currentPath)) return;

  const items = fs.readdirSync(currentPath);

  items.forEach(item => {
    const itemPath = path.join(currentPath, item);

    if (fs.statSync(itemPath).isDirectory()) {
      fixContentReferences(itemPath);
    } else {
      // Solo editamos archivos de texto donde Next.js guarda rutas de importación
      const ext = path.extname(item);
      if (['.html', '.js', '.css', '.json'].includes(ext)) {
        let content = fs.readFileSync(itemPath, 'utf8');
        
        // Expresión regular para encontrar cualquier mención de carpetas/archivos con "_next" o similares
        // Reemplaza el guion bajo por una "x" en las rutas internas del código
        const originalLength = content.length;
        content = content.replace(/_next/g, 'xnext');
        content = content.replace(/_static/g, 'xstatic');
        content = content.replace(/_chunks/g, 'xchunks');
        content = content.replace(/_worker/g, 'xworker');
        
        // Captura patrones comunes de archivos autogenerados por Turbopack/Webpack como "/_" o "\_"
        content = content.replace(/\/_/g, '/x');
        content = content.replace(/["']_/g, match => match[0] + 'x');

        if (content.length !== originalLength || content !== fs.readFileSync(itemPath, 'utf8')) {
          fs.writeFileSync(itemPath, content, 'utf8');
          console.log(`📝 Referencias internas corregidas en: ${item}`);
        }
      }
    }
  });
}

function main() {
  console.log("🚀 Iniciando desinfección profunda de guiones bajos para Chrome Extension...");
  
  if (!fs.existsSync(outDir)) {
    console.error("❌ Error: La carpeta 'out' no existe. Ejecuta 'npm run build' primero.");
    process.exit(1);
  }

  // 1. Renombrar físicamente todos los archivos y carpetas problemáticos
  renameUnderscoresRecursive(outDir);

  // 2. Corregir los códigos fuente para que apunten a los nuevos nombres sin "_"
  fixContentReferences(outDir);

  console.log("\n🎉 ¡Desinfección completada con éxito! Ya puedes cargar la carpeta 'out' en Chrome.");
}

main();