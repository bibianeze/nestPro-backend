import { Request, Response } from "express";
import Property from "../models/Property";

// Extend Express Request to include user
import { AuthRequest } from "../types/index";

// ── Get All Properties (with filter + pagination) ───────
export const getProperties = async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      location,
      propertyType,
      listingStatus,
      bedrooms,
      minPrice,
      maxPrice,
      sortBy,
      page = "1",
      limit = "9",
    } = req.query;

    const filter: Record<string, any> = {};

    if (location) {
      filter.$or = [
        { "location.city": { $regex: location, $options: "i" } },
        { "location.state": { $regex: location, $options: "i" } },
      ];
    }

    if (propertyType) filter.propertyType = propertyType;
    if (listingStatus) filter.listingStatus = listingStatus;
    if (bedrooms) filter["details.bedrooms"] = Number(bedrooms);

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    filter.listingStatus = filter.listingStatus || { $in: ["For Sale", "For Rent"] };

    let sort: Record<string, any> = { createdAt: -1 };
    if (sortBy === "price-low") sort = { price: 1 };
    else if (sortBy === "price-high") sort = { price: -1 };
    else if (sortBy === "newest") sort = { createdAt: -1 };

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const [properties, totalItems] = await Promise.all([
      Property.find(filter).sort(sort).skip(skip).limit(limitNum),
      Property.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limitNum);

    res.json({
      success: true,
      data: properties,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems,
        itemsPerPage: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Get Featured Properties ──────────────────────────────
export const getFeaturedProperties = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const properties = await Property.find({
      isFeatured: true,
      listingStatus: { $in: ["For Sale", "For Rent"] },
    }).limit(6);

    res.json({ success: true, data: properties });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Get Single Property ─────────────────────────────────
export const getPropertyById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      res.status(404).json({ success: false, message: "Property not found" });
      return;
    }

    res.json({ success: true, data: property });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Create Property (Admin) ─────────────────────────────
// Uses AuthRequest so we can access req.user (the logged in admin)
export const createProperty = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const {
      title, description, price, propertyType,
      listingStatus, city, state, fullAddress,
      bedrooms, bathrooms, size, amenities,
      discount, isFeatured, images,
    } = req.body;

    const property = await Property.create({
      title,
      description,
      price: Number(price),
      pricePerSqft: Math.round(Number(price) / Number(size)),
      propertyType,
      listingStatus,
      location: { city, state, fullAddress },
      details: {
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        size: Number(size),
      },
      amenities: amenities || {
        security: false,
        garden: false,
        water: false,
        electricity: false,
        gym: false,
        pool: false,
        parking: false,
        firePlace: false,
      },
      images: images || [],
      discount: discount ? Number(discount) : undefined,
      isFeatured: isFeatured || false,
      agent: {
        name: req.user?.name || "Admin Agent",
        title: "Real Estate Agent",
        phone: "+234 800 000 0000",
      },
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: property,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Update Property (Admin) ─────────────────────────────
export const updateProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      res.status(404).json({ success: false, message: "Property not found" });
      return;
    }

    const {
      title, description, price, propertyType,
      listingStatus, city, state, fullAddress,
      bedrooms, bathrooms, size, amenities,
      discount, isFeatured, images,
    } = req.body;

    if (title) property.title = title;
    if (description) property.description = description;
    if (price) property.price = Number(price);
    if (propertyType) property.propertyType = propertyType;
    if (listingStatus) property.listingStatus = listingStatus;
    if (city || state || fullAddress) {
      property.location = {
        city: city || property.location.city,
        state: state || property.location.state,
        fullAddress: fullAddress || property.location.fullAddress,
      };
    }
    if (bedrooms || bathrooms || size) {
      property.details = {
        bedrooms: Number(bedrooms) || property.details.bedrooms,
        bathrooms: Number(bathrooms) || property.details.bathrooms,
        size: Number(size) || property.details.size,
      };
    }
    if (amenities) property.amenities = amenities;
    if (images) property.images = images;
    if (discount !== undefined) property.discount = Number(discount);
    if (isFeatured !== undefined) property.isFeatured = isFeatured;

    const updated = await property.save();

    res.json({
      success: true,
      message: "Property updated successfully",
      data: updated,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Delete Property (Admin) ─────────────────────────────
export const deleteProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      res.status(404).json({ success: false, message: "Property not found" });
      return;
    }

    await property.deleteOne();

    res.json({ success: true, message: "Property deleted successfully" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};

// ── Get All Properties for Admin (includes drafts) ───────
// Uses AuthRequest because this is an admin-only route
export const getAdminProperties = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { search, listingStatus, page = "1", limit = "8" } = req.query;

    const filter: Record<string, any> = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { "location.city": { $regex: search, $options: "i" } },
      ];
    }

    if (listingStatus && listingStatus !== "all") {
      filter.listingStatus = listingStatus;
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    const [properties, totalItems] = await Promise.all([
      Property.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Property.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limitNum);

    res.json({
      success: true,
      data: properties,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems,
        itemsPerPage: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    res.status(500).json({ success: false, message });
  }
};