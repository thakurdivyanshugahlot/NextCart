import type { NextConfig } from "next";
//so in next js we can use the next.config.ts file to configure various aspects of our Next.js
//  application, such as image optimization, API routes, and more. In this example, 
// we are configuring the image optimization settings to allow images from a specific 
// remote source (cdn.pixabay.com) to be optimized by Next.js. 
// This is done by specifying the remotePatterns property under the images configuration.
const nextConfig: NextConfig = {
   images: {
     remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.pixabay.com',
        pathname: '/**',
      },
    ],
  }
};

export default nextConfig;
