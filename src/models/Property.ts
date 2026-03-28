import mongoose, { Document, Schema } from "mongoose";

export interface IProperty extends Document {
  title: string;
  description: string;
  price: number;
  pricePerSqft?: number;
  propertyType: "House" | "Apartment" | "Villa" | "Duplex" | "Residential";
  listingStatus: "For Sale" | "For Rent" | "Draft" | "Pending";
  location: {
    city: string;
    state: string;
    fullAddress: string;
    coordinates?: { lat: number; lng: number };
  };
  details: {
    bedrooms: number;
    bathrooms: number;
    size: number;
  };
  amenities: {
    security: boolean;
    garden: boolean;
    water: boolean;
    electricity: boolean;
    gym: boolean;
    pool: boolean;
    parking: boolean;
    firePlace: boolean;
  };
  images: string[];
  discount?: number;
  isFeatured: boolean;
  agent?: {
    name: string;
    title: string;
    phone?: string;
    image?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const propertySchema = new Schema<IProperty>(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, required: [true, "Description is required"] },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    pricePerSqft: { type: Number },
    propertyType: {
      type: String,
      enum: ["House", "Apartment", "Villa", "Duplex", "Residential"],
      required: true,
    },
    listingStatus: {
      type: String,
      enum: ["For Sale", "For Rent", "Draft", "Pending"],
      default: "Draft",
    },
    location: {
      city: { type: String, required: true },
      state: { type: String, required: true },
      fullAddress: { type: String, required: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    details: {
      bedrooms: { type: Number, required: true },
      bathrooms: { type: Number, required: true },
      size: { type: Number, required: true },
    },
    amenities: {
      security: { type: Boolean, default: false },
      garden: { type: Boolean, default: false },
      water: { type: Boolean, default: false },
      electricity: { type: Boolean, default: false },
      gym: { type: Boolean, default: false },
      pool: { type: Boolean, default: false },
      parking: { type: Boolean, default: false },
      firePlace: { type: Boolean, default: false },
    },
    images: [{ type: String }],
    discount: { type: Number, min: 0, max: 100 },
    isFeatured: { type: Boolean, default: false },
    agent: {
      name: String,
      title: String,
      phone: String,
      image: String,
    },
  },
  { timestamps: true }
);

// Indexes for better search performance
propertySchema.index({ "location.city": 1, "location.state": 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ listingStatus: 1 });
propertySchema.index({ price: 1 });

const Property = mongoose.model<IProperty>("Property", propertySchema);
export default Property;