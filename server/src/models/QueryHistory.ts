import mongoose from "mongoose";

const queryHistorySchema = new mongoose.Schema(
  {
    disease: { type: String, required: true },
    query: { type: String, required: true },
    location: { type: String, default: "" },
    expandedQuery: { type: String, required: true },
    answer: { type: String, required: true },
    sources: [
      {
        title: { type: String, required: true },
        source: { type: String, required: true },
        url: { type: String, required: true },
        year: { type: Number, required: true },
      },
    ],
    rawData: [
      {
        id: { type: String, required: true },
        title: { type: String, required: true },
        summary: { type: String, required: true },
        year: { type: Number, required: true },
        source: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
  },
  { timestamps: true },
);

export const QueryHistory = mongoose.model("QueryHistory", queryHistorySchema);
