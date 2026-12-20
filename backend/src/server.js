require('dotenv').config();
const express=require('express');const mongoose=require('mongoose');const cors=require('cors');const api=require('./routes/api');
const assistant=require('./routes/assistant');
const app=express();app.use(cors({origin:true,credentials:true}));app.use(express.json({limit:'2mb'}));app.use('/api/assistant',assistant);app.use('/api',api);
app.get('/api/health',(req,res)=>res.json({status:'ok',demo:true}));
app.use((err,req,res,next)=>{console.error(err);res.status(err.status||500).json({message:err.message||'Server error'})});
const mongoUri=process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/sanskriti-fete';
mongoose.connect(mongoUri).then(()=>console.log('MongoDB connected')).catch(err=>console.error('MongoDB connection failed:',err.message));
const port=process.env.PORT||5000;app.listen(port,()=>console.log(`Sanskriti Fete API running on http://localhost:${port}`));
