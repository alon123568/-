קופץ באוויר — משחק מובייל HTML5 פשוט (Tap-to-Jump)

איך משחקים?
- נוגעים במסך כדי לקפוץ.
- עוברים בין המכשולים ומנסים להגיע לשיא נקודות.

איך מריצים בטלפון?
1) הורד/י את הקובץ tap_jump_game.zip ופתח/י את התיקייה.
2) פתח/י את הקובץ index.html בדפדפן (Chrome/Safari). הכי טוב להעלות לשרת/ל-GitHub Pages ואז לפתוח קישור.
3) אפשר גם לשלוח לעצמך את התיקייה כקובץ zip, לחלץ, ולפתוח את index.html במחשב ואז לסרוק קוד QR לטלפון.

איך להפוך ל-APK (אנדרואיד)? (אופציונלי)
- מתקינים Node.js ו-Android Studio.
- משתמשים ב-Capacitor או Cordova כדי לעטוף אתר כ-APK.
  דוגמה קצרה (Capacitor):
    npm create vite@latest mygame -- --template vanilla
    cd mygame && npm i @capacitor/core @capacitor/cli
    npx cap init "KofetzBaAvir" "com.example.kofetz"
    שים/י את שלושת הקבצים (index.html, style.css, main.js) בתוך /mygame/index.html וכו' (או בתיקיית public)
    npx cap add android
    npx cap open android
    Build מתוך Android Studio.

קסטומיזציה מהירה:
- צבעי שחקן/רקע: בתוך main.js בפונקציה draw() מחליפים צבעים (#ffd166 וכו').
- מהירות/קושי: משנים PIPE_SPEED, GAP_MIN, GAP_MAX, SPAWN_EVERY.
- גודל שחקן: PLAYER_SIZE.
- טקסטים: index.html.

בהצלחה!
