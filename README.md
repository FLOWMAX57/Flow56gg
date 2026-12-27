# Flow56gg — مكتب الإيجنت

## نشر تحديث (نفس طريقة Flowgame2)
1. مرة واحدة: السر `KEY_PASS` (كلمة سر `android/release.jks`) في Settings ← Secrets ← Actions، والمستودع Public.
2. Actions ← Android ← Run workflow ← فعّل publish.

لعبة مكتب 3D شركة خدمات بتتوسع، إنت المدير. أسهل طريقة: نزّل `office.html` وافتحو بـ Chrome.

## الذكاء الأوفلاين (Android + Termux)
```
pkg install llama-cpp
llama-server -hf Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M -c 2048
```
أول تشغيل محتاج نت. بعدها في اللعبة: الكمبيوتر ← الذكاء ← فعّل واختبر.
الخطوات دي لسه ما اتجربت على تلفون.

من غير الموديل، الموظفين شغالين بعقل بسيط بيفهم أوامر محددة. التداول بقروش وهمية.

## الملفات
- `js/` اللعبة مقسمة: الحالة، الصوت، السوق، العقل، المحادثة، الكمبيوتر، الزيارات، 3D
- `js/nlu.js` و `js/model.js`: مصنف فهم الأوامر (أوفلاين)
- `training/dataset.jsonl`: 5000 جملة مولّدة وأجوبتها
- إعادة التدريب: `node training/generate.js && node training/train.js`
- بعد أي تعديل: `node training/build.js` بيعمل `office.html`
