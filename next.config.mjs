/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      // wrapped.emmallensa.com/<token> sirve el wrapped personal (/w/<token>).
      beforeFiles: [
        { source: "/", has: [{ type: "host", value: "wrapped.emmallensa.com" }], destination: "/w/inicio" },
        { source: "/:t((?!w/|api/|_next/|entrar).+)", has: [{ type: "host", value: "wrapped.emmallensa.com" }], destination: "/w/:t" },
      ],
    };
  },
};
export default nextConfig;
