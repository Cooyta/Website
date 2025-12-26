import { ProductForm } from '@/components/ProductForm';

const NewProduct = () => {
  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Add New Product</h1>
      <ProductForm />
    </div>
  );
};

export default NewProduct;
