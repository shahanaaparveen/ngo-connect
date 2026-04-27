import mongoose from 'mongoose';

const surveySchema = new mongoose.Schema({
  area: { type: String, required: true, trim: true },
  date: { type: String, required: true },
  status: {
    type: String,
    enum: ['Draft', 'Ready', 'Published', 'Completed', 'Pending'],
    default: 'Draft'
  },
  location: {
    state: String, district: String, city: String, village: String, pincode: String
  },
  areaCategory: {
    type: String,
    enum: ['Urban', 'Rural', 'Semi-Urban'],
    default: 'Urban'
  },
  areaNature: {
    type: String,
    enum: ['Residential', 'Industrial', 'Agricultural', 'Coastal', 'Tribal'],
    default: 'Residential'
  },
  characteristics: [{ type: String }],
  volunteerNeeds: [{ type: String }],
  problemType: { type: String, default: '' },
  ongoingIssue: { type: String, default: '' },
  urgency: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
  emergencyStatus: { type: String, enum: ['', 'Ongoing', 'Monitoring', 'Improving', 'Solved'], default: '' },
  questions: [{
    id: { type: Number },
    text: { type: String, required: true },
    options: [{ type: String }]
  }],
  // Each response is one user's submission
  // answers stored as plain object: { "questionMongoId": "selectedOption" }
  responses: [{
    submittedAt: { type: Date, default: Date.now },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} }
  }],
  createdAt: { type: Date, default: Date.now },
  publishedAt: { type: Date },
  updatedAt: { type: Date, default: Date.now }
});

surveySchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Survey', surveySchema);
