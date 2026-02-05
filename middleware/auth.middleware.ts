import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { verifyToken } from "@clerk/backend";
import Admin, { IAdmin } from "../models/admin.model";

// Extend Express Request to include admin as a full Mongoose document
export interface AuthRequest extends Request {
  admin?: IAdmin; // full Mongoose document
  userId?: string; // Clerk user ID
}

// Define decoded JWT structure
interface DecodedToken extends JwtPayload {
  id: string;
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({ message: "Authorization token missing" });
      return;
    }

    const token = authHeader.split(" ")[1];

    // Try Clerk token first
    try {
      // Verify Clerk session token
      const payload = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY!,
      });

      if (payload && payload.sub) {
        // Token is valid Clerk token
        req.userId = payload.sub; // Clerk user ID
        
        // Find or create Admin based on Clerk user ID
        let admin = await Admin.findOne({ clerkUserId: payload.sub });
        
        if (!admin) {
          // Create a new admin with Clerk user info
          const email = (payload as any).email || `${payload.sub}@clerk.user`;
          const name = (payload as any).name || (payload as any).firstName || "Agent";
          const tenantId = `tenant_${payload.sub.substring(0, 10)}_${Date.now()}`;
          
          admin = await Admin.create({
            clerkUserId: payload.sub,
            name: name,
            email: email,
            password: "clerk-auth", // Placeholder since we use Clerk
            tenantId: tenantId,
          });
          
          console.log(`✅ Created new admin for Clerk user: ${payload.sub}`);
        }
        
        req.admin = admin;
        next();
        return;
      }
    } catch (clerkError: any) {
      // Not a Clerk token or invalid, silently try legacy JWT
      // Don't log error unless in debug mode
    }

    // Fallback to legacy JWT validation
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }

    // Use HS256 algorithm explicitly
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] }) as DecodedToken;

    // Fetch admin as full Mongoose document (no .lean())
    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      res.status(404).json({ message: "Admin not found" });
      return;
    }

    // Attach full Mongoose document
    req.admin = admin;

    next();
  } catch (error: any) {
    console.error("Auth middleware error:", error.message);

    if (error.name === "TokenExpiredError") {
      res
        .status(401)
        .json({ message: "Token has expired, please log in again" });
    } else if (error.name === "JsonWebTokenError") {
      res.status(401).json({ message: "Invalid token" });
    } else {
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }
};
