<script setup>
import { useSubmitGuard } from "~/composables/useSubmitGuard";
// ========================
// ① 状態
// ========================

// ログインユーザー情報を管理するStore。
const authStore = useAuthStore();
// プロフィール画像の初期画像。
const defaultPictureUrl = "/img/placeholder-user-icon.png";
// ログアウトの二重送信防止。
const { isSubmitting: isLogoutSubmitting, execute: executeLogout } =
  useSubmitGuard();
// ログアウトエラーメッセージ。
const logoutErrorMessage = ref("");
// ========================
// ② computed
// ========================

// ログインユーザーの表示名。
const displayName = computed(() => {
  return authStore.user?.displayName || "";
});
// ログインユーザーのプロフィール画像URL。
const pictureUrl = computed(() => {
  return authStore.user?.pictureUrl || defaultPictureUrl;
});
// ========================
// ③ 関数
// ========================
// プロフィール画像の読み込みに失敗した場合は初期画像を表示する。
const onPictureError = (event) => {
  const image = event.currentTarget;
  if (image.getAttribute("src") !== defaultPictureUrl) {
    image.src = defaultPictureUrl;
  }
};
// ログアウトボタン押下時の処理。
const onClickLogout = async () => {
  await executeLogout(async () => {
    // エラーメッセージを初期化する。
    logoutErrorMessage.value = "";
    try {
      // 家計簿アプリからログアウトする。
      await authStore.logout();
    } catch (error) {
      console.error("ログアウトに失敗しました。", error);
      logoutErrorMessage.value =
        "ログアウトに失敗しました。もう一度お試しください。";
      return;
    }
    // ログアウト成功後、ログイン画面へ遷移する。
    await navigateTo("/login", { replace: true });
  });
};
</script>
<template>
  <header class="bg-white border-bottom sticky-top">
    <div class="container-fluid py-2">
      <div class="row align-items-center">
        <!-- タイトル -->
        <div class="col d-flex align-items-center">
          <NuxtLink
            to="/"
            class="d-flex align-items-center gap-2 text-dark text-decoration-none"
            aria-label="ホームへ戻る"
            title="ホームへ戻る"
          >
            <img
              src="/img/household-ledger.png"
              alt="家計簿"
              width="28"
              height="28"
            />
            <span class="fw-bold">家計簿</span>
          </NuxtLink>
        </div>

        <!-- ユーザーアイコン・ログアウト -->
        <div
          class="col-auto d-flex justify-content-end align-items-center gap-2 flex-shrink-0"
        >
          <img
            :src="pictureUrl"
            :alt="`${displayName}のユーザーアイコン`"
            width="28"
            height="28"
            class="rounded-circle object-fit-cover flex-shrink-0"
            referrerpolicy="no-referrer"
            @error="onPictureError"
          />
          <!-- ログインユーザー名 -->
          <span
            v-if="authStore.isLoggedIn"
            class="small fw-semibold text-truncate"
            style="max-width: 100px"
          >
            {{ displayName }}
          </span>
          <button
            type="button"
            class="btn btn-link text-dark text-decoration-none p-0 border-0"
            aria-label="ログアウト"
            title="ログアウト"
            :disabled="isLogoutSubmitting"
            @click="onClickLogout"
          >
            <i class="bi bi-box-arrow-right fs-4"></i>
          </button>
        </div>
      </div>
      <!-- ログアウトエラーメッセージ -->
      <div
        v-if="logoutErrorMessage"
        class="alert alert-danger mt-2 mb-0"
        role="alert"
      >
        {{ logoutErrorMessage }}
      </div>
    </div>
  </header>
</template>
