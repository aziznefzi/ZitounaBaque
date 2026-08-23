import mongoose from "mongoose"

/**
 * Transaction Sub-Schema
 */
export const transactionSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ["credit", "debit"], required: true },
  description: { type: String, required: true },
  category: { type: String, default: "General" },
  amount: { type: Number, required: true },
  date: { type: String, default: () => new Date().toISOString().split("T")[0] },
})

/**
 * Appointment Sub-Schema
 */
export const appointmentSchema = new mongoose.Schema({
  id: { type: String, required: true },
  client: { type: String, required: true },
  type: { type: String, required: true },
  branch: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, default: "10:00" },
  status: { type: String, enum: ["confirmed", "pending", "cancelled"], default: "pending" },
  agent: { type: String, default: "Unassigned" },
})

/**
 * User Data Details Schema
 */
const userDataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    accountNumber: {
      type: String,
      required: true,
      unique: true,
      default: () => `ZIT-2024-${Math.floor(1000 + Math.random() * 9000)}`,
    },
    balance: {
      type: Number,
      default: 0,
    },
    incomeThisMonth: {
      type: Number,
      default: 0,
    },
    expensesThisMonth: {
      type: Number,
      default: 0,
    },
    activeCards: {
      type: Number,
      default: 0,
    },
    transactions: {
      type: [transactionSchema],
      default: [],
    },
    appointments: {
      type: [appointmentSchema],
      default: [],
    },
  },
  { timestamps: true }
)

const UserData = mongoose.models.UserData || mongoose.model("UserData", userDataSchema)
export default UserData
