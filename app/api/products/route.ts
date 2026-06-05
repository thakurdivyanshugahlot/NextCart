import { db } from "@/db";
import { products } from "@/db/schema";
import { NextResponse } from "next/server";
import { productSchema } from "@/lib/validations/product";
import { verifyAdmin } from "@/lib/auth-cookies";

export async function GET() {
  try {
    const data = await db.select().from(products);

    return NextResponse.json({
      success: true,
      message: "Products fetched successfully",
      data,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // Validate with Zod
    const validation = productSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { title, slug, description, price, stock, image, category } = validation.data;

    const newProduct = await db
      .insert(products)
      .values({
        title,
        slug,
        description,
        price,
        stock,
        image,
        category,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        data: newProduct[0],
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to create product",
      },
      { status: 500 }
    );
  }
}
