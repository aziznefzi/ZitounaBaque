import mongoose from "mongoose";

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGOOSE_URL, {
            serverSelectionTimeoutMS: 10000, // 10s timeout if MongoDB Atlas is unreachable
        })
        console.log("MongoDb Connected Successfully")
    } catch(err) {
        console.error("MongoDB Connection Error:", err.message)
        process.exit(1)
    }
}

export default connectDb;