# Лабораторна робота №6: Хмарна інфраструктура мобільних застосунків: Firebase та Firestore

## 📝 Опис

Був розроблений мобільний застосунок із авторизацією та профілем користувача на базі **Expo Router**, **Firebase Authentication** та **Cloud
Firestore**.

Застосунок забезпечує повний цикл керування обліковим записом та збереження персональних даних користувача у хмарній базі даних `users/{uid}` із
захистом доступу як у клієнтському коді, так і через Firestore Security Rules.

### Основні можливості

- **Коренева конфігурація та захищена навігація:** `SafeAreaProvider` та `AuthProvider` у `app/_layout.jsx`; розділення маршрутів на групи `(auth)` та
  `(app)` із автоматичним перенаправленням через `<Redirect />` у `_layout.jsx`. На екранах використано `SafeAreaView` із
  `react-native-safe-area-context` для захисту від вирізів і системних панелей.
- **Авторизація (`app/(auth)/`):**
  - реєстрація нового користувача за email і паролем (`createUserWithEmailAndPassword`);
  - вхід існуючого користувача (`signInWithEmailAndPassword`);
  - збереження сесії між запусками застосунку через `AsyncStorage` (`initializeAuth` + `getReactNativePersistence`);
  - відновлення пароля через лист на email (`sendPasswordResetEmail`).
- **Профіль користувача (`app/(app)/profile.jsx`):**
  - заповнення та редагування персональних даних: **ім'я, вік, місто**;
  - збереження у Cloud Firestore в колекції `users` (документ із ID `uid` користувача) через `setDoc` / `updateDoc` та завантаження через `getDoc`;
  - вихід із системи (`signOut`) з підтвердженням через `Alert.alert()`.
- **Видалення облікового запису:**
  - підтвердження через нативний діалог `Alert.alert()`;
  - повторна автентифікація паролем (`reauthenticateWithCredential`) перед видаленням;
  - видалення документа користувача в колекції `users` (`deleteDoc`) та видалення акаунту (`deleteUser`).
- **Захист доступу:** перевірка `auth.currentUser.uid === uid` у `src/services/userService.js` та правила безпеки у Firestore Security Rules
  (`firestore.rules`).

---

## 🚀 Інструкція із запуску

1. **Клонуйте репозиторій:**

```bash
git clone https://github.com/VanyaBond/MobileLabsRN2026
```

2. **Перейдіть до директорії проєкту:**

```bash
cd MobileLabsRN2026/lab6
```

3. **Встановіть залежності проєкту:**

```bash
npm install --legacy-peer-deps
```

4. **Налаштуйте Firebase:**
   - Створіть проєкт у Firebase Console, увімкніть **Authentication → Email/Password** та створіть **Cloud Firestore**.
   - Додайте Web-застосунок у налаштуваннях проєкту Firebase та вставте отриманий `firebaseConfig` у `src/firebase.js` (або задайте змінні
     `EXPO_PUBLIC_FIREBASE_*` у файлі `.env`).
   - Вставте правила з `firestore.rules` у вкладку **Rules** вашої бази Cloud Firestore.

5. **Запустіть сервер розробки:**

```bash
npx expo start --clear
```

6. **Запустіть додаток:** Відскануйте QR-код через застосунок **Expo Go** на телефоні або натисніть `a` для емулятора Android.

### Як створювався проєкт

```bash
npx create-expo-app@latest lab6
cd lab6
npm run reset-project
npx expo install firebase @react-native-async-storage/async-storage react-native-safe-area-context
```

---

## 🔒 Правила безпеки Firestore (`firestore.rules`)

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

---

## 📱 Скріншоти застосунку

|      Вхід / Реєстрація       |             Скидання пароля             |       Профіль користувача        |
| :--------------------------: | :-------------------------------------: | :------------------------------: |
| ![Login](./assets/login.jpg) | ![Forgot Password](./assets/forgot.jpg) | ![Profile](./assets/profile.jpg) |

|        Редагування профілю         |       Підтвердження видалення        |    Повторна автентифікація     |
| :--------------------------------: | :----------------------------------: | :----------------------------: |
| ![Edit Profile](./assets/edit.jpg) | ![Delete Alert](./assets/delete.jpg) | ![Reauth](./assets/reauth.jpg) |

---

## 📂 Структура проєкту

```
lab6/
├── app/
│   ├── (auth)/
│   │   ├── _layout.jsx         захист маршрутів автентифікації Redirect
│   │   ├── login.jsx           екран входу
│   │   ├── register.jsx        екран реєстрації
│   │   └── forgot-password.jsx екран скидання пароля
│   ├── (app)/
│   │   ├── _layout.jsx         захист приватних маршрутів Redirect
│   │   └── profile.jsx         екран профілю, редагування та видалення акаунту
│   ├── _layout.jsx             кореневий layout, SafeAreaProvider + AuthProvider
│   └── index.jsx               початкове перенаправлення за станом авторизації
├── src/
│   ├── context/
│   │   └── AuthContext.jsx     контекст авторизації та робота з Firebase Auth
│   ├── services/
│   │   └── userService.js      CRUD для колекції users із перевіркою uid
│   ├── firebase.js             ініціалізація Firebase, Auth (AsyncStorage) та Firestore
│   └── theme.js                кольорова палітра
├── firestore.rules             правила безпеки Cloud Firestore
├── app.json
├── package.json
└── README.md
```

---

## 🔍 Контрольні запитання

1. **Якими методами Firebase Authentication реєструють користувача, виконують вхід, вихід і скидання пароля? Як застосунок дізнається про зміну стану
   авторизації (`onAuthStateChanged`)?**
   - **Реєстрація:** `createUserWithEmailAndPassword(auth, email, password)`.
   - **Вхід:** `signInWithEmailAndPassword(auth, email, password)`.
   - **Вихід:** `signOut(auth)`.
   - **Скидання пароля:** `sendPasswordResetEmail(auth, email)`.
   - **Повторна автентифікація та видалення:** `reauthenticateWithCredential(user, credential)` та `deleteUser(user)`.
   - **Відстеження стану авторизації:** функція `onAuthStateChanged(auth, callback)` реєструє observer, який спрацьовує одразу після ініціалізації
     сесії зокрема після відновлення з `AsyncStorage` та при кожному вході, виході чи видаленні акаунту, передаючи об'єкт поточного користувача `User`
     або `null`.

2. **Як у Cloud Firestore організовано дані (колекції, документи, поля) і якими методами створюють, читають, оновлюють та видаляють документ
   (`setDoc`, `getDoc`, `updateDoc`, `deleteDoc`)?**
   - **Структура даних:** Cloud Firestore — це документо-орієнтована NoSQL база даних. Дані організовані у **колекції** ті ж `users`, які містять
     **документи** з унікальними ідентифікаторами у нашому випадку `uid` користувача. Кожен документ складається з набору **полів** у форматі
     «ключ–значення» `name`, `age`, `city`, `email`, `updatedAt`
   - **Методи роботи з документом:**
     - `setDoc(docRef, data)` створює новий документ із заданим ID або повністю перезаписує існуючий із `{ merge: true }` оновлює частково
     - `getDoc(docRef)` зчитує одного документа;
     - `updateDoc(docRef, data)` оновлює окремі поля існуючого документа без перезапису всього документа;
     - `deleteDoc(docRef)` видаляє документ із колекції.

3. **Як написати правило Firestore Security Rules, щоб користувач міг читати й змінювати лише свій документ `users/{uid}`? Чому перевірки лише в
   клієнтському коді недостатньо?**
   - **Правило безпеки:**
     ```javascript
     match /users/{uid} {
       allow read, write: if request.auth != null && request.auth.uid == uid;
     }
     ```
     Воно перевіряє на сервері Firebase, що запит надійшов від автентифікованого користувача (`request.auth != null`) і що його `uid` точно збігається
     з ідентифікатором документа `{uid}`.
   - **Чому клієнтської перевірки недостатньо:** код мобільного або веб-застосунку виконується на пристрої користувача, тому зловмисник може
     декомпілювати застосунок, отримати публічний `firebaseConfig` наш `apiKey` та `projectId` і надсилати прямі HTTP/REST-запити до Firestore API в
     обхід інтерфейсу та клієнтської логіки. Без серверних Security Rules сторонні особи зможуть читати, змінювати або видаляти чужі дані.

---

## 🏁 Висновок

У ході лабораторної роботи №6 розроблено мобільний застосунок з авторизацією та персональним профілем на базі Expo Router, Firebase Authentication і
Cloud Firestore. Реалізовано збереження сесії між запусками через `AsyncStorage` (`getReactNativePersistence`), централізований `AuthContext`,
захищену маршрутизацію через групи `(auth)` і `(app)` із `<Redirect />`, CRUD-операції з документом `users/{uid}`, відновлення пароля та видалення
акаунту з повторною автентифікацією. Доступ до даних захищено як на рівні клієнта, так і через Firestore Security Rules.
