/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  // Old multi-page routes now live on the home page.
  async redirects() {
    return [
      { source: "/about", destination: "/#background", permanent: false },
      { source: "/projects", destination: "/#projects", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false }
    ];
  }
};
