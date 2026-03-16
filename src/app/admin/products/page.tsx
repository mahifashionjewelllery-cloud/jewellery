'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { Product } from '@/types'
import { Button } from '@/components/ui/Button'
import { useToast } from '@/context/ToastContext'

export default function AdminProductsPage() {
    const router = useRouter()
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const { showToast } = useToast()

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            setLoading(true)
            const response = await fetch('/api/admin/products', { cache: 'no-store' })

            if (response.status === 401) {
                router.push('/login')
                return
            }
            if (response.status === 403) {
                router.push('/')
                return
            }

            if (!response.ok) {
                throw new Error('Failed to load products')
            }

            const { items } = await response.json()
            setProducts(items || [])
        } catch (error: any) {
            console.error('Error fetching products:', error)
            showToast('Failed to load products: ' + (error.message || 'Unknown error'), 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                const response = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })

                if (response.status === 401) {
                    router.push('/login')
                    return
                }
                if (response.status === 403) {
                    router.push('/')
                    return
                }

                if (!response.ok) {
                    const body = await response.json().catch(() => ({}))
                    throw new Error(body.error || 'Failed to delete product')
                }

                // Refresh list
                setProducts(products.filter(p => p.id !== id))
                showToast('Product deleted successfully', 'success')
                router.refresh()
            } catch (error: any) {
                console.error('Error deleting product:', error)
                showToast('Failed to delete product: ' + error.message, 'error')
            }
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
                <Link href="/admin/products/new">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" /> Add Product
                    </Button>
                </Link>
            </div>

            {products.length === 0 ? (
                <div className="bg-white shadow rounded-lg p-8 text-center">
                    <p className="text-gray-500 mb-4">No products yet</p>
                    <Link href="/admin/products/new">
                        <Button>
                            <Plus className="h-4 w-4 mr-2" /> Add Your First Product
                        </Button>
                    </Link>
                </div>
            ) : (
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Metal & Purity</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                            <div className="text-sm text-gray-500 truncate max-w-xs">{product.description}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                                            {product.metal_type} ({product.purity})
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {product.weight}g
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {product.stock}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Link href={`/admin/products/${product.id}`} className="text-emerald-600 hover:text-emerald-900 mr-4">
                                                <Edit className="h-4 w-4" />
                                            </Link>
                                            <button
                                                className="text-red-600 hover:text-red-900"
                                                onClick={() => handleDelete(product.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
