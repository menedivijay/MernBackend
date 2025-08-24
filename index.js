const express = require('express')
const mongoose = require("mongoose")
const cors =require('cors')
const bcrypt= require('bcrypt')
const dotenv=require('dotenv')
const nodemailer = require('nodemailer');
const { UserModel, EmployeeModel } = require('./module/User')


dotenv.config();
const app=express();
app.use(express.json());
app.use(cors()); 

mongoose.connect(process.env.MONGO_URL)
     .then(()=>console.log("Connected to MongoDB"))
     .catch((err)=>console.log("Failed to connect to MongoDB", err))

app.listen(process.env.PORT,()=>
    {
        console.log(`Server is running on Port ${process.env.PORT}`)
    }
) 

const transporter = nodemailer.createTransport({
  service: 'gmail', // e.g., Gmail; adjust as needed
  auth: {
    user: process.env.EMAIL_USER, // Your email address
    pass: process.env.EMAIL_PASS  // Your email password or app password
  }
});

app.post('/Signup', async (req,res)=>{
    try{
        const{name,email,password,userType}=req.body; 
        console.log(name+" "+email+" "+password)
        const existingUser = await UserModel.findOne({ email });
        console.log(existingUser)
        if(existingUser){
            return res.status(400).json({ error: "Email already exists"});
        }
        const hashedPassword =await bcrypt.hash(password,10);
        const newUser = new UserModel({name, email, password: hashedPassword,userType}); 
        const savedUser = await newUser.save();
        
        // Send Welcome Email
        const mailOptions = {
             from: process.env.EMAIL_USER,
             to: email,
             subject: 'Welcome to Our Company!',
             text: `Hi ${name},\n\nThank you for signing up!\n\nBest regards,\nVijay IT Solutions Pvt Limited\nPhn:+1-282-2822-2-09`
             // You can also use 'html' property for HTML emails
          };

         transporter.sendMail(mailOptions, (error, info) => {
           if (error) {
              console.error('Error sending email:', error);
              // Optionally, you can still return success, or return a warning
           } else {
               console.log('Welcome email sent:', info.response);
           }
        });


        res.status(201).json(savedUser);
    }
    catch (error){
        res.status(500).json({error: error.message});
    }
});

app.post('/Login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(401).json({ error: "No record found" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Password does not match" });
    }

    // Success
    res.json({
      _id: user._id,
      userType: user.userType,
      name: user.name,
      email: user.email,
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Add employee (Only Admins)
app.post('/add-employee', async (req, res) => {
  try {
    const { name, email, department, adminId } = req.body;
    
    const admin = await UserModel.findById(adminId);
    if (!admin || admin.userType !== "Admin") {
      return res.status(403).json({ error: "Unauthorized" });
    }

    const employee = new EmployeeModel({ name, email, department, adminId });
    await employee.save();
    res.status(201).json(employee);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//fetching data
app.get('/employees/:adminId', async (req, res) => {
  try {
    const { adminId } = req.params;

    const employees = await EmployeeModel.find({ adminId });
    res.status(200).json(employees);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//editing employee
app.get('/edituser/:id',(req,res)=>
{
    const id= req.params.id
    EmployeeModel.findById({_id:id})
    .then(users=>res.json(users))
    .catch(err=>res.json(err))
})

//updating employee
app.put('/updateuser/:id',(req,res)=>
{
    const id= req.params.id
    EmployeeModel.findByIdAndUpdate({_id:id},{name:req.body.name, email:req.body.email,})
    .then(users=>res.json(users))
    .catch(err=>res.json(err))
}) 


//deleting record
app.delete('/delete/:id', async (req, res) => {
  const id = req.params.id;
  try {
    await EmployeeModel.findByIdAndDelete(id);
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
