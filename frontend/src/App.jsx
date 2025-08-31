import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [useInlineSvg, setUseInlineSvg] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/products/')
        if (!res.ok) throw new Error('Failed to load products')
        const data = await res.json()
        console.log('Products data:', data.products)
        setProducts(data.products ?? [])
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const visible = products.filter(p => (filter === 'all' ? true : p.category === filter))

  const handleImgError = (e) => {
    e.currentTarget.style.display = 'none'
  }

  const renderSvg = (svgContent) => {
    // Check if the content looks like it's URL encoded
    if (svgContent.includes('%3C') || svgContent.includes('%3E')) {
      try {
        const decodedSvg = decodeURIComponent(svgContent)
        console.log('Decoded SVG:', decodedSvg)
        return decodedSvg
      } catch (error) {
        console.error('Error decoding SVG:', error)
        return svgContent
      }
    }
    // If not URL encoded, modify the SVG to fit properly
    console.log('Raw SVG:', svgContent)
    // Add viewBox and make it responsive
    const modifiedSvg = svgContent.replace(
      /<svg([^>]*)>/,
      '<svg$1 viewBox="0 0 400 300" style="width: 100%; height: 100%;">'
    )
    return modifiedSvg
  }

  return (
    <div style={{ fontFamily: 'system-ui, Arial', padding: 16, maxWidth: 1000, margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>E-Commerce Store</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={() => setFilter('all')}>All</button>
          <button onClick={() => setFilter('mobile')}>Mobiles</button>
          <button onClick={() => setFilter('laptop')}>Laptops</button>
          <label style={{ marginLeft: 12, display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={useInlineSvg} onChange={(e) => setUseInlineSvg(e.target.checked)} />
            Inline SVG
          </label>
        </div>
      </header>

      {loading && <p>Loading products...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
        {visible.map(item => (
          <div key={item.id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 12, background: '#fff' }}>
            {!useInlineSvg && (
              <img src={item.image} alt={item.name} onError={handleImgError} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 6 }} />
            )}
            {useInlineSvg && (
              <div 
                style={{ 
                  width: '100%', 
                  height: 160, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  backgroundColor: '#f3f4f6',
                  borderRadius: 6,
                  overflow: 'hidden',
                  border: '1px solid #ddd'
                }} 
                dangerouslySetInnerHTML={{ __html: renderSvg(item.image_svg) }} 
                onError={() => {
                  console.log('SVG rendering failed, falling back to image')
                  setUseInlineSvg(false)
                }}
              />
            )}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
              <div style={{ color: '#444', fontSize: 14, marginTop: 4 }}>{item.category.toUpperCase()}</div>
              <div style={{ marginTop: 6, fontSize: 15 }}>
                {item.currency} {item.price.toLocaleString('en-IN')}
              </div>
              <button style={{ marginTop: 8, width: '100%' }}>Add to Cart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
