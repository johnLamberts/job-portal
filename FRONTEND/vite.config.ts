import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
 
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  // just release out this comment, if 
  //  want to optimize build with manual chunk splitting
  //  and dependency pre-bundling
  // add necessary pages/dependencies

  // build: {
  //   rollupOptions: {
  //     output: {
  //       manualChunks: {
  //         'react-vendor': ['react', 'react-dom', 'react-router-dom'],
  //         'ui-vendor': ['@radix-ui/react-dropdown-menu', '@radix-ui/react-dialog'],
  //         'query-vendor': ['@tanstack/react-query'],
  //         'blog': ['./src/applicants/pages/Blog'],
  //         'jobs': ['./src/applicants/pages/Jobs'],
  //         'profile': ['./src/applicants/pages/Profile'],
  //         'companies': ['./src/applicants/pages/Company'],
  //       }
  //     }
  //   },
    
  //  chunkSizeWarningLimit: 1000,

  // }, 

  /**
   * Error occur on 
   * 206 Partial Content means the browser is using http range Requests 
   * to download the file in chunks rather than all at once. This is a performance optimization.
   * 
   * This might be ui-vendor-B3DTDtNx.js file is likely quite large (probably several MB)
   * 
   * @reference - https://rollupjs.org/ and https://vite.dev/config/build-options
   */



  //   build: {
  //   // Target modern browsers for smaller bundles
  //   target: 'es2015',
    
  //   // Increase chunk size warning limit
  //   chunkSizeWarningLimit: 1000,
    
  //   // Minify with esbuild (faster) or terser (smaller)
  //   minify: 'esbuild',
    
  //   // Disable source maps in production for smaller files
  //   sourcemap: false,
    
  //   rollupOptions: {
  //     output: {
  //       // Manual chunking strategy
  //       manualChunks: (id) => {
  //         // React core libraries - these rarely change
  //         if (id.includes('node_modules/react/') || 
  //             id.includes('node_modules/react-dom/')) {
  //           return 'react-core';
  //         }
          
  //         // React Router - separate as it's sizeable
  //         if (id.includes('node_modules/react-router')) {
  //           return 'react-router';
  //         }
          
  //         // All Radix UI components together
  //         if (id.includes('node_modules/@radix-ui/')) {
  //           return 'radix-ui';
  //         }
          
  //         // React Query
  //         if (id.includes('node_modules/@tanstack/react-query')) {
  //           return 'react-query';
  //         }
          
  //         // Redux and related
  //         if (id.includes('node_modules/redux') || 
  //             id.includes('node_modules/@reduxjs/') ||
  //             id.includes('node_modules/react-redux')) {
  //           return 'redux';
  //         }
          
  //         // Chart/visualization libraries (if you have them)
  //         if (id.includes('node_modules/recharts') ||
  //             id.includes('node_modules/d3') ||
  //             id.includes('node_modules/chart.js')) {
  //           return 'charts';
  //         }
          
  //         // Date libraries
  //         if (id.includes('node_modules/date-fns') ||
  //             id.includes('node_modules/dayjs') ||
  //             id.includes('node_modules/moment')) {
  //           return 'date-utils';
  //         }
          
  //         // Form libraries
  //         if (id.includes('node_modules/react-hook-form') ||
  //             id.includes('node_modules/zod') ||
  //             id.includes('node_modules/yup')) {
  //           return 'form-utils';
  //         }
          
  //         // Utility libraries
  //         if (id.includes('node_modules/lodash') ||
  //             id.includes('node_modules/clsx') ||
  //             id.includes('node_modules/class-variance-authority')) {
  //           return 'utils';
  //         }
          
  //         // Icons
  //         if (id.includes('node_modules/lucide-react') ||
  //             id.includes('node_modules/@heroicons') ||
  //             id.includes('node_modules/react-icons')) {
  //           return 'icons';
  //         }
          
  //         // All other node_modules
  //         if (id.includes('node_modules/')) {
  //           return 'vendor';
  //         }
  //       },
        
  //       // Naming pattern for chunks
  //       chunkFileNames: (chunkInfo) => {
  //         const facadeModuleId = chunkInfo.facadeModuleId 
  //           ? chunkInfo.facadeModuleId.split('/').slice(-1)[0] 
  //           : 'chunk';
  //         return `assets/${facadeModuleId}-[hash].js`;
  //       },
        
  //       // Naming for entry files
  //       entryFileNames: 'assets/[name]-[hash].js',
        
  //       // Naming for asset files (CSS, images, etc)
  //       assetFileNames: 'assets/[name]-[hash].[ext]',
  //     },
  //   },
    
  //   // Optimize dependencies
  //   commonjsOptions: {
  //     transformMixedEsModules: true,
  //   },
  // },
   
  /**
   * HOWEVER, we can just proceed on the common strategy, we can just remove the code above on the 
   * build options here
   */

   optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
})
