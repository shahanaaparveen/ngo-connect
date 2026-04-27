import mongoose from 'mongoose';

const volunteerApplicationSchema = new mongoose.Schema({
  volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  surveyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Survey', required: true },
  sector: { type: String, required: true },
  category: { type: String, required: true },
  // Snapshot of volunteer profile at time of interest
  volunteerName: String,
  volunteerEmail: String,
  volunteerPhone: String,
  volunteerProfile: { type: mongoose.Schema.Types.Mixed },
  status: { type: String, enum: ['Interested', 'Approved', 'Rejected'], default: 'Interested' },
  appliedAt: { type: Date, default: Date.now },
});

export default mongoose.model('VolunteerApplication', volunteerApplicationSchema);
