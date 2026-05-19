/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // <- Esto es lo único que activa la generación de la carpeta 'out'
  images: {
    unoptimized: true,
  },
};

export default nextConfig;