import { defineConfig } from 'vite';

// GitHub Pages serves from /playing-both-sides/. Set VITE_BASE=/ for Vercel or any root deploy.
export default defineConfig({
  base: process.env.VITE_BASE ?? '/playing-both-sides/',
});
