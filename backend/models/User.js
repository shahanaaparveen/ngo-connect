import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user', 'volunteer'], default: 'user' },
  phone: { type: String, trim: true },
  organization: { type: String, trim: true },
  age: { type: String },
  gender: { type: String },
  skills: { type: String, trim: true },
  availability: { type: String, trim: true },
  location: {
    state: String, district: String, city: String, village: String, pincode: String
  },
  assignedSurveys: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Survey' }],
  completedSurveys: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Survey' }],
  isProfileComplete: { type: Boolean, default: false },
  volunteerProfile: {
    age: String,
    gender: String,
    state: String,
    district: String,
    city: String,
    pincode: String,
    qualification: String,
    fieldOfStudy: String,
    currentStatus: String,
    skills: [String],
    interestedSectors: [String],
    availableDays: String,
    availableTime: String,
    willingToTravel: String,
    maxTravelDistance: String,
    emergencyVolunteer: String,
    trainedInDisaster: String,
    volunteeredBefore: String,
    prevOrganization: String,
    prevWorkType: String,
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

userSchema.pre('save', function (next) { this.updatedAt = Date.now(); next(); });

export default mongoose.model('User', userSchema);
