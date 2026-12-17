// 未ログインでもアクセス可能な画面。
const publicPaths = ["/login", "/privacy"];
// ログイン済みの場合にホーム画面へ遷移させる画面。
const guestOnlyPaths = ["/login"];
// 全画面で実行される認証用ミドルウェア。
export default defineNuxtRouteMiddleware(async (to) => {
  // 遷移先の画面種別を判定する。
  const isPublicPage = publicPaths.includes(to.path);
  const isGuestOnlyPage = guestOnlyPaths.includes(to.path);
  // 認証状態に関係なく表示できる公開画面は認証確認を省略する。
  if (isPublicPage && !isGuestOnlyPage) {
    return;
  }
  const authStore = useAuthStore();
  try {
    // 画面遷移時にバックエンドへ認証状態を確認する。
    await authStore.checkAuth();
  } catch (error) {
    // 認証確認に失敗した場合は対象画面を表示しない。
    const statusCode = error.response?.status === 403 ? 403 : 503;

    throw createError({
      statusCode,
      statusMessage: statusCode === 403 ? "Forbidden" : "Service Unavailable",
      fatal: true,
    });
  }
  // 未ログインの場合はログイン画面へ遷移する。
  if (!authStore.isLoggedIn && !isPublicPage) {
    return navigateTo("/login", { replace: true });
  }
  // ログイン済みの場合は未ログイン専用画面からホーム画面へ遷移する。
  if (authStore.isLoggedIn && isGuestOnlyPage) {
    return navigateTo("/", { replace: true });
  }
});