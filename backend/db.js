import mongoose from "mongoose";

const connectDb = async () => {
    try {
        const mongoUri = process.env.MONGOOSE_URL || process.env.MONGO_URI
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000, // 10s timeout if MongoDB Atlas is unreachable
        })
        console.log("MongoDb Connected Successfully")
    } catch(err) {
        console.error("MongoDB Connection Error:", err.message)
        process.exit(1)
    }
}

export default connectDb;