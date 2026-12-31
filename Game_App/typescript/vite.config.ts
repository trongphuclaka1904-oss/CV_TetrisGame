import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** Build ra thư mục static để Django phục vụ; không dùng server riêng của Vite. */
export default defineConfig({
  plugins: [react()],
  // Địa chỉ tương đối, để file build chạy đúng ở bất kỳ STATIC_URL nào.
  base: './',
  publicDir: false,
  // Luồng nhận diện tay nằm cùng thư mục với game.js để tìm được model ở ../models.
  worker: { rollupOptions: { output: { entryFileNames: '[name]-[hash].js', assetFileNames: '[name]-[hash][extname]' } } },
  build: {
    outDir: '../static/Game_App/build',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/main.tsx',
      output: {
        // Tên cố định để template gọi được. Django thêm ?v=... để trình duyệt không dùng bản cũ.
        entryFileNames: 'game.js',
        assetFileNames: ({ names }) => (names[0]?.endsWith('.css') ? 'game.css' : '[name]-[hash][extname]'),
        chunkFileNames: '[name]-[hash].js',
      },
    },
  },
});
