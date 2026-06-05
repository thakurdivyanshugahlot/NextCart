import ProductForm from "@/components/ProductForm";

export default function CreateProductPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Add New Product</h1>
        <p className="text-muted-foreground text-sm">Fill in the details to list a new product in your store.</p>
      </div>
      <ProductForm />
    </div>
  );
}
