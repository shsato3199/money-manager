// API接続先を環境変数から取得する。
const apiBaseUrl = process.env.NUXT_PUBLIC_API_BASE_URL;

// API接続先が未設定の場合は起動・ビルドを中断する。
if (!apiBaseUrl?.trim()) {
  throw new Error("NUXT_PUBLIC_API_BASE_URLが設定されていません。");
}

export default defineNuxtConfig({
  // SSRを無効化
  ssr: false,
  app: {
    head: {
      link: [
        // favicon設定
        {
          rel: "icon",
          type: "image/png",
          href: "/img/household-ledger.png",
        },
      ],
    },
  },

  // 環境変数設定
  runtimeConfig: {
    public: {
      apiBaseUrl,
    },
  },

  compatibilityDate: "2025-07-15",

  // 開発環境のみNuxt DevToolsを有効化する。
  devtools: {
    enabled: process.env.NODE_ENV === "development",
  },

  css: [
    "bootstrap/dist/css/bootstrap.min.css",
    "bootstrap-icons/font/bootstrap-icons.css",
  ],
  modules: ["@pinia/nuxt"],
});