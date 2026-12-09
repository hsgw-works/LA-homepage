
/* =========================
   1. ゲームの基本設定
========================= */

const maxAction = 4.0;

let action = 4.0;

let actionCount = 0;

// ゲームログの保存用
let history = [];

// セーブデータの名前
const saveKey = "yourChronicleSaveV1";


// =========================
// セーブデータを読み込む
// =========================

function loadGame() {

    // 保存されたデータを取得
    const savedData = localStorage.getItem(saveKey);

    // データがなければ終了
    if (!savedData) {
        return;
    }

    try {

        // 文字列をJavaScriptのデータに変換
        const data = JSON.parse(savedData);

        // Actionを読み込む
        if (typeof data.action === "number") {

            action = Math.min(
                maxAction,
                Math.max(0, data.action)
            );

        }

        // 実行回数を読み込む
        if (typeof data.actionCount === "number") {

            actionCount = Math.max(
                0,
                Math.floor(data.actionCount)
            );

        }

        // ログを読み込む
        if (Array.isArray(data.history)) {

            history = data.history
                .filter(item => typeof item === "string")
                .slice(0, 20);

        }

    } catch (error) {

        console.error("セーブデータの読み込みに失敗しました。", error);

    }

}


// =========================
// セーブデータを保存する
// =========================

function saveGame() {

    const saveData = {

        action: action,

        actionCount: actionCount,

        history: history

    };

    // JSON形式の文字列にして保存
    localStorage.setItem(
        saveKey,
        JSON.stringify(saveData)
    );

}



/* =========================
   2. HTMLの要素を取得
========================= */

const actionValue =
    document.getElementById("action-value");

const actionCountText =
    document.getElementById("action-count");

const gameMessage =
    document.getElementById("game-message");

const gameHistory =
    document.getElementById("game-history");

const motivateButton =
    document.getElementById("motivate-button");

const sandwichButton =
    document.getElementById("sandwich-button");


/* =========================
   3. 画面を更新する
========================= */

function updateScreen() {

    // Actionの数値を更新
    actionValue.textContent = action.toFixed(1);

    // 実行回数を更新
    actionCountText.textContent = actionCount;

    // Actionが足りないボタンを無効化
    motivateButton.disabled = action < 1.0;

    sandwichButton.disabled = action < 1.5;

}


/* =========================
   4. ゲームログを記録する
========================= */


function addLog(message) {

    // 時刻を取得
    const time = new Date().toLocaleTimeString();

    // 新しいログを先頭に追加
    history.unshift(
        "[" + time + "] " + message
    );

    // 最新20件だけ保存
    history = history.slice(0, 20);

    // ログ表示を更新
    renderHistory();

}

function renderHistory() {

    // 表示欄を空にする
    gameHistory.innerHTML = "";

    // ログを一つずつ表示
    history.forEach(function(message) {

        const log = document.createElement("p");

        log.textContent = message;

        gameHistory.appendChild(log);

    });

}



/* =========================
   5. アクションを実行する
========================= */

function performAction(name, cost) {

    // Actionが足りない場合
    if (action < cost) {

        gameMessage.textContent =
            "Actionが不足しています。";

        return;
    }

    // Actionを消費する
    action = Number((action - cost).toFixed(1));

    // 実行回数を増やす
    actionCount++;

    // メッセージを変更
    gameMessage.textContent =
        name + " を実行しました！";

    // ログを追加
    addLog(name + " を実行しました。");

    // 画面を更新
    updateScreen();
    saveGame();

}


/* =========================
   6. ボタンの動作
========================= */

// Get Motivated!
motivateButton.addEventListener("click", function() {

    performAction("Get Motivated!", 1.0);

});


// Eat Anchovy Sandwich
sandwichButton.addEventListener("click", function() {

    performAction("Eat Anchovy Sandwich", 1.5);

});


/* =========================
   7. Actionの自動回復
========================= */

// 5秒ごとにActionを0.5回復する

setInterval(function() {

    // 最大値より少ない場合だけ回復
    if (action < maxAction) {

        action = Math.min(
            maxAction,
            Number((action + 0.5).toFixed(1))
        );

        gameMessage.textContent =
            "Actionが0.5回復しました。";

        addLog("Actionが0.5回復しました。");

        updateScreen();
        saveGame();

    }

}, 5000);


/* =========================
   8. 最初の画面を表示
========================= */

loadGame();

renderHistory();

updateScreen();

saveGame();


/* =========================
   画面切り替え機能
========================= */

// メニューのボタンをすべて取得
const menuButtons =
    document.querySelectorAll(".menu-buttons button");


// 画面を切り替える関数
function showScreen(screenName, screenLabel) {

    // 画面を取得
    const targetPage =
        document.getElementById("page-" + screenName);

    // すべての画面を非表示にする
    document.querySelectorAll(".game-page").forEach(function(page) {

        page.classList.remove("active");

    });


    // 表示する画面を決定
    if (targetPage) {

        targetPage.classList.add("active");

    } else {

        // まだ作っていない画面の場合
        const placeholder =
            document.getElementById("page-placeholder");

        placeholder.classList.add("active");

        document.getElementById("placeholder-title")
            .textContent = screenLabel;

        document.getElementById("placeholder-description")
            .textContent =
                screenLabel + "画面は、これから作っていきます。";

    }


    // メニューの選択状態を変更
    menuButtons.forEach(function(button) {

        button.classList.toggle(
            "active",
            button.dataset.screen === screenName
        );

    });

}


// すべてのメニューにクリック処理を設定
menuButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        showScreen(
            button.dataset.screen,
            button.textContent.trim()
        );

    });

});
