export interface Category {
  id: string
  name: string
  slug: string
  illustrationPath?: string
}

export interface CatalogLookupItem {
  id: string
  name: string
  code: string
}

export interface ProductVariant {
  id: string
  formId?: string
  formName: string
  deliveryTypeId?: string
  deliveryTypeName: string
  erpCode?: string
  price: number
  currency: string
  isActive?: boolean
}

export interface ProductCard {
  id: string
  sku: string
  name: string
  description: string
  categoryName: string
  categorySlug: string
  variants: ProductVariant[]
  isActive: boolean
}

export interface AdminProductListItem {
  id: string
  sku: string
  name: string
  description: string
  categoryId: string
  categoryName: string
  baseUnit: string
  erpCode?: string
  variantsCount: number
  minPrice: number
  isActive: boolean
}

export interface AdminProductDetail {
  id: string
  sku: string
  name: string
  description: string
  categoryId: string
  categoryName: string
  baseUnit: string
  erpCode?: string
  isActive: boolean
  variants: Array<Required<Pick<ProductVariant, 'id' | 'formId' | 'formName' | 'deliveryTypeId' | 'deliveryTypeName' | 'price' | 'currency' | 'isActive'>> & Pick<ProductVariant, 'erpCode'>>
}

export interface AdminProductLookups {
  categories: Category[]
  productForms: CatalogLookupItem[]
  deliveryTypes: CatalogLookupItem[]
}

export interface AdminProductVariantInput {
  id?: string
  formId: string
  deliveryTypeId: string
  erpCode?: string
  currency: string
  price: number
  isActive: boolean
}

export interface AdminProductUpsertInput {
  categoryId: string
  sku: string
  name: string
  description?: string
  baseUnit: string
  erpCode?: string
  isActive: boolean
  variants: AdminProductVariantInput[]
}
