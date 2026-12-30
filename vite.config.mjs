import { defineConfig } from "vitest/config";
import { transformWithOxc } from "vite";
import react from "@vitejs/plugin-react";

// Migration Create React App -> Vite (outillage uniquement, code inchangé).
//
// Les composants contiennent du JSX dans des fichiers .js (héritage CRA).
// Vite 8 (Rolldown/Oxc) déduit le langage de l'extension et refuse le JSX
// dans les .js, sans option pour forcer le "lang". Ce petit plugin transforme
// donc les .js de src/ en premier (lang "jsx", runtime automatique, comme
// CRA), puis le pipeline Vite habituel prend le relais (Fast Refresh inclus :
// le code transformé importe react/jsx-runtime, ce que Vite détecte).
const jsxInJs = {
  name: "jsx-in-js",
  enforce: "pre",
  async transform(code, id) {
    const [filepath] = id.split("?");
    if (!/\/src\/.*\.js$/.test(filepath)) return null;
    const result = await transformWithOxc(code, id, {
      lang: "jsx",
      jsx: { runtime: "automatic" },
    });
    return { code: result.code, map: result.map, moduleType: "js" };
  },
};

export default defineConfig({
  plugins: [jsxInJs, react()],
  // Inclure les .js de src/ dans le transform Oxc de Vite (Fast Refresh).
  oxc: {
    include: /\/src\/.*\.js$/,
    exclude: [],
  },
  css: {
    preprocessorOptions: {
      scss: {
        // Les .scss importent "src/colors.scss" (résolution webpack/CRA) :
        // la racine du projet en loadPath donne le même résultat.
        loadPaths: ["."],
      },
    },
  },
  optimizeDeps: {
    rolldownOptions: {
      moduleTypes: { ".js": "jsx" },
    },
  },
  build: {
    // Même dossier de sortie que CRA.
    outDir: "build",
    rolldownOptions: {
      moduleTypes: { ".js": "jsx" },
    },
  },
  test: {
    environment: "jsdom",
    // describe/it/expect globaux, comme Jest sous CRA.
    globals: true,
    // vitest.setup.js alias `jest` sur `vi` ; src/setupTests.js inchangé.
    setupFiles: ["./vitest.setup.js", "./src/setupTests.js"],
  },
});
