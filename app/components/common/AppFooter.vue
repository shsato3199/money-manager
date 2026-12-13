<script setup>
// ========================
// ① import
// ========================

import { createExpense } from "../../api/expenseApi";
import { useSubmitGuard } from "~/composables/useSubmitGuard";
// ========================
// ② 状態
// ========================
// 変動費登録後にホーム画面へ再取得を通知するための状態。
const expenseRefreshKey = useState("expenseRefreshKey", () => 0);
// 現在の画面URLを取得する。
const route = useRoute();
// 支出登録モーダルの開閉状態。
const isExpenseEntryModalOpen = ref(false);
// 支出登録モーダルのコンポーネント参照。
const expenseEntryModalRef = ref(null);
// 変動費登録の二重送信防止。
const { isSubmitting: isRegisterSubmitting, execute: executeRegister } =
  useSubmitGuard();
// 変動費登録エラーメッセージ。
const registerErrorMessage = ref("");
// ========================
// ③ 関数
// ========================
// 支出登録モーダルを開く。
const openExpenseEntryModal = () => {
  // 登録処理中は支出登録モーダルを開かない。
  if (isRegisterSubmitting.value) {
    return;
  }
  // エラーメッセージを初期化する。
  registerErrorMessage.value = "";
  isExpenseEntryModalOpen.value = true;
};
// 支出登録モーダルを閉じる。
const closeExpenseEntryModal = () => {
  isExpenseEntryModalOpen.value = false;
};
// 変動費を登録する。
const registerVariableExpense = async (expense) => {
  await executeRegister(async () => {
    // エラーメッセージを初期化する。
    registerErrorMessage.value = "";
    try {
      // 変動費登録APIを呼び出す。
      await createExpense(expense);
      // ホーム画面へ一覧・集計の再取得を通知する。
      expenseRefreshKey.value++;
      // モーダルは閉じず、フォームを初期化して登録完了メッセージを表示する。
      expenseEntryModalRef.value?.handleRegisterSuccess();
    } catch (error) {
      console.error("変動費の登録に失敗しました。", error);
      registerErrorMessage.value =
        "変動費の登録に失敗しました。もう一度お試しください。";
    }
  });
};
</script>
<template>
  <footer class="bg-white border-top fixed-bottom">
    <div class="container-fluid py-2">
      <div class="d-flex justify-content-around align-items-center text-center">
        <!-- ホーム -->
        <NuxtLink
          to="/"
          class="text-dark text-decoration-none d-flex flex-column align-items-center"
          aria-label="ホーム"
          title="ホーム"
        >
          <i class="bi bi-house-door fs-4"></i>
          <span class="small">ホーム</span>
        </NuxtLink>

        <!-- 固定費管理 -->
        <NuxtLink
          to="/settings/fixed-expenses"
          class="text-dark text-decoration-none d-flex flex-column align-items-center"
          aria-label="固定費管理"
          title="固定費管理"
        >
          <i class="bi bi-calendar-check fs-4"></i>
          <span class="small">固定費</span>
        </NuxtLink>

        <!-- 支出登録 -->
        <button
          :disabled="route.path !== '/' || isRegisterSubmitting"
          type="button"
          class="btn btn-link text-dark text-decoration-none d-flex flex-column align-items-center p-0"
          aria-label="支出登録"
          title="支出登録"
          @click="openExpenseEntryModal"
        >
          <i class="bi bi-plus-circle fs-4"></i>
          <span class="small">支出登録</span>
        </button>

        <!-- カテゴリ管理 -->
        <NuxtLink
          to="/settings/categories"
          class="text-dark text-decoration-none d-flex flex-column align-items-center"
          aria-label="カテゴリ管理"
          title="カテゴリ管理"
        >
          <i class="bi bi-tags fs-4"></i>
          <span class="small">カテゴリ</span>
        </NuxtLink>

        <!-- 支払元管理 -->
        <NuxtLink
          to="/settings/payment-methods"
          class="text-dark text-decoration-none d-flex flex-column align-items-center"
          aria-label="支払元管理"
          title="支払元管理"
        >
          <i class="bi bi-wallet2 fs-4"></i>
          <span class="small">支払元</span>
        </NuxtLink>
      </div>
    </div>
  </footer>

  <HomeExpenseEntryModal
    ref="expenseEntryModalRef"
    :is-open="isExpenseEntryModalOpen"
    :is-submitting="isRegisterSubmitting"
    :api-error-message="registerErrorMessage"
    @close="closeExpenseEntryModal"
    @register="registerVariableExpense"
  />
</template>
