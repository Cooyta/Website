import { ProductForm } from '@/components/ProductForm';

const NewProduct = () => {
  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-6">Add New Product</h1>
      <ProductForm />
    </div>
  );
};

export default NewProduct;
