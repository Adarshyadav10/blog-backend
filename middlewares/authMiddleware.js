import jwt from 'jsonwebtoken';
import authModel from '../modles/authModel.js';
import e from 'express';

const checkIsUserAunthenticated = async (req, res, next) => {
    let token;
    const {authorization} = req.headers;
    if (authorization && authorization.startsWith("Bearer")) {
        try {
            token = authorization.split(" ")[1];
            const {userId} = jwt.verify(token, process.env.JWT_SECRET_KEY); 
           
            req.user = await authModel.findById(userId).select("-password") ;
            next();
        } catch (error) {
            return res.status(401).json({message:"Unauthorized user"})
        }
        
    }else {
        return res.status(401).json({message:"Unauthorized user, no token provided"})
    }
};
 export default checkIsUserAunthenticated;  // export default checkIsUserAunthenticated;