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
     // ⚠️ DO NOT add `index: { expires: 0 }` here.
     // A MongoDB TTL index deletes the ENTIRE document after the date,
     // regardless of isVerified — causing verified accounts to be deleted.
     // Cleanup is handled by the setTimeout in regiter.js which checks isVerified first.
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