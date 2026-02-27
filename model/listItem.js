const BaseSQLModel = require('./baseSQLModel'); // ดึง Base Model มาใช้

class TodoItemsModel extends BaseSQLModel {
    constructor() {
        // ข้อ 2: ระบุชื่อตารางที่เราสร้างไว้ใน MySQL
        super('todoitems'); 
    }

    // ฟังก์ชันสำหรับจัดการข้อมูลเริ่มต้น (ถ้าใน DB ยังว่างอยู่)
    async defineInitialItems() {
        const items = await this.findAll();
        if (items.length === 0) {
            await this.setInitialItems();
            return await this.findAll();
        }
        return items;
    }

    // ฟังก์ชันเพิ่มข้อมูลเริ่มต้น 3 รายการ
    async setInitialItems() {
        const initialItems = [
            { name: "Welcome to your todolist!" },
            { name: "Hit the + button to add a new item." },
            { name: "<-- Hit this to delete an item." }
        ];
        
        for (const item of initialItems) {
            await this.create(item);
        }
    }

    // ฟังก์ชันดึงเฉพาะชื่อรายการ
    async getTodoItemsName() {
        return await this.findAll();
    }
}

// ข้อ 3: ส่งออก Model เป็นแบบ Instance พร้อมใช้งาน
module.exports = new TodoItemsModel();