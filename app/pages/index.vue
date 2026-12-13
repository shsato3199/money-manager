<script setup>
import { fetchCurrentDate } from "../api/dateApi";
import {
  fetchMonthlySummary,
  fetchCategorySummary,
  fetchPaymentSummary,
} from "../api/summaryApi";
import { fetchExpenses, updateExpense, deleteExpense } from "../api/expenseApi";
import {
  fetchFixedExpenses,
  generateFixedExpenses,
} from "../api/fixedExpenseApi";
import { useSubmitGuard } from "~/composables/useSubmitGuard";

// ========================
// ① 状態
// ========================
// AppFooterで変動費が登録されたことを検知するための共有状態。
const expenseRefreshKey = useState("expenseRefreshKey", () => 0);
// 画面に表示する対象年・月を保持する。
// 初期表示時は現在日付取得APIから取得した年・月を設定する。
const year = ref(null);
const month = ref(null);
// 月間集計APIから取得した固定費合計・変動費合計・総支出を保持する。
const fixedExpenseTotal = ref(0);
const variableExpenseTotal = ref(0);
const totalExpense = ref(0);
// カテゴリ別集計APIから取得したデータを保持する。
const categorySummaryList = ref([]);
// 支払元別集計APIから取得したデータを保持する。
const paymentSummaryList = ref([]);
// 固定費一覧APIから取得したデータを保持する。
const fixedExpenseList = ref([]);
// 支出一覧APIから取得したデータを保持する。
const variableExpenseList = ref([]);
// 固定費一覧の開閉状態。
const isFixedExpenseOpen = ref(false);
// 変動費一覧の開閉状態。
const isVariableExpenseOpen = ref(false);
// カテゴリ別集計・支払元別集計コンポーネントを参照する。
const categorySummaryTableRef = ref(null);
const paymentSummaryTableRef = ref(null);
// 支出登録・編集モーダルの開閉状態。
const isExpenseModalOpen = ref(false);
// 編集中の変動費。
// 新規登録時は null。
const editingVariableExpense = ref(null);
// 変動費更新・削除の二重送信防止。
const { isSubmitting: isEditSubmitting, execute: executeEdit } =
  useSubmitGuard();
// 変動費更新・削除エラーメッセージ。
const editErrorMessage = ref("");
// ========================
// ② computed
// ========================

// 画面表示用の「YYYY年MM月」を作る。
const displayYearMonth = computed(() => {
  return `${year.value}年${String(month.value).padStart(2, "0")}月`;
});

// ========================
// ③ API通信
// ========================

// 現在日付を取得し、画面の初期表示年月を設定する。
const fetchCurrentDateData = async () => {
  try {
    const currentDate = await fetchCurrentDate();

    year.value = currentDate.year;
    month.value = currentDate.month;
  } catch (error) {
    console.error("現在日付の取得に失敗しました。", error);
  }
};

// 指定年月の固定費合計・変動費合計・総支出を取得する。
const fetchMonthlySummaryData = async () => {
  try {
    const monthlySummary = await fetchMonthlySummary(year.value, month.value);

    fixedExpenseTotal.value = monthlySummary.fixedExpenseTotal;
    variableExpenseTotal.value = monthlySummary.variableExpenseTotal;
    totalExpense.value = monthlySummary.totalExpense;
  } catch (error) {
    console.error("月間支出集計の取得に失敗しました。", error);
  }
};

// 指定年月のカテゴリ別支出集計を取得する。
const fetchCategorySummaryData = async () => {
  try {
    categorySummaryList.value = await fetchCategorySummary(
      year.value,
      month.value,
    );
  } catch (error) {
    console.error("カテゴリ別支出集計の取得に失敗しました。", error);
  }
};

// 指定年月の支払元別支出集計を取得する。
const fetchPaymentSummaryData = async () => {
  try {
    paymentSummaryList.value = await fetchPaymentSummary(
      year.value,
      month.value,
    );
  } catch (error) {
    console.error("支払元別支出集計の取得に失敗しました。", error);
  }
};

// 固定費支出一覧を取得する。
const fetchFixedExpenseList = async () => {
  try {
    fixedExpenseList.value = await fetchFixedExpenses(year.value, month.value);
  } catch (error) {
    console.error("固定費支出一覧の取得に失敗しました。", error);
  }
};

// 変動費支出一覧を取得する。
const fetchVariableExpenses = async () => {
  try {
    variableExpenseList.value = await fetchExpenses(year.value, month.value);
  } catch (error) {
    console.error("変動費支出一覧の取得に失敗しました。", error);
  }
};

// ホーム画面の一覧・集計データを取得する。
const fetchHomeData = async () => {
  // 固定費の未生成月分を自動生成する。
  await generateFixedExpenses();

  // 固定費自動生成完了後、一覧・集計データを取得する。
  await Promise.all([
    fetchMonthlySummaryData(),
    fetchCategorySummaryData(),
    fetchPaymentSummaryData(),
    fetchFixedExpenseList(),
    fetchVariableExpenses(),
  ]);
};

// 変動費を更新する。
const updateVariableExpense = async (updatedExpense) => {
  // 編集対象が存在しない場合は処理しない。
  if (!editingVariableExpense.value) {
    return;
  }
  await executeEdit(async () => {
    // エラーメッセージを初期化する。
    editErrorMessage.value = "";
    try {
      // 変動費更新APIを呼び出す。
      await updateExpense(editingVariableExpense.value.id, updatedExpense);
      // 編集モーダルを閉じる。
      closeExpenseModal();
      // ホーム画面の一覧・集計を再取得する。
      await Promise.all([
        fetchVariableExpenses(),
        fetchMonthlySummaryData(),
        fetchCategorySummaryData(),
        fetchPaymentSummaryData(),
      ]);
    } catch (error) {
      console.error("変動費の更新に失敗しました。", error);

      editErrorMessage.value =
        "変動費の更新に失敗しました。もう一度お試しください。";
    }
  });
};
// 変動費を削除する。
const deleteVariableExpense = async (expense) => {
  // 削除対象が存在しない場合は処理しない。
  if (!expense || !editingVariableExpense.value) {
    return;
  }
  await executeEdit(async () => {
    // エラーメッセージを初期化する。
    editErrorMessage.value = "";
    try {
      // 変動費削除APIを呼び出す。
      await deleteExpense(expense.id);
      // 削除成功後に編集モーダルを閉じる。
      closeExpenseModal();
      // ホーム画面の一覧・集計を再取得する。
      await Promise.all([
        fetchVariableExpenses(),
        fetchMonthlySummaryData(),
        fetchCategorySummaryData(),
        fetchPaymentSummaryData(),
      ]);
    } catch (error) {
      console.error("変動費の削除に失敗しました。", error);

      editErrorMessage.value =
        "変動費の削除に失敗しました。もう一度お試しください。";
    }
  });
};
// ========================
// ④ 画面操作
// ========================

// 月を移動する共通処理。
// 前月なら -1、翌月なら 1 を渡す。
const moveMonth = (offset) => {
  // Date が年またぎ・月またぎを自動で補正してくれる。
  const targetDate = new Date(year.value, month.value - 1 + offset, 1);

  // 補正後の年・月をセットする。
  year.value = targetDate.getFullYear();
  month.value = targetDate.getMonth() + 1;

  // 月を移動したときはすべての一覧・集計を閉じる。
  isFixedExpenseOpen.value = false;
  isVariableExpenseOpen.value = false;

  // ?. は、コンポーネントが存在していれば closeAccordion() を実行する。
  categorySummaryTableRef.value?.closeAccordion();
  paymentSummaryTableRef.value?.closeAccordion();

  // 移動後の年月を条件に一覧・集計を再取得する。
  fetchHomeData();
};

// 前月へ移動する。
const movePreviousMonth = () => moveMonth(-1);

// 翌月へ移動する。
const moveNextMonth = () => moveMonth(1);

// 固定費一覧の開閉を切り替える。
const toggleFixedExpenseList = () => {
  isFixedExpenseOpen.value = !isFixedExpenseOpen.value;
};

// 変動費一覧の開閉を切り替える。
const toggleVariableExpenseList = () => {
  isVariableExpenseOpen.value = !isVariableExpenseOpen.value;
};

// 変動費編集モーダルを開く。
const openVariableExpenseEditModal = (expense) => {
  // 更新・削除処理中は編集モーダルを開かない。
  if (isEditSubmitting.value) {
    return;
  }
  // エラーメッセージを初期化する。
  editErrorMessage.value = "";
  editingVariableExpense.value = {
    ...expense,
  };
  isExpenseModalOpen.value = true;
};

// 支出登録・編集モーダルを閉じる。
const closeExpenseModal = () => {
  isExpenseModalOpen.value = false;
  editingVariableExpense.value = null;
};

// ========================
// ⑤ ライフサイクル
// ========================
// 変動費登録成功後、現在表示中の年月の一覧・集計を再取得する。
watch(expenseRefreshKey, () => {
  fetchHomeData();
});
// 初期表示時
onMounted(async () => {
  // 現在日付を取得して表示年月を設定する。
  await fetchCurrentDateData();

  // 設定した年月を条件に一覧・集計を取得する。
  await fetchHomeData();
});
</script>

<template>
  <section class="container py-1">
    <div class="border bg-white px-1 py-1">
      <div class="row align-items-center">
        <!-- 前月 -->
        <div class="col-3 text-start">
          <button
            type="button"
            class="btn btn-link btn-sm text-dark text-decoration-none p-0 text-nowrap"
            aria-label="前月"
            title="前月"
            @click="movePreviousMonth"
          >
            <i class="bi bi-caret-left-fill"></i>
            <span class="fw-bold">前月</span>
          </button>
        </div>

        <!-- 対象年月 -->
        <div class="col-6 text-center">
          <span class="fw-bold">
            {{ displayYearMonth }}
          </span>
        </div>

        <!-- 翌月 -->
        <div class="col-3 text-end">
          <button
            type="button"
            class="btn btn-link btn-sm text-dark text-decoration-none p-0 text-nowrap"
            aria-label="翌月"
            title="翌月"
            @click="moveNextMonth"
          >
            <span class="fw-bold">翌月</span>
            <i class="bi bi-caret-right-fill"></i>
          </button>
        </div>
      </div>
    </div>
  </section>
  <!-- 月間支出サマリー -->
  <HomeMonthlySummaryCard
    :fixed-expense-total="fixedExpenseTotal"
    :variable-expense-total="variableExpenseTotal"
    :total-expense="totalExpense"
  />
  <!-- カテゴリ別集計サマリー -->
  <HomeCategorySummaryTable
    ref="categorySummaryTableRef"
    :categories="categorySummaryList"
    :total-expense="totalExpense"
  />
  <!-- 支払元別集計サマリー -->
  <HomePaymentSummaryTable
    ref="paymentSummaryTableRef"
    :payment-methods="paymentSummaryList"
    :total-expense="totalExpense"
  />
  <!-- 固定費一覧 -->
  <HomeExpenseTable
    title="固定費一覧"
    :expenses="fixedExpenseList"
    :is-open="isFixedExpenseOpen"
    @toggle="toggleFixedExpenseList"
  />
  <!-- 変動費一覧 -->
  <HomeExpenseTable
    title="変動費一覧"
    :expenses="variableExpenseList"
    :is-open="isVariableExpenseOpen"
    @toggle="toggleVariableExpenseList"
    @edit="openVariableExpenseEditModal"
  />
  <!-- 変動費編集モーダル -->
  <HomeExpenseEntryModal
    :is-open="isExpenseModalOpen"
    :expense="editingVariableExpense"
    :api-error-message="editErrorMessage"
    :is-submitting="isEditSubmitting"
    @close="closeExpenseModal"
    @update="updateVariableExpense"
    @delete="deleteVariableExpense"
  />
</template>
