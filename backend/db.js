import mongoose from "mongoose";

const connectDb = async () => {
    try{
        await mongoose.connect(process.env.MONGOOSE_URL)
        console.log("MongoDb Connected Seccessfuly")
    }catch(err){
        console.error("MongoDB Connection Error:", err.message)
        process.exit(1)
    }
}

export default connectDb;