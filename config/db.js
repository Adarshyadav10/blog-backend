import mongoose from 'mongoose';

const connectDB = async () => {

    const res = await mongoose.connect("mongodb://localhost:27017/blog-mern" )
    if (res) {
        console.log("MongoDB connected successfully")
    }  
    else {
        console.log("MongoDB connection failed")
    }

}
export default connectDB;