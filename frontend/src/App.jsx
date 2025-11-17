import { useState, useEffect } from 'react'
import axios from 'axios'
import { createClient } from '@supabase/supabase-js'
import Login from './Login'
import './index.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://tigwrlzvaoulldlncxcs.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRpZ3dybHp2YW91bGxkbG5jeGNzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjMzNTY1NDUsImV4cCI6MjA3ODkzMjU0NX0.TVyP6IbOrksc7kqsLXLXNFIA5ahsJI8XBcdHp-fonwQ'

// Create Supabase client with auth persistence
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})

function App() {
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [showBillModal, setShowBillModal] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    quantity: 0,
    price: 0,
    sku: '',
    category: '',
    billPhoto: null,
    billPhotoUrl: ''
  })

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user)
        fetchProducts()
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user)
        fetchProducts()
      } else {
        setUser(null)
      }
    })
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/api/products`)
      setProducts(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch products: ' + (err.response?.data?.error || err.message))
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = (userData) => {
    setUser(userData)
    fetchProducts()
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProducts([])
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB')
        return
      }
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file')
        return
      }
      setFormData({ ...formData, billPhoto: file })
      setError(null)
    }
  }

  const uploadBillPhoto = async (file) => {
    if (!file || !user) return null

    try {
      setUploading(true)
      
      // Ensure we have a valid session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !session) {
        throw new Error('You must be logged in to upload files. Please log in again.')
      }

      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${fileExt}`
      
      console.log('Uploading file:', fileName)
      console.log('User session:', session ? 'Active' : 'None')
      
      const { data, error: uploadError } = await supabase.storage
        .from('bill-photos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        console.error('Upload error details:', uploadError)
        // Provide helpful error messages
        if (uploadError.message.includes('Bucket not found') || uploadError.message.includes('not found')) {
          throw new Error('Storage bucket "bill-photos" not found. Please create it in Supabase Dashboard → Storage. See STORAGE_SETUP.md for instructions.')
        }
        if (uploadError.message.includes('row-level security') || uploadError.statusCode === 403) {
          throw new Error('Permission denied. Please check storage policies. The bucket must allow authenticated users to upload. See STORAGE_SETUP.md for policy setup.')
        }
        throw uploadError
      }

      const { data: { publicUrl } } = supabase.storage
        .from('bill-photos')
        .getPublicUrl(data.path)

      return publicUrl
    } catch (err) {
      console.error('Upload error:', err)
      throw err
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setError(null)
      setSuccess(null)

      let billPhotoUrl = formData.billPhotoUrl

      // Upload bill photo if a new one is selected
      if (formData.billPhoto) {
        billPhotoUrl = await uploadBillPhoto(formData.billPhoto)
      }

      // If billPhotoUrl is empty string, set to null to remove it
      if (billPhotoUrl === '') {
        billPhotoUrl = null
      }

      const productData = {
        ...formData,
        bill_photo_url: billPhotoUrl,
        billPhoto: undefined // Don't send file object
      }

      if (editingProduct) {
        await axios.put(`${API_URL}/api/products/${editingProduct.id}`, productData)
        setSuccess('Product updated successfully!')
      } else {
        await axios.post(`${API_URL}/api/products`, productData)
        setSuccess('Product added successfully!')
      }

      setShowModal(false)
      resetForm()
      fetchProducts()
    } catch (err) {
      setError('Failed to save product: ' + (err.response?.data?.error || err.message))
    }
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name || '',
      description: product.description || '',
      quantity: product.quantity || 0,
      price: product.price || 0,
      sku: product.sku || '',
      category: product.category || '',
      billPhoto: null,
      billPhotoUrl: product.bill_photo_url || ''
    })
    setShowModal(true)
  }

  const handleRemoveBillPhoto = () => {
    setFormData({
      ...formData,
      billPhoto: null,
      billPhotoUrl: ''
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    try {
      await axios.delete(`${API_URL}/api/products/${id}`)
      setSuccess('Product deleted successfully!')
      fetchProducts()
    } catch (err) {
      setError('Failed to delete product: ' + (err.response?.data?.error || err.message))
    }
  }

  const handlePrintBill = (product) => {
    setSelectedProduct(product)
    setShowBillModal(true)
  }

  const printBill = () => {
    window.print()
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      quantity: 0,
      price: 0,
      sku: '',
      category: '',
      billPhoto: null,
      billPhotoUrl: ''
    })
    setEditingProduct(null)
  }

  const openAddModal = () => {
    resetForm()
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    resetForm()
  }

  const getQuantityBadge = (quantity) => {
    if (quantity > 50) return 'badge-success'
    if (quantity > 10) return 'badge-warning'
    return 'badge-danger'
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!user) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="container">
      <div className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div>
            <h1>📦 Inventory Management System</h1>
            <p>Welcome, {user.email}</p>
          </div>
          <button className="btn btn-secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {success && (
        <div className="success">
          {success}
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Products</h2>
          <button className="btn btn-primary" onClick={openAddModal}>
            + Add Product
          </button>
        </div>

        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>Get started by adding your first product!</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Bill Photo</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.name}</strong>
                      {product.description && (
                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td>{product.sku || '-'}</td>
                    <td>{product.category || '-'}</td>
                    <td>
                      <span className={`badge ${getQuantityBadge(product.quantity)}`}>
                        {product.quantity}
                      </span>
                    </td>
                    <td>{formatPrice(product.price)}</td>
                    <td>
                      {product.bill_photo_url ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <a
                            href={product.bill_photo_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bill-photo-link"
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            <span>📷</span>
                            <span>View Bill</span>
                          </a>
                          <div style={{ position: 'relative', display: 'inline-block' }}>
                            <img
                              src={product.bill_photo_url}
                              alt="Bill preview"
                              className="bill-photo-thumbnail"
                              onClick={() => window.open(product.bill_photo_url, '_blank')}
                              onError={(e) => {
                                e.target.style.display = 'none'
                                // Show fallback if image fails
                                const parent = e.target.parentElement
                                if (parent) {
                                  parent.innerHTML = '<span style="color: #ef4444; font-size: 12px;">Image unavailable</span>'
                                }
                              }}
                              onLoad={(e) => {
                                // Ensure image is visible when loaded
                                e.target.style.display = 'block'
                              }}
                              title="Click to view full size"
                              style={{ display: 'block' }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="badge" style={{ opacity: 0.6 }}>No</span>
                      )}
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleEdit(product)}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                        {product.bill_photo_url && (
                          <button
                            className="btn btn-primary"
                            onClick={() => handlePrintBill(product)}
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                          >
                            Print Bill
                          </button>
                        )}
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(product.id)}
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="close-btn" onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    min="0"
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>SKU</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Bill Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  id="bill-photo-input"
                />
                
                {/* Show current bill photo preview when editing */}
                {formData.billPhotoUrl && !formData.billPhoto && (
                  <div style={{ marginTop: '15px', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#f9fafb' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                      <img
                        src={formData.billPhotoUrl}
                        alt="Current bill photo"
                        style={{
                          width: '100px',
                          height: '100px',
                          objectFit: 'cover',
                          borderRadius: '6px',
                          border: '1px solid #e5e7eb'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none'
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '14px', color: '#374151', marginBottom: '5px', fontWeight: '500' }}>
                          Current Bill Photo
                        </p>
                        <a
                          href={formData.billPhotoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#667eea', textDecoration: 'none', fontSize: '12px' }}
                        >
                          View full size →
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveBillPhoto}
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Remove Bill Photo
                    </button>
                  </div>
                )}

                {/* Show new file selected */}
                {formData.billPhoto && (
                  <div style={{ marginTop: '15px', padding: '15px', border: '1px solid #d1fae5', borderRadius: '8px', backgroundColor: '#f0fdf4' }}>
                    <p style={{ fontSize: '14px', color: '#065f46', marginBottom: '10px', fontWeight: '500' }}>
                      New file selected: {formData.billPhoto.name}
                    </p>
                    {formData.billPhotoUrl && (
                      <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                        Note: This will replace the current bill photo
                      </p>
                    )}
                  </div>
                )}

                {uploading && (
                  <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#eff6ff', borderRadius: '6px' }}>
                    <p style={{ fontSize: '12px', color: '#667eea', margin: 0 }}>
                      ⏳ Uploading bill photo...
                    </p>
                  </div>
                )}
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={uploading}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading...' : (editingProduct ? 'Update' : 'Add')} Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBillModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowBillModal(false)}>
          <div className="modal bill-modal" onClick={(e) => e.stopPropagation()}>
            <div className="bill-content" id="bill-content">
              <div className="bill-header">
                <h2>Product Bill</h2>
                <p>Invoice #{selectedProduct.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <div className="bill-details">
                <div className="bill-section">
                  <h3>Product Information</h3>
                  <p><strong>Name:</strong> {selectedProduct.name}</p>
                  {selectedProduct.description && (
                    <p><strong>Description:</strong> {selectedProduct.description}</p>
                  )}
                  <p><strong>SKU:</strong> {selectedProduct.sku || 'N/A'}</p>
                  <p><strong>Category:</strong> {selectedProduct.category || 'N/A'}</p>
                </div>
                <div className="bill-section">
                  <h3>Pricing</h3>
                  <p><strong>Quantity:</strong> {selectedProduct.quantity}</p>
                  <p><strong>Unit Price:</strong> {formatPrice(selectedProduct.price)}</p>
                  <p><strong>Total:</strong> {formatPrice(selectedProduct.price * selectedProduct.quantity)}</p>
                </div>
                {selectedProduct.bill_photo_url && (
                  <div className="bill-section">
                    <h3>Bill Photo</h3>
                    <img 
                      src={selectedProduct.bill_photo_url} 
                      alt="Bill" 
                      style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px', marginTop: '10px' }}
                    />
                  </div>
                )}
                <div className="bill-section">
                  <p><strong>Date:</strong> {formatDate(selectedProduct.created_at)}</p>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowBillModal(false)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={printBill}>
                🖨️ Print Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
