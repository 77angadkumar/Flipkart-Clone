import bcrypt from "bcryptjs";
import mongoose, { HydratedDocument, InferSchemaType } from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: "India" },
    isDefault: { type: Boolean, default: false }
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, select: false },
    avatar: String,
    googleId: String,
    role: { type: String, enum: ["user", "admin"], default: "user" },
    phone: String,
    addresses: [addressSchema],
    savedPaymentMethods: [
      {
        label: String,
        provider: { type: String, enum: ["card", "upi", "wallet", "cod"], default: "card" },
        last4: String,
        brand: String,
        isDefault: { type: Boolean, default: false }
      }
    ],
    recentlyViewed: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    passwordResetToken: String,
    passwordResetExpires: Date
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function (candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

type UserShape = InferSchemaType<typeof userSchema>;

export type IUser = HydratedDocument<UserShape> & {
  comparePassword(candidate: string): Promise<boolean>;
};

export const User = mongoose.model("User", userSchema);
