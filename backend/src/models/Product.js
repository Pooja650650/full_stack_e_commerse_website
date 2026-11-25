const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({name:{type:String,required:true},description:String,price:{type:Number,required:true,min:0},originalPrice:Number,categoryId:{type:mongoose.Schema.Types.ObjectId,ref:'Category'},category:String,images:[String],image:String,stock:{type:Number,required:true,min:0},sizes:[String],colors:[String],rating:{type:Number,default:0},reviews:{type:Number,default:0},isActive:{type:Boolean,default:true}}, {timestamps:true});
module.exports = mongoose.model('Product',productSchema);
