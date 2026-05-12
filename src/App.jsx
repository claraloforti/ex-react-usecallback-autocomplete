import { useEffect, useState, useCallback } from "react";

// Funzione debounce
const debounce = (callback, delay) => {
  let timeout;
  return (value) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      callback(value);
    }, delay);
  };
};

function App() {

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Chiamata prodotti
  const fetchProducts = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await fetch(`http://localhost:3333/products?search=${query}`);
      const data = await res.json();
      setSuggestions(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Chiamata dettagli prodotto
  const fetchProductDetails = async (id) => {
    try {
      const res = await fetch(
        `http://localhost:3333/products/${id}`
      );
      const data = await res.json();
      setSelectedProduct(data);
      setQuery("");
      setSuggestions([]);
    } catch (error) {
      console.error(error);
    }
  };


  // Ritarda la chiamata API
  const debouncedFetchProducts = useCallback(
    debounce(fetchProducts, 500)
    , []);

  // Esegue la ricerca quando cambia query
  useEffect(() => {
    debouncedFetchProducts(query);
  }, [query]);



  return (
    <div className="container">

      <h1>Autocomplete</h1>


      {/* INPUT RICERCA */}
      <input
        type="text"
        placeholder="Cerca un prodotto..."
        value={query}
        onChange={e => setQuery(e.target.value)}
      />

      {/* TENDINA SUGGERIMENTI */}
      {suggestions.length > 0 && (
        <div className="dropdown">
          {suggestions.map(product => (
            <p
              key={product.id}
              onClick={() => fetchProductDetails(product.id)}
            >{product.name}</p>
          ))}
        </div>
      )}

      {/* DETTAGLI PRODOTTO */}
      {selectedProduct && (

        <div className="product-card">
          <img
            src={selectedProduct.image}
            alt={selectedProduct.name}
          />
          <h2>{selectedProduct.name}</h2>
          <p>{selectedProduct.description}</p>
          <p>€ {selectedProduct.price}</p>

        </div>
      )
      }

    </div>
  );
}

export default App;