const jwt=require('jsonwebtoken');
exports.requireAuth=(req,res,next)=>{const token=(req.headers.authorization||'').replace(/^Bearer /,'');if(!token)return res.status(401).json({message:'Authentication required'});try{req.user=jwt.verify(token,process.env.JWT_SECRET||'demo-secret');next()}catch{return res.status(401).json({message:'Invalid or expired token'})}};
exports.requireAdmin=(req,res,next)=>req.user?.role==='admin'?next():res.status(403).json({message:'Admin access required'});
