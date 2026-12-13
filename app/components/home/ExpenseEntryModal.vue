<script setup>
// ========================
// ① import
// ========================

import { fetchCategories } from "~/api/categoryApi";
import { fetchPaymentMethods } from "~/api/paymentMethodApi";
// ========================
// ② props / emits
// ========================

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },

  // 編集する変動費。
  // 新規登録時はnull。
  expense: {
    type: Object,
    default: null,
  },
  // 登録・更新・削除処理の実行状態。
  isSubmitting: {
    type: Boolean,
    default: false,
  },
  // 登録・更新・削除APIのエラーメッセージ。
  apiErrorMessage: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["close", "register", "update", "delete"]);

// ========================
// ③ 状態
// ========================
// 新規登録完了メッセージの表示状態。
const isRegisterSuccess = ref(false);

// 変動費フォームのコンポーネント参照。
const variableExpenseFormRef = ref(null);

// 削除確認モーダルの表示状態。
// null   : 非表示
// DELETE : 削除確認
const confirmationType = ref(null);

// カテゴリ一覧。
const categoryList = ref([]);
// カテゴリ一覧取得エラーメッセージ。
const categoryLoadError = ref("");

// 支払元一覧。
const paymentMethodList = ref([]);
// 支払元一覧取得エラーメッセージ。
const paymentMethodLoadError = ref("");

// ========================
// ④ computed
// ========================

// 編集対象がある場合は編集モード。
const isEditMode = computed(() => {
  return props.expense !== null;
});

// ========================
// ⑤ watch
// ========================

// モーダルが開いたタイミングでカテゴリ一覧を取得する。
watch(
  () => props.isOpen,
  async (isOpen) => {
    // モーダルを閉じた場合は取得しない。
    if (!isOpen) {
      return;
    }
    // カテゴリ一覧・支払元一覧を取得する。
    await Promise.all([fetchCategoryList(), fetchPaymentMethodList()]);
  },
);

// ========================
// ⑥ API通信
// ========================

// カテゴリ一覧取得。
const fetchCategoryList = async () => {
  // 前回の取得エラーメッセージを初期化する。
  categoryLoadError.value = "";

  try {
    // カテゴリ一覧取得API。
    categoryList.value = await fetchCategories();
  } catch (error) {
    console.error("カテゴリ一覧の取得に失敗しました。", error);

    // 取得失敗時はカテゴリ一覧を空にする。
    categoryList.value = [];

    // エラーメッセージを設定する。
    categoryLoadError.value = "カテゴリ一覧の取得に失敗しました。";
  }
};
// 支払元一覧取得。
const fetchPaymentMethodList = async () => {
  // エラーメッセージを初期化する。
  paymentMethodLoadError.value = "";

  try {
    // 支払元一覧取得API。
    paymentMethodList.value = await fetchPaymentMethods();
  } catch (error) {
    console.error("支払元一覧の取得に失敗しました。", error);

    // 取得失敗時は一覧を空にする。
    paymentMethodList.value = [];

    // エラーメッセージを設定する。
    paymentMethodLoadError.value = "支払元一覧の取得に失敗しました。";
  }
};

// ========================
// ⑦ 関数
// ========================

// モーダルを閉じる。
const closeModal = () => {
  // 登録・更新・削除処理中はモーダルを閉じない。
  if (props.isSubmitting) {
    return;
  }
  // 次回モーダルを開いたときに登録完了メッセージが残らないようにする。
  isRegisterSuccess.value = false;
  // 削除確認モーダルの表示状態を初期化する。
  confirmationType.value = null;
  emit("close");
};

// 登録・修正ボタン押下時。
const handleRegister = () => {
  // 登録・更新処理中は処理しない。
  if (props.isSubmitting) {
    return;
  }
  // 前回の登録完了メッセージを初期化する。
  isRegisterSuccess.value = false;
  // 入力チェックを実行する。
  const isValid = variableExpenseFormRef.value?.validate();
  // 入力エラーがある場合は終了。
  if (!isValid) {
    return;
  }
  // フォームの入力値を取得する。
  const formData = variableExpenseFormRef.value.getFormData();
  // 編集の場合。
  if (isEditMode.value) {
    // 親コンポーネントへ更新内容を通知する。
    emit("update", {
      ...props.expense,
      ...formData,
    });
    // 更新成功後に親コンポーネント側でモーダルを閉じる。
    return;
  }

  // 新規登録の場合。
  // API登録成功後に親コンポーネントから
  // フォーム初期化・登録完了表示を行うため、ここではモーダルを閉じない。
  emit("register", formData);
};

// 削除確認モーダルを開く。
const handleDelete = () => {
  // 編集対象が存在しない場合は終了。
  if (!isEditMode.value || !props.expense) {
    return;
  }

  confirmationType.value = "DELETE";
};

// 削除確認モーダルを閉じる。
const closeConfirmation = () => {
  confirmationType.value = null;
};

// 変動費を削除する。
const confirmDelete = () => {
  // 編集対象が存在しない場合は終了。
  if (!isEditMode.value || !props.expense) {
    return;
  }

  // 削除確認モーダルを閉じる。
  confirmationType.value = null;

  // 親コンポーネントへ削除対象を通知する。
  emit("delete", props.expense);
};

// 新規登録成功後の画面処理。
const handleRegisterSuccess = () => {
  // 入力フォームを初期化する。
  variableExpenseFormRef.value?.clearForm();

  // 登録完了メッセージを表示する。
  isRegisterSuccess.value = true;
};

// 登録完了メッセージを閉じる。
const closeRegisterSuccess = () => {
  isRegisterSuccess.value = false;
};

// 親コンポーネントから登録成功後の画面処理を呼べるようにする。
defineExpose({
  handleRegisterSuccess,
});
</script>
<template>
  <Teleport to="body">
    <template v-if="isOpen">
      <!-- モーダル -->
      <div
        class="modal fade show"
        style="display: block"
        tabindex="-1"
        aria-modal="true"
        role="dialog"
        @click.self="closeModal"
      >
        <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content shadow">
            <!-- ヘッダー -->
            <div class="modal-header">
              <h5 class="modal-title">
                {{ isEditMode ? "支出修正" : "支出登録" }}
              </h5>

              <button
                type="button"
                class="btn-close"
                :disabled="isSubmitting"
                @click="closeModal"
              ></button>
            </div>

            <!-- 本文 -->
            <div class="modal-body">
              <!-- 登録・更新・削除APIのエラー -->
              <div
                v-if="apiErrorMessage"
                class="alert alert-danger"
                role="alert"
              >
                {{ apiErrorMessage }}
              </div>

              <!-- カテゴリ一覧取得エラー -->
              <div
                v-if="categoryLoadError"
                class="alert alert-danger"
                role="alert"
              >
                {{ categoryLoadError }}
              </div>
              <!-- 支払元一覧取得エラー -->
              <div
                v-if="paymentMethodLoadError"
                class="alert alert-danger"
                role="alert"
              >
                {{ paymentMethodLoadError }}
              </div>
              <!-- 登録完了メッセージ -->
              <div
                v-if="isRegisterSuccess"
                class="alert alert-success alert-dismissible fade show"
                role="alert"
              >
                登録しました
                <button
                  type="button"
                  class="btn-close"
                  aria-label="閉じる"
                  @click="closeRegisterSuccess"
                ></button>
              </div>

              <HomeVariableExpenseForm
                ref="variableExpenseFormRef"
                :expense="expense"
                :category-list="categoryList"
                :payment-method-list="paymentMethodList"
              />
            </div>

            <!-- フッター -->
            <div class="modal-footer">
              <!-- 編集時のみ削除ボタンを表示する。 -->
              <button
                v-if="isEditMode"
                type="button"
                class="btn btn-outline-danger me-auto"
                :disabled="isSubmitting"
                @click="handleDelete"
              >
                削除
              </button>
              <button
                class="btn btn-outline-secondary"
                :disabled="isSubmitting"
                @click="closeModal"
              >
                キャンセル
              </button>

              <button
                class="btn btn-primary"
                :disabled="isSubmitting"
                @click="handleRegister"
              >
                {{ isEditMode ? "修正" : "登録" }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 背景 -->
      <div class="modal-backdrop fade show"></div>
    </template>
  </Teleport>
  <!-- ======================== -->
  <!-- 変動費の削除確認モーダル -->
  <!-- ======================== -->
  <Teleport to="body">
    <!-- 削除確認モーダル -->
    <div
      v-if="isOpen && confirmationType === 'DELETE'"
      class="modal fade show"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variable-expense-delete-title"
      style="display: block; z-index: 1065"
    >
      <div class="modal-dialog modal-dialog-centered mx-3 mx-sm-auto">
        <div class="modal-content">
          <!-- ヘッダー -->
          <div class="modal-header">
            <h5 id="variable-expense-delete-title" class="modal-title">
              変動費の削除
            </h5>

            <button
              type="button"
              class="btn-close"
              aria-label="閉じる"
              @click="closeConfirmation"
            ></button>
          </div>

          <!-- 本文 -->
          <div class="modal-body">
            この変動費を削除しますか？<br />
            削除後は元に戻せません。
          </div>

          <!-- フッター -->
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-outline-secondary"
              @click="closeConfirmation"
            >
              キャンセル
            </button>

            <button
              type="button"
              class="btn btn-danger"
              :disabled="isSubmitting"
              @click="confirmDelete"
            >
              削除する
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 削除確認モーダル用の背景 -->
    <div
      v-if="isOpen && confirmationType === 'DELETE'"
      class="modal-backdrop fade show"
      style="z-index: 1060"
    ></div>
  </Teleport>
</template>
