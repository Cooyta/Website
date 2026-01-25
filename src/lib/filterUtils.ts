// Filter utilities and initial state

export interface FilterState {
  conditions: string[]
  priceRange: [number, number]
  minRating: number | null
  availability: string[]
  sellerType: string[]
  shipping: string[]
  brands: string[]
}

export const initialFilters: FilterState = {
  conditions: [],
  priceRange: [0, 1000],
  minRating: null,
  availability: [],
  sellerType: [],
  shipping: [],
  brands: []
}
