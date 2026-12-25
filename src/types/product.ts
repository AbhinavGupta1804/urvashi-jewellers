export const metalTypes = ['Gold', 'Silver', 'Diamond'] as const
export type MetalType = (typeof metalTypes)[number]

export type Product = {
  id: number
  name: string
  category: string
  description: string
  sku: string
  metal: string
  metalType: MetalType
  netWeight: string
  grossWeight: string
  chainDetails?: string
  pendantDetails?: string
  materials: string[]
  sizes: string[]
  price: number
  originalPrice: number
  images: string[]
  published: boolean
  trending: boolean
  createdAt: number
  updatedAt: number
}

export type ProductInput = {
  name: string
  category: string
  description: string
  sku: string
  metal: string
  metalType: MetalType
  netWeight: string
  grossWeight: string
  chainDetails?: string
  pendantDetails?: string
  materials: string[]
  sizes: string[]
  price: number
  originalPrice: number
  images: string[]
  published: boolean
  trending: boolean
}
