import { fetchCurrentUser, logout as logoutApi } from "../api/authApi";

// ログインユーザー情報を管理するStore
export const useAuthStore = defineStore("auth", () => {
  // ========================
  // ① 状態
  // ========================

  // ログインユーザー情報。
  const user = ref(null);
  // 認証状態の確認が完了しているかを保持する。
  const isAuthChecked = ref(false);

  // ========================
  // ② computed
  // ========================

  // ログイン状態。
  const isLoggedIn = computed(() => user.value !== null);

  // ========================
  // ③ 関数
  // ========================

  // ログインユーザー情報を設定する。
  const setUser = (loginUser) => {
    user.value = loginUser;
  };
  // ログインユーザー情報をクリアする。
  const clearUser = () => {
    user.value = null;
  };
  // バックエンドに現在の認証状態を確認する。
  const checkAuth = async () => {
    // 認証確認状態を初期化する。
    isAuthChecked.value = false;
    try {
      // ログインユーザー情報取得APIを実行する。
      const loginUser = await fetchCurrentUser();
      // 取得したユーザー情報をStoreに保存する。
      setUser(loginUser);
      // 認証確認完了。
      isAuthChecked.value = true;
      return true;
    } catch (error) {
      // 以前のユーザー情報をクリアする。
      clearUser();
      // 未認証の場合。
      if (error.response?.status === 401) {
        isAuthChecked.value = true;
        return false;
      }
      // 認証状態を正常に確認できなかった場合。
      console.error("認証状態の確認に失敗しました。", error);
      throw error;
    }
  };
  // 家計簿アプリからログアウトする。
  const logout = async () => {
    // ログアウトAPIを実行する。
    await logoutApi();
    // API正常終了後、ログインユーザー情報をクリアする。
    clearUser();
    // 認証状態の確認が完了していることを設定する。
    isAuthChecked.value = true;
  };
  return {
    user,
    isAuthChecked,
    isLoggedIn,
    setUser,
    clearUser,
    checkAuth,
    logout
  };
});