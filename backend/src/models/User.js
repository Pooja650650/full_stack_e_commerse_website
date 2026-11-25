const mongoose=require('mongoose');
module.exports=mongoose.model('User',new mongoose.Schema({name:String,email:{type:String,unique:true,sparse:true},phone:String,passwordHash:String,role:{type:String,enum:['customer','admin'],default:'customer'}},{timestamps:true}));
