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
       type: String,
       required: true
    },
    nationallD: {
       type: String,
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
     index: { expires: 180 },
    },
    verifyAttempts: {
      type: Number,
      default: 0
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    agreeTerms: {
      type: Boolean,
      required: false,
      default: false
    },
    // JWT token embedded in the verification email link (10 min expiry)
    emailVerificationToken: {
      type: String,
      required: false,
    }
})

const User = mongoose.model("User", userScheme)
export default User