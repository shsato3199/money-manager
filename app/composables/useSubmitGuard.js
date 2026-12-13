import { ref } from "vue";
//composables：Vueの状態や処理の共通化

// 登録・更新・削除ボタン押下
//         ↓
// execute() 呼び出し
//         ↓
// isSubmitting が true か？
//         ├─ true → return（処理終了）
//         └─ false
//             ↓
//         isSubmitting = true
//             ↓
//         ボタンを非活性にする
//             ↓
//         API通信・一覧再取得
//             ↓
//         finally
//             ↓
//         isSubmitting = false
//             ↓
//         ボタンを活性にする
// 二重送信防止の共通処理。
export const useSubmitGuard = () => {
  // 非同期処理の実行状態を管理する。
  const isSubmitting = ref(false);
  // 二重送信を防止しながら非同期処理を実行する。
  const execute = async (callback) => {
    // 既に処理を実行している場合は、再実行しない。
    if (isSubmitting.value) {
      return;
    }
    // 処理開始。
    isSubmitting.value = true;
    try {
      // 呼び出し元から渡された処理を実行する。
      return await callback();
    } finally {
      // 処理の成功・失敗に関係なく実行状態を解除する。
      isSubmitting.value = false;
    }
  };
  return {
    isSubmitting,
    execute,
  };
};