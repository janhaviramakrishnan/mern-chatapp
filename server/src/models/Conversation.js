import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["dm", "group"], required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    name: { type: String },
    avatarUrl: { type: String },
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
  },
  { timestamps: true }
);

export default mongoose.model("Conversation", ConversationSchema);
