# 🤖 Chatbot Application — Setup Guide
### Sree Infinity Tech | Evaluation Task

---

## 📁 Project Folder Structure

```
chatbot-app/
├── backend/
│   ├── db.php           ← Database connection
│   ├── login.php        ← Login API
│   ├── logout.php       ← Logout API
│   └── questions.php    ← Questions & answers API
├── database/
│   └── chatbot_db.sql   ← Run this in phpMyAdmin
├── frontend/
│   ├── css/
│   │   └── style.css    ← All styles
│   ├── js/
│   │   └── app.js       ← All JavaScript logic
│   └── index.html       ← Main HTML page
└── README.md
```

---

## ⚙️ STEP-BY-STEP SETUP GUIDE

### STEP 1 — Install XAMPP
1. Download XAMPP from: https://www.apachefriends.org
2. Install it (default path: `C:\xampp` on Windows)
3. Open **XAMPP Control Panel**
4. Click **Start** next to **Apache**
5. Click **Start** next to **MySQL**
6. Both should show green ✅

---

### STEP 2 — Copy Project to XAMPP

1. Open File Explorer → go to `C:\xampp\htdocs\`
2. Create a new folder called `chatbot-app`
3. Copy **all files** from this project into `C:\xampp\htdocs\chatbot-app\`

Your final path should look like:
```
C:\xampp\htdocs\chatbot-app\
├── backend\
├── database\
├── frontend\
└── README.md
```

---

### STEP 3 — Create the Database

1. Open your browser → go to: **http://localhost/phpmyadmin**
2. Click **"New"** in the left sidebar
3. Type database name: `chatbot_db` → click **Create**
4. Click on **chatbot_db** in the left sidebar
5. Click the **"Import"** tab at the top
6. Click **"Choose File"** → select `database/chatbot_db.sql`
7. Scroll down → click **"Go"**
8. You should see **"Import has been successfully finished"** ✅

---

### STEP 4 — Run the App

Open your browser and go to:
```
http://localhost/chatbot-app/frontend/index.html
```

---

### STEP 5 — Login

Use the demo account:
- **Username:** `kavin`
- **Password:** `kavin123`

---

## 🔐 How Authentication Works

- Passwords are stored as **bcrypt hashes** (never plain text)
- On login, PHP verifies the password using `password_verify()`
- Session is created on successful login
- Logout destroys the session

---

## 🗄️ Database Tables

| Table        | Purpose                              |
|-------------|---------------------------------------|
| `users`     | Stores login credentials (hashed pw) |
| `questions` | Stores Q&A pairs with visibility flag |
| `chat_logs` | Tracks which user clicked which Q     |

`is_visible` in `questions`:
- `1` = shown in the **initial 5 questions**
- `2` = shown after clicking **"Show More"**

---

## ➕ Adding New Users

Open phpMyAdmin → chatbot_db → users → Insert tab.

To generate a bcrypt hash for a new password, run this PHP snippet in a file:
```php
<?php
echo password_hash('your_password_here', PASSWORD_BCRYPT);
?>
```
Then paste the output into the `password` field.

---

## 🧰 Tech Stack

| Layer    | Technology               |
|----------|--------------------------|
| Frontend | HTML, CSS, JavaScript    |
| Backend  | PHP (PDO)                |
| Database | MySQL (via XAMPP)        |
| Server   | Apache (via XAMPP)       |

---

## ✅ Functional Checklist

- [x] User login with username & password
- [x] Bcrypt password hashing
- [x] 5 predefined questions on load
- [x] Click question → see predefined answer
- [x] Show More → 4 additional questions appear
- [x] Chat logging in database
- [x] Logout clears session
- [x] Typing animation before answer
- [x] Mobile responsive design
