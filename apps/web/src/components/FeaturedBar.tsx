import { Link } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";
import { mockProducts } from "@/data/mockData";
import { getProductUrlBySellerAndTitle } from "@/lib/utils";

export const FeaturedBar = () => {
  const featuredProducts = mockProducts.slice(0, 8);

  return (
    <div className="fixed top-16 left-1/4 right-1/4 z-40 border-b bg-gradient-to-b from-muted/40 to-muted/20 backdrop-blur supports-[backdrop-filter]:bg-card/95">
      <div className="px-4 py-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm font-bold text-foreground uppercase tracking-wide">Featured & Recommended</span>
        </div>
        <ScrollArea className="w-full">
          <div className="flex gap-4 pb-2">
             {featuredProducts.map((product) => {
               const sellerUsername = typeof product.seller === 'object' ? product.seller.username : product.seller;
               return (
                 <Link
                   key={product.id}
                   to={getProductUrlBySellerAndTitle(sellerUsername, product.title, parseInt(product.id))}
                   className="group relative overflow-hidden rounded-lg bg-card shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.03] flex-shrink-0 w-[280px]"
                 >
                {/* Image */}
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  {product.discount && (
                    <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-3 py-1 rounded-md text-sm font-bold shadow-lg">
                      -{product.discount}%
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                  
                  {/* Bottom Info Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-sm font-bold text-white mb-1 line-clamp-1">
                      {product.title}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        {product.discount && (
                          <span className="text-xs text-white/70 line-through">
                            ${(product.price * (1 + product.discount / 100)).toFixed(2)}
                          </span>
                        )}
                        <span className="text-xl font-bold text-white">${product.price}</span>
                      </div>
                      {product.sellerRating && (
                        <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-md backdrop-blur-sm">
                          <span className="text-yellow-400 text-sm">★</span>
                          <span className="text-white text-sm font-medium">{product.sellerRating}</span>
                        </div>
                      )}
                    </div>
                  </div>
                 </div>
               </Link>
               );
             })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
