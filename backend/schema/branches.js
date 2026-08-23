import mongoose from "mongoose"

const branchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    manager: { type: String, required: true },
    phone: { type: String, default: "+216 71 000 000" },
    address: { type: String, default: "Av. Habib Bourguiba" },
    city: { type: String, default: "Tunis" },
    lat: { type: Number, default: 36.8002 },
    lng: { type: Number, default: 10.1865 },
    hours: { type: String, default: "08:00 - 16:30" },
    agents: { type: Number, default: 8 },
    appointments: { type: Number, default: 30 },
    status: {
      type: String,
      enum: ["operational", "open", "closed", "maintenance"],
      default: "operational",
    },
  },
  { timestamps: true }
)

const Branch = mongoose.models.Branch || mongoose.model("Branch", branchSchema)
export default Branch
