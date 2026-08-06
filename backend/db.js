import mongoose from "mongoose";

const connectDb = async () => {
    try{
        await mongoose.connect(process.env.MONGOOSE_URL)
        console.log("MongoDb Connected Seccessfuly")
    }catch(err){
        console.error(err.message)
        process.emit(1)
    }
}

export default connectDb;