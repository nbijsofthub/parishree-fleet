/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: false },
      { source: "/services.html", destination: "/services", permanent: false },
      { source: "/about.html", destination: "/about", permanent: false },
      { source: "/contact.html", destination: "/contact", permanent: false },
      { source: "/quotation.html", destination: "/quotation", permanent: false },
      { source: "/signin.html", destination: "/signin", permanent: false },
      { source: "/data/company-config.json", destination: "/api/company", permanent: false },
      { source: "/data/airport-transfer.json", destination: "/api/fleet?type=airport", permanent: false },
      { source: "/data/self-drive.json", destination: "/api/fleet?type=self-drive", permanent: false },
      { source: "/data/vision-plus-drive.json", destination: "/api/fleet?type=vision-plus", permanent: false }
    ];
  }
};

export default nextConfig;
