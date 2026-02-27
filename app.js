const express = require("express");
const bodyParser = require("body-parser");
const ejs = require("ejs");
const session = require("express-session"); //
const mysqlStore = require("express-mysql-session")(session); //

// นำเข้าโมดูลต่างๆ
const dbConn = require("./config/db"); 
const listItem = require("./model/listItem");
const UserDB = require("./model/userModel"); //
const Authen = require("./control/authen"); //

const app = express();

app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({extended: true}));
app.use(express.static("public"));

// --- ตั้งค่า Session (Step 8.3) ---
const options = dbConn.config; // ดึง config จากไฟล์ db.js
options.createDatabaseTable = true;
const sessionStore = new mysqlStore(options);

app.use(session({
    store: sessionStore,
    secret: "jklfsodifjsktnwjasdp465dd", //
    resave: true, //
    saveUninitialized: true, //
    cookie: {
        maxAge: 3600000, // 1 ชั่วโมง
        sameSite: true, //
        httpOnly: true, //
        secure: false //
    }
}));

// --- ROUTES ---

// 1. หน้าแรก (GET /): เปลี่ยนให้ไปที่หน้า Login (Step 8.1)
app.get("/", function(req, res) {
    res.render("index"); // render ไฟล์ views/index.ejs
});

// 7. รับข้อมูล Login (POST /login) (Step 8.7)
app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body; // รับค่าจากฟอร์ม
        await Authen.userLogin(req, res, username, password); // ตรวจสอบรหัสผ่าน
        res.redirect('/todos'); // ถ้าผ่าน ให้ไปหน้ารายการ Todo
    } catch (error) {
        // แสดงข้อความผิดพลาดบนหน้า login แทนการส่ง JSON
        res.status(401).render('index', { error: error.message });
    }
});

// 9. หน้า Todo List (GET /todos): ต้องผ่านการ Login ก่อน (Step 8.9)
app.get("/todos", Authen.authentication, async (req, res) => { // ใช้ middleware ตรวจสอบสิทธิ์
    try {
        await listItem.defineInitialItems(); //
        const items = await listItem.getTodoItemsName(); //
        const user = await UserDB.findById(req.session.userId); // ดึงข้อมูลผู้ใช้จาก Session

        res.render('list', { //
            listTitle: "Today", //
            newListItems: items, //
            user: user // ส่งข้อมูล user ไปแสดงผล "Hello, ID" ใน list.ejs
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Database Error");
    }
});

// 11. ออกจากระบบ (GET /logout) (Step 8.11)
app.get("/logout", (req, res) => {
    req.session.destroy((err) => { // ทำลาย Session
        if (err) {
            return res.status(500).json({ message: "Failed to log out." }); //
        }
        res.redirect('/'); // กลับไปหน้า Login
    });
});

// --- ฟังก์ชันจัดการข้อมูลเดิม (ย้ายมาไว้ใต้สิทธิ์การเข้าถึง) ---

app.post("/delete", Authen.authentication, async function(req, res) {
    const deleteItemId = req.body.checkbox;
    if (!deleteItemId) return res.redirect("/todos");

    try {
        await listItem.delete(deleteItemId);
        res.redirect("/todos");
    } catch (err) {
        res.status(500).send("Database Error");
    }
});

app.post("/add", Authen.authentication, async function(req, res) {
    const itemName = req.body.newItem;
    try {
        await listItem.create({ name: itemName });
        res.redirect("/todos");
    } catch (err) {
        res.status(500).send("Database Error");
    }
});

app.listen(3000, function() {
    console.log("Server started on port 3000");
});