import mongoose, { Types } from "mongoose"

const SossionsSchema = new mongoose.Schema({
    userId: {
       type: mongoose.Schema.Types.ObjectId,
       ref: "User",
       required: true 
    },
    deviseID: {
        type: String,
        required: true
    },
    ipAdress: {
        type: String,
        required: true
    },
    refreshToken: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
})

const Sossionss = mongoose.model("Sossion", SossionsSchema);
export default Sossionss;