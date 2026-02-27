const BaseSQLModel = require("./baseSQLModel");

class UserModel extends BaseSQLModel {
  constructor() {
    super("users"); // ระบุชื่อตารางเป็น 'users'
  }
}

const UserDB = new UserModel();
module.exports = UserDB; //