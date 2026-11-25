const mongoose=require('mongoose');
module.exports=mongoose.model('Cart',new mongoose.Schema({userId:{type:mongoose.Schema.Types.Mixed},items:[{productId:{type:mongoose.Schema.Types.ObjectId,ref:'Product'},name:String,image:String,price:Number,quantity:{type:Number,min:1}}],subtotal:{type:Number,default:0}},{timestamps:true}));
