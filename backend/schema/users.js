import mongoose from "mongoose";

const userScheme = new mongoose.Schema({
    role: {
       type: String,
       required: true,
       default: "user"
    },
    firstname: {
       type: String,
       required: true
    },
    lastname: {
       type: String,
       required: true
    },
    email: {
       type: String,
       required: true
    },
    phone: {
       type: Number,
       required: true
    },
    nationallD: {
       type: Number,
       required: true
    },
    password: {
       type: String,
       required: true  
    },
     verifyCode: {
      type: String,
      required: false,
      minlength: 6,
      maxlength: 6
     },
    verifyCodeExpiresAt: {
     type: Date,
     required: false,
     index: { expires: 0 }
    },
    verifyAttempts: {
      type: Number,
      default: 0
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    agreeTerms:{
      type: Boolean,
      required: false,
      default: false 
    }
})

const User = mongoose.model("User", userScheme)
export default User