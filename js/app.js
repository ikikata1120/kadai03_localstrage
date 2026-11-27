// ⭐Firebaseの設定⭐
// Firebaseの機能を読み込む

    import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
    import { getDatabase, ref, push, set, onValue, remove} 
    from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";
// TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyDZ7TlzfAdTDNOWxd9lvru0OJutbFWVmEU",
    authDomain: "mypocket001-6f43b.firebaseapp.com",
    databaseURL:"https://mypocket001-6f43b-default-rtdb.firebaseio.com/",
    projectId: "mypocket001-6f43b",
    storageBucket: "mypocket001-6f43b.firebasestorage.app",
    messagingSenderId: "982601310899",
    appId: "1:982601310899:web:aae1c2ea1de26acb5bc6c6"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const db = getDatabase(app);
  const dbRef = ref(db,"mypocket001"); //アプリ名を""に記載


// 最初はログイン画面だけ表示させる
$("#mypage").hide();
$("#input-page").hide();
$("#records-page").hide();



// ⭐ログイン画面⭐
// ログイン判定
$("#login-btn").on("click",function(){

    // 入力されたIDとパスワードを取得
    const loginId = $("#login-id").val();
    const password = $("#login-password").val();

    // ログイン情報の判定
    if(loginId === "test" && password === "pass2026"){

        // ログイン成功
        $("#login-error").text("");
        // ログイン画面を非表示にして、マイページを表示する
        $("#login-page").hide();
        $("#mypage").show();
    
    } else {

        // ログイン失敗
        $("#login-error").text("IDまたはパスワードが違います。");
    }
});

// ⭐マイページ⭐
// ログアウト動作
$("#logout-btn").on("click",function(){
    // マイページを非表示にして、ログイン画面に戻る
    $("#mypage").hide();
    $("#login-page").show();
    
    // IDとパスワードを空にする
    $("#login-id").val("");
    $("#login-password").val("");
})

// 入力画面に移動する
$("#go-input-btn").on("click",function(){
    // マイページを非表示にして、入力画面を表示させる
    $("#mypage").hide();
    $("#input-page").show();
})

// 入力内容を記録する
$("#save-btn").on("click",async function(){

      // 入力欄から値を取得する
    const event = $("#event").val();
    const emotion = $("#emotion").val();
    const reason = $("#reason").val();
    const value = $("#value").val();

      // すべて空欄で保存しようとしたときの挙動
    if(
        event.trim() === "" &&
        emotion.trim() === "" &&
        reason.trim() === "" &&
        value.trim() === ""
    ){
        alert("どれか1つは入力してね！");
        return;
    }

    
    // 複数の入力内容を１つのオブジェクトにまとめる
    const record = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        event: event,
        emotion: emotion,
        reason: reason,
        value: value
    };

    // Firebaseに保存する
    try {
        // 新しい記録の保存場所を作る
        const newPostRef = push(dbRef);
        // Firebaseに記録を保存する
        await set(newPostRef, record);
        alert("マイポケットに仕舞いました！");
    

    // // ローカルストレージから過去の記録を取得する
    // const savedRecords = localStorage.getItem("mypocket_v1_records");

    // // 保存済みの記録を配列に変換する
    // const records = savedRecords ? JSON.parse(savedRecords) : [];

    // // 新しい記録を配列に追加する
    // records.push(record);

    // // 配列を文字列に変換して保存する
    // localStorage.setItem("mypocket_v1_records", JSON.stringify(records));

    // alert("マイポケットに仕舞いました！");

    // 保存した後、入力欄をクリアする
    $("#event").val("");
    $("#emotion").val("");
    $("#reason").val("");
    $("#value").val("");

    } catch(error){
        console.error(error);
        alert("保存に失敗しました。")
    }

});



// 入力画面からマイページへ戻る
$("#input-back-btn").on("click", function() {

    $("#input-page").hide();
    $("#mypage").show();

});




// 記録/閲覧画面に移動する
$("#go-records-btn").on("click",function(){
    // マイページを非表示にして、記録/閲覧画面を表示させる
    $("#mypage").hide();
    $("#records-page").show();
})


// ⭐記録/閲覧画面⭐
// Firebaseからデータを取得する
onValue(dbRef, function(snapshot){

    // Firebaseのデータを取得
    const data = snapshot.val();

    // データを配列に変換する
    const records = Object.entries(data || {});

    // 日時の新しい順に並び替える
    records.sort(function(a,b){
        return new Date(b[1].createdAt) - new Date(a[1].createdAt);
    });

    // 表示中の記録を一度消す
    $("#records-list").empty();

    // 記録がない場合
    if(records.length === 0){

        $("#records-list").text("まだマイピースはありません。");

    } else {

        // 記録を新しい順に表示する
        for(let i = 0; i < records.length; i++){

            const key = records[i][0];
            const record = records[i][1];

            // 記録日時を読みやすい形にする
            const date = new Date(record.createdAt).toLocaleString("ja-JP");

            // 記録カードを作る
            const card = $("<div>").addClass("record-card");

            // 記録日時を追加
            card.append($("<h3>").text(date));

            // 4つの回答を追加
            card.append($("<p>").text("出来事：" + (record.event || "")));
            card.append($("<p>").text("感情：" + (record.emotion || "")));
            card.append($("<p>").text("理由：" + (record.reason || "")));
            card.append($("<p>").text("価値観：" + (record.value || "")));


    // ⭐削除ボタンを作成する
    const deleteBtn = $("<button>")
        .text("このマイピースを削除する")
        .addClass("delete-btn");

    // ⭐削除ボタンをクリックしたときの処理
    deleteBtn.on("click", async function(){

        // 削除するか確認する
        const answer = confirm("このマイピースを削除しますか？");

        // キャンセルした場合
        if (!answer){
            return;
        }

        try {
            // Firebaseから対象の記録を削除する
            await remove(ref(db, "mypocket001/" + key));

        } catch(error){
            console.error(error);
            alert("削除に失敗しました。");
        }

    });

    // 作成した削除ボタンをカードに追加
    card.append(deleteBtn);

    // 完成したカードを画面に追加
    $("#records-list").append(card);


        }
    }

}, function(error){

    console.error(error);
    $("#records-list").text("記録を読み込めませんでした。");

});






// // ローカルストレージから保存データを取得する
//     const savedRecords = localStorage.getItem("mypocket_v1_records");

//     // 保存データを配列に変換する
//     const records = savedRecords ? JSON.parse(savedRecords) :[];

//     // 表示中の記録を一度消して、重複表示させないようにする
//     $("#records-list").empty();

//         // 記録＝マイピースがない場合の表示
//         if(records.length === 0){
//             $("#records-list").text("まだマイピースはありません。");
//         } else {
//             // 記録＝マイピースを新しい順に表示する
//             for(let i = records.length - 1; i >= 0; i--){
//                 const record = records[i];

//                 // 記録日時を読みやすい形にする
//                 const date = new Date(record.createdAt).toLocaleString("ja-JP");

//                 // 記録を表示するカード＝枠を作る
//                 const card = $("<div>").addClass("record-card");

//                 // カードに日時と回答を追加する
//                 card.append($("<h3>").text(date));

//                 card.append($("<p>").text("出来事：" + record.event));
//                 card.append($("<p>").text("感情：" + record.emotion));
//                 card.append($("<p>").text("理由：" + record.reason));
//                 card.append($("<p>").text("価値観：" + record.value));

//                 // 記録一覧にカードを追加する
//                 $("#records-list").append(card);
                
//                 console.log(JSON.parse(localStorage.getItem("mypocket_v1_records") || "[]").length);
//             }
//         }









// 記録/閲覧画面からマイページへ戻る
$("#records-back-btn").on("click", function() {

    $("#records-page").hide();
    $("#mypage").show();

});