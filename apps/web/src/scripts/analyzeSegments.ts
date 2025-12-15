import { categoryTree } from '../data/categoryTree';

// Flatten the category tree to get all segments (deepest level)
export const getAllSegments = () => {
  const segments: string[] = [];

  categoryTree.forEach(category => {
    category.categories.forEach(subcategory => {
      if (subcategory.subcategories) {
        subcategory.subcategories.forEach(segment => {
          if (typeof segment === 'string') {
            segments.push(segment);
          } else if (segment.subcategories) {
            // Handle deeper nesting
            segment.subcategories.forEach(deepSegment => {
              segments.push(typeof deepSegment === 'string' ? deepSegment : deepSegment.name);
            });
          } else {
            segments.push(segment.name);
          }
        });
      }
    });
  });

  return [...new Set(segments)]; // Remove duplicates
};

export const segments = getAllSegments();
console.log('Total segments found:', segments.length);
console.log('Sample segments:', segments.slice(0, 10));;