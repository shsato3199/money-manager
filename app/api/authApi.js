import { getCsrfToken } from "~/utils/csrf";
import { getApiBaseUrl } from "./apiConfig";

// ログインユーザー情報取得
export const fetchCurrentUser = async () => {
  const apiBaseUrl = getApiBaseUrl();

  return await $fetch(`${apiBaseUrl}/api/auth/me`, {
    // Cookieなどの認証情報も一緒に送る指定。
    credentials: "include",
  });
};

// ログアウト。
export const logout = async () => {
  const apiBaseUrl = getApiBaseUrl();
  const csrfToken = getCsrfToken();

  return await $fetch(`${apiBaseUrl}/api/auth/logout`, {
    method: "POST",
    // Cookieなどの認証情報も一緒に送る指定。
    credentials: "include",
    // Spring SecurityへCSRFトークンを送る。
    headers: csrfToken
      ? {
          "X-XSRF-TOKEN": csrfToken,
        }
      : {},
    // リダイレクトをログアウト成功として扱わない。
    redirect: "error",
  });
};