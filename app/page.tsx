"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Heart, ShoppingCart, Search, Plus, Minus, Star, X, Edit, Grid, List } from "lucide-react"

// Sample initial products
const initialProducts = [
  {
    id: 1,
    title: "Samsung 27-inch 4K Monitor",
    description:
      "High-resolution 4K monitor with vibrant colors and crisp display quality, perfect for gaming and professional work.",
    category: "electronics",
    price: 299.99,
    discountPercentage: 15.0,
    rating: 4.7,
    stock: 12,
    tags: ["electronics", "monitor", "4K"],
    brand: "Samsung",
    images: ["/samsung-4k-monitor-front.png", "/samsung-monitor-side.png", "/samsung-monitor-back-ports.png"],
    thumbnail: "/samsung-4k-monitor-front.png",
  },
  {
    id: 2,
    title: "Wireless Bluetooth Headphones",
    description: "High-quality wireless headphones with noise cancellation and premium sound quality.",
    category: "electronics",
    price: 79.99,
    discountPercentage: 15.5,
    rating: 4.7,
    stock: 12,
    tags: ["electronics", "audio"],
    brand: "TechSound",
    images: ["/black-wireless-headphones.png", "/headphones-side-view.png", "/folded-headphones.png"],
    thumbnail: "/black-wireless-headphones.png",
  },
  {
    id: 3,
    title: "Organic Cotton T-Shirt",
    description: "Comfortable and sustainable organic cotton t-shirt in various colors.",
    category: "clothing",
    price: 24.99,
    discountPercentage: 0,
    rating: 4.3,
    stock: 0,
    tags: ["clothing", "organic"],
    brand: "EcoWear",
    images: ["/white-organic-cotton-tshirt.png", "/tshirt-fabric-texture.png", "/colorful-tshirts.png"],
    thumbnail: "/white-organic-cotton-tshirt.png",
  },
]

export default function EcommercePage() {
  const [products, setProducts] = useState(initialProducts)
  const [searchQuery, setSearchQuery] = useState("")
  const [wishlist, setWishlist] = useState<number[]>([])
  const [cart, setCart] = useState<{ [key: number]: number }>({})
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [showCart, setShowCart] = useState(false)
  const [showWishlist, setShowWishlist] = useState(false)
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [wishlistSearch, setWishlistSearch] = useState("")
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [isGridView, setIsGridView] = useState(true)

  // Add product form state
  const [newProduct, setNewProduct] = useState({
    title: "",
    description: "",
    price: "",
    stock: "",
    category: "",
    brand: "",
    images: [""],
    tags: [],
  })

  // Filter products based on search
  const filteredProducts = useMemo(() => {
    return products.filter(
      (product) =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
  }, [products, searchQuery])

  // Filter wishlist products
  const wishlistProducts = useMemo(() => {
    const wishlistItems = products.filter((product) => wishlist.includes(product.id))
    if (!wishlistSearch) return wishlistItems
    return wishlistItems.filter((product) => product.title.toLowerCase().includes(wishlistSearch.toLowerCase()))
  }, [products, wishlist, wishlistSearch])

  // Calculate cart total
  const cartTotal = useMemo(() => {
    return Object.entries(cart).reduce((total, [productId, quantity]) => {
      const product = products.find((p) => p.id === Number.parseInt(productId))
      if (product) {
        const discountedPrice = product.price * (1 - product.discountPercentage / 100)
        return total + discountedPrice * quantity
      }
      return total
    }, 0)
  }, [cart, products])

  const cartItemsCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)

  const toggleWishlist = (productId: number) => {
    setWishlist((prev) => (prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]))
  }

  const addToCart = (productId: number, qty: number) => {
    const product = products.find((p) => p.id === productId)
    if (product && product.stock >= qty) {
      setCart((prev) => ({
        ...prev,
        [productId]: (prev[productId] || 0) + qty,
      }))
    }
  }

  const updateCartQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart((prev) => {
        const newCart = { ...prev }
        delete newCart[productId]
        return newCart
      })
    } else {
      const product = products.find((p) => p.id === productId)
      if (product && newQuantity <= product.stock) {
        setCart((prev) => ({
          ...prev,
          [productId]: newQuantity,
        }))
      }
    }
  }

  const addImageField = () => {
    setNewProduct((prev) => ({
      ...prev,
      images: [...prev.images, ""],
    }))
  }

  const updateImageField = (index: number, value: string) => {
    setNewProduct((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => (i === index ? value : img)),
    }))
  }

  const removeImageField = (index: number) => {
    setNewProduct((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const handleAddProduct = () => {
    if (!newProduct.title || !newProduct.stock) return

    if (editingProduct) {
      // Update existing product
      const updatedProduct = {
        ...editingProduct,
        title: newProduct.title,
        description: newProduct.description,
        price: Number.parseFloat(newProduct.price) || 0,
        stock: Number.parseInt(newProduct.stock) || 0,
        category: newProduct.category,
        brand: newProduct.brand,
        images: newProduct.images.filter((img) => img.trim() !== ""),
        thumbnail: newProduct.images[0] || "/diverse-products-still-life.png",
        tags: newProduct.tags,
      }

      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updatedProduct : p)))
      setEditingProduct(null)
    } else {
      // Add new product
      const product = {
        id: Math.max(...products.map((p) => p.id)) + 1,
        title: newProduct.title,
        description: newProduct.description,
        price: Number.parseFloat(newProduct.price) || 0,
        stock: Number.parseInt(newProduct.stock) || 0,
        category: newProduct.category,
        brand: newProduct.brand,
        images: newProduct.images.filter((img) => img.trim() !== ""),
        thumbnail: newProduct.images[0] || "/diverse-products-still-life.png",
        discountPercentage: 0,
        rating: 0,
        tags: newProduct.tags,
      }

      setProducts((prev) => [...prev, product])
    }

    setNewProduct({
      title: "",
      description: "",
      price: "",
      stock: "",
      category: "",
      brand: "",
      images: [""],
      tags: [],
    })
    setShowAddProduct(false)
  }

  const handleEditProduct = (product: any) => {
    setEditingProduct(product)
    setNewProduct({
      title: product.title,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
      brand: product.brand,
      images: product.images.length > 0 ? product.images : [""],
      tags: product.tags,
    })
    setShowAddProduct(true)
  }

  const handleCloseAddProduct = () => {
    setShowAddProduct(false)
    setEditingProduct(null)
    setNewProduct({
      title: "",
      description: "",
      price: "",
      stock: "",
      category: "",
      brand: "",
      images: [""],
      tags: [],
    })
  }

  const heroRef = useRef<HTMLElement>(null)
  const productsRef = useRef<HTMLDivElement>(null)
  const [animatedElements, setAnimatedElements] = useState<Set<string>>(new Set())

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const elementId = entry.target.getAttribute("data-animate-id")
            if (elementId) {
              setAnimatedElements((prev) => new Set([...prev, elementId]))
            }
          }
        })
      },
      { threshold: 0.1, rootMargin: "50px" },
    )

    // Observe hero section
    if (heroRef.current) {
      heroRef.current.setAttribute("data-animate-id", "hero")
      observer.observe(heroRef.current)
    }

    // Observe products grid
    if (productsRef.current) {
      productsRef.current.setAttribute("data-animate-id", "products")
      observer.observe(productsRef.current)
    }

    // Observe individual product cards
    const productCards = document.querySelectorAll('[data-animate-id^="product-"]')
    productCards.forEach((card) => observer.observe(card))

    return () => observer.disconnect()
  }, [filteredProducts])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Navbar */}
      <nav className="bg-white shadow-lg border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-purple-600">ShopEasy</h1>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a href="#" className="text-gray-700 hover:text-purple-600 transition-colors">
                Home
              </a>
              <a href="#" className="text-gray-700 hover:text-purple-600 transition-colors">
                Products
              </a>
              <a href="#" className="text-gray-700 hover:text-purple-600 transition-colors">
                Categories
              </a>
              <a href="#" className="text-gray-700 hover:text-purple-600 transition-colors">
                About
              </a>
            </div>

            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowWishlist(true)}
                className="relative hover:bg-purple-100"
              >
                <Heart className={`h-5 w-5 ${wishlist.length > 0 ? "fill-red-500 text-red-500" : "text-gray-600"}`} />
                {wishlist.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500">
                    {wishlist.length}
                  </Badge>
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCart(true)}
                className="relative hover:bg-purple-100"
              >
                <ShoppingCart className="h-5 w-5 text-gray-600" />
                {cartItemsCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-purple-600">
                    {cartItemsCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className={`bg-gradient-to-r from-purple-600 to-blue-600 text-white py-20 transition-all duration-1000 ${
          animatedElements.has("hero") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className={`text-4xl md:text-6xl font-bold mb-6 transition-all duration-1000 delay-300 ${
              animatedElements.has("hero") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            Discover Amazing Products
          </h2>
          <p
            className={`text-xl md:text-2xl mb-8 opacity-90 transition-all duration-1000 delay-500 ${
              animatedElements.has("hero") ? "opacity-90 translate-y-0" : "opacity-0 translate-y-10"
            }`}
          >
            Shop the latest trends with unbeatable prices
          </p>
          <Button
            size="lg"
            className={`bg-white text-purple-600 hover:bg-gray-100 transition-all duration-1000 delay-700 ${
              animatedElements.has("hero") ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-10 scale-95"
            }`}
          >
            Shop Now
          </Button>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search and Add Product */}
        <div
          className={`flex flex-col sm:flex-row gap-4 mb-8 transition-all duration-800 ${
            animatedElements.has("products") ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={isGridView ? "default" : "outline"}
              size="icon"
              onClick={() => setIsGridView(true)}
              className={isGridView ? "bg-purple-600 hover:bg-purple-700" : ""}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={!isGridView ? "default" : "outline"}
              size="icon"
              onClick={() => setIsGridView(false)}
              className={!isGridView ? "bg-purple-600 hover:bg-purple-700" : ""}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={() => setShowAddProduct(true)} className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>

        {isGridView ? (
          /* Products Grid */
          <div ref={productsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, index) => (
              <Card
                key={product.id}
                data-animate-id={`product-${product.id}`}
                className={`group hover:shadow-xl transition-all duration-500 border-0 shadow-md pt-0 h-[480px] flex flex-col ${
                  animatedElements.has(`product-${product.id}`)
                    ? "opacity-100 translate-y-0 scale-100"
                    : "opacity-0 translate-y-8 scale-95"
                }`}
                style={{
                  transitionDelay: animatedElements.has("products") ? `${index * 100}ms` : "0ms",
                }}
              >
                <CardHeader className="p-0">
                  <div className="relative">
                    <img
                      src={product.thumbnail || "/placeholder.svg"}
                      alt={product.title}
                      className="w-full h-48 object-cover rounded-t-lg cursor-pointer"
                      onClick={() => {
                        setSelectedProduct(product)
                        setSelectedImageIndex(0)
                        setQuantity(1)
                      }}
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="bg-white/80 hover:bg-white"
                        onClick={() => handleEditProduct(product)}
                      >
                        <Edit className="h-4 w-4 text-gray-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="bg-white/80 hover:bg-white"
                        onClick={() => toggleWishlist(product.id)}
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            wishlist.includes(product.id) ? "fill-red-500 text-red-500" : "text-gray-600"
                          }`}
                        />
                      </Button>
                    </div>
                    {product.stock === 0 && <Badge className="absolute top-2 left-2 bg-red-500">No Stock</Badge>}
                    {product.discountPercentage > 0 && (
                      <Badge className="absolute bottom-2 left-2 bg-orange-500">
                        -{product.discountPercentage.toFixed(0)}%
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-4 flex-1 flex flex-col">
                  <CardTitle className="text-lg mb-2 line-clamp-2 truncate">{product.title}</CardTitle>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2 truncate">{product.description}</p>
                  <div className="flex items-center mb-2">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600 ml-2">({product.rating})</span>
                  </div>
                  <div className="flex items-center justify-between mt-auto">
                    <div>
                      <span className="text-2xl font-bold text-purple-600">
                        ${(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}
                      </span>
                      {product.discountPercentage > 0 && (
                        <span className="text-sm text-gray-500 line-through ml-2">${product.price.toFixed(2)}</span>
                      )}
                    </div>
                    <Badge variant="secondary">{product.stock} left</Badge>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button
                    className="w-full"
                    disabled={product.stock === 0}
                    onClick={() => {
                      setSelectedProduct(product)
                      setSelectedImageIndex(0)
                      setQuantity(1)
                    }}
                  >
                    {product.stock === 0 ? "Out of Stock" : "View Details"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          /* Products List */
          <div ref={productsRef} className="space-y-4">
            {filteredProducts.map((product, index) => (
              <Card
                key={product.id}
                data-animate-id={`product-${product.id}`}
                className={`group hover:shadow-xl transition-all duration-500 border-0 shadow-md ${
                  animatedElements.has(`product-${product.id}`)
                    ? "opacity-100 translate-y-0 scale-100"
                    : "opacity-0 translate-y-8 scale-95"
                }`}
                style={{
                  transitionDelay: animatedElements.has("products") ? `${index * 100}ms` : "0ms",
                }}
              >
                <div className="flex p-4 gap-4">
                  {/* Product Image */}
                  <div className="relative flex-shrink-0">
                    <img
                      src={product.thumbnail || "/placeholder.svg"}
                      alt={product.title}
                      className="w-32 h-32 object-cover rounded-lg cursor-pointer"
                      onClick={() => {
                        setSelectedProduct(product)
                        setSelectedImageIndex(0)
                        setQuantity(1)
                      }}
                    />
                    {product.stock === 0 && <Badge className="absolute top-2 left-2 bg-red-500">No Stock</Badge>}
                    {product.discountPercentage > 0 && (
                      <Badge className="absolute bottom-2 left-2 bg-orange-500">
                        -{product.discountPercentage.toFixed(0)}%
                      </Badge>
                    )}
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle className="text-xl line-clamp-1 truncate">{product.title}</CardTitle>
                      <div className="flex gap-1 ml-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-gray-100"
                          onClick={() => handleEditProduct(product)}
                        >
                          <Edit className="h-4 w-4 text-gray-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-gray-100"
                          onClick={() => toggleWishlist(product.id)}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              wishlist.includes(product.id) ? "fill-red-500 text-red-500" : "text-gray-600"
                            }`}
                          />
                        </Button>
                      </div>
                    </div>

                    <p className="text-gray-600 mb-3 line-clamp-2 truncate">{product.description}</p>

                    <div className="flex items-center mb-3">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600 ml-2">({product.rating})</span>
                      <Badge variant="outline" className="ml-4">
                        {product.category}
                      </Badge>
                      <Badge variant="secondary" className="ml-2">
                        {product.stock} left
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div>
                          <span className="text-2xl font-bold text-purple-600">
                            ${(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}
                          </span>
                          {product.discountPercentage > 0 && (
                            <span className="text-sm text-gray-500 line-through ml-2">${product.price.toFixed(2)}</span>
                          )}
                        </div>
                        <Badge variant="outline">Brand: {product.brand}</Badge>
                      </div>

                      <Button
                        disabled={product.stock === 0}
                        onClick={() => {
                          setSelectedProduct(product)
                          setSelectedImageIndex(0)
                          setQuantity(1)
                        }}
                      >
                        {product.stock === 0 ? "Out of Stock" : "View Details"}
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Dialog */}
      <Dialog open={!!selectedProduct} onOpenChange={() => setSelectedProduct(null)}>
        <DialogContent className="!max-w-[1200px] max-h-[90vh] overflow-y-auto">
          {selectedProduct && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Images */}
              <div>
                <img
                  src={selectedProduct.images[selectedImageIndex] || "/placeholder.svg"}
                  alt={selectedProduct.title}
                  className="w-full h-96 object-cover rounded-lg mb-4"
                />
                <div className="flex gap-2 overflow-x-auto">
                  {selectedProduct.images.map((image: string, index: number) => (
                    <img
                      key={index}
                      src={image || "/placeholder.svg"}
                      alt={`${selectedProduct.title} ${index + 1}`}
                      className={`w-20 h-20 object-cover rounded cursor-pointer border-2 ${
                        selectedImageIndex === index ? "ring-2 ring-purple-500" : ""
                      }`}
                      onClick={() => setSelectedImageIndex(index)}
                    />
                  ))}
                </div>
              </div>

              {/* Details */}
              <div>
                <DialogHeader>
                  <DialogTitle className="text-2xl">{selectedProduct.title}</DialogTitle>
                </DialogHeader>
                <p className="text-gray-600 mb-4">{selectedProduct.description}</p>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center">
                    <span className="text-3xl font-bold text-purple-600">
                      ${(selectedProduct.price * (1 - selectedProduct.discountPercentage / 100)).toFixed(2)}
                    </span>
                    {selectedProduct.discountPercentage > 0 && (
                      <span className="text-lg text-gray-500 line-through ml-3">
                        ${selectedProduct.price.toFixed(2)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < Math.floor(selectedProduct.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-gray-600">({selectedProduct.rating})</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <Badge variant="secondary">Brand: {selectedProduct.brand}</Badge>
                    <Badge variant="outline">Category: {selectedProduct.category}</Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Stock:</span>
                    <Badge className={selectedProduct.stock > 0 ? "bg-green-500" : "bg-red-500"}>
                      {selectedProduct.stock > 0 ? `${selectedProduct.stock} available` : "Out of stock"}
                    </Badge>
                  </div>
                </div>

                {selectedProduct.stock > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Label>Quantity:</Label>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center">{quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setQuantity(Math.min(selectedProduct.stock, quantity + 1))}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      onClick={() => {
                        addToCart(selectedProduct.id, quantity)
                        setSelectedProduct(null)
                      }}
                    >
                      Add to Cart - $
                      {(selectedProduct.price * (1 - selectedProduct.discountPercentage / 100) * quantity).toFixed(2)}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cart Dialog */}
      <Dialog open={showCart} onOpenChange={setShowCart}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Shopping Cart ({cartItemsCount} items)</DialogTitle>
          </DialogHeader>

          {Object.keys(cart).length === 0 ? (
            <div className="text-center py-8">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Your cart is empty</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(cart).map(([productId, quantity]) => {
                const product = products.find((p) => p.id === Number.parseInt(productId))
                if (!product) return null

                const discountedPrice = product.price * (1 - product.discountPercentage / 100)

                return (
                  <div key={productId} className="flex items-center gap-4 p-4 border rounded-lg">
                    <img
                      src={product.thumbnail || "/placeholder.svg"}
                      alt={product.title}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium">{product.title}</h4>
                      <p className="text-sm text-gray-600">${discountedPrice.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => updateCartQuantity(Number.parseInt(productId), quantity - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center">{quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => updateCartQuantity(Number.parseInt(productId), quantity + 1)}
                        disabled={quantity >= product.stock}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(discountedPrice * quantity).toFixed(2)}</p>
                    </div>
                  </div>
                )
              })}

              <div className="border-t pt-4">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span>Total: ${cartTotal.toFixed(2)}</span>
                  <Button size="lg">Checkout</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Wishlist Dialog */}
      <Dialog open={showWishlist} onOpenChange={setShowWishlist}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Wishlist ({wishlist.length} items)</DialogTitle>
          </DialogHeader>

          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search wishlist..."
                value={wishlistSearch}
                onChange={(e) => setWishlistSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {wishlist.length === 0 ? "Your wishlist is empty" : "No items match your search"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {wishlistProducts.map((product) => (
                <div key={product.id} className="flex items-center gap-4 p-4 border rounded-lg">
                  <img
                    src={product.thumbnail || "/placeholder.svg"}
                    alt={product.title}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium">{product.title}</h4>
                    <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
                    <p className="text-lg font-bold text-purple-600">
                      ${(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => toggleWishlist(product.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => {
                        setSelectedProduct(product)
                        setSelectedImageIndex(0)
                        setQuantity(1)
                        setShowWishlist(false)
                      }}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? "Out of Stock" : "View"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Product Dialog */}
      <Dialog open={showAddProduct} onOpenChange={handleCloseAddProduct}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">
                Product Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                value={newProduct.title}
                onChange={(e) => setNewProduct((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={newProduct.description}
                onChange={(e) => setNewProduct((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Enter product description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct((prev) => ({ ...prev, price: e.target.value }))}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">
                  Stock <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="stock"
                  type="number"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct((prev) => ({ ...prev, stock: e.target.value }))}
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct((prev) => ({ ...prev, category: e.target.value }))}
                  placeholder="e.g., electronics, clothing"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">Brand</Label>
                <Input
                  id="brand"
                  value={newProduct.brand}
                  onChange={(e) => setNewProduct((prev) => ({ ...prev, brand: e.target.value }))}
                  placeholder="Brand name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Product Images</Label>
              <div className="space-y-2">
                {newProduct.images.map((image, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={image}
                      onChange={(e) => updateImageField(index, e.target.value)}
                      placeholder={`Image URL ${index + 1}`}
                      className="flex-1"
                    />
                    {newProduct.images.length > 1 && (
                      <Button variant="outline" size="icon" onClick={() => removeImageField(index)}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button variant="outline" onClick={addImageField} className="w-full bg-transparent">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Image URL
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Textarea
                id="tags"
                value={newProduct.tags.join(", ")}
                onChange={(e) =>
                  setNewProduct((prev) => ({
                    ...prev,
                    tags: e.target.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  }))
                }
                placeholder="Enter tags separated by commas"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button variant="outline" onClick={handleCloseAddProduct} className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button onClick={handleAddProduct} className="flex-1" disabled={!newProduct.title || !newProduct.stock}>
                {editingProduct ? "Update Product" : "Add Product"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold text-purple-400 mb-4">ShopEasy</h3>
              <p className="text-gray-300">Your one-stop destination for amazing products at unbeatable prices.</p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Products
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Categories
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    About Us
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Customer Service</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Shipping Info
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Returns
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Follow Us</h4>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Facebook
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Twitter
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-purple-400 transition-colors">
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ShopEasy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
