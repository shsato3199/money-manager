import { getApiBaseUrl } from "./apiConfig";

// ログインユーザー情報取得
export const fetchCurrentUser = async () => {
  const apiBaseUrl = getApiBaseUrl();

  return await $fetch(`${apiBaseUrl}/api/auth/me`, {
    // Cookieなどの認証情報も一緒に送る指定。
    credentials: "include",
  });
};