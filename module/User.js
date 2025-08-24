const mongoose = require('mongoose')

const EmployeeSchema = new mongoose.Schema({
  name: String,
  email: String,
  department: String,
  adminId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' 
  },
});


const UserSchema= new mongoose.Schema({
    name:String,
    email: { type: String, unique: true },
    password:String,
    userType:String,
})

const UserModel= mongoose.model('User',UserSchema);
const EmployeeModel = mongoose.model("Employee", EmployeeSchema);
module.exports = {UserModel, EmployeeModel};
