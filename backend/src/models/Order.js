const mongoose=require('mongoose');
const orderSchema=new mongoose.Schema({orderId:{type:String,required:true,unique:true},customerName:String,phone:String,email:String,shippingAddress:Object,userId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},items:[{productId:mongoose.Schema.Types.ObjectId,name:String,image:String,price:Number,quantity:Number}],subtotal:Number,totalAmount:Number,paymentMethod:String,paymentStatus:String,orderStatus:{type:String,default:'PLACED'},isDemoOrder:{type:Boolean,default:true}},{timestamps:true});
module.exports=mongoose.model('Order',orderSchema);
