/** @type {import('next').NextConfig} */
const nextConfig = {
	// Evita errores de caché de Webpack en Windows usando caché en memoria durante desarrollo
	webpack: (config, { dev }) => {
		if (dev) {
			config.cache = { type: 'memory' };
		}
		return config;
	},
};

export default nextConfig;
