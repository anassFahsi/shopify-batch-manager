import {useLoaderData} from 'react-router';
import { useState } from 'react';

export async function loader({context}) {
  const {storefront} = context;

  const response = await storefront.query(`
    query {
      products(first: 50) {
        nodes {
          id
          title
          handle
        }
      }
    }
  `);

  return response.products.nodes;
}

export default function Products() {
  const [selectedProducts, setSetelectedProducts]=useState([])
  const products = useLoaderData();

  return (
    <div>
      <h1>Products Admin</h1>
      <p>Valda produkter: {selectedProducts.length}
      </p>

      {products.map((product) => (
        <div
          key={product.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '10px',
          }}
        >
          <input
            type="checkbox"
            value={product.id}
            checked={selectedProducts.includes(product.id)}
            onChange={(e)=>{
              if(e.target.checked){
                setSetelectedProducts([...selectedProducts, product.id])
              }else {
                setSetelectedProducts(selectedProducts.filter((id)=>id!==product.id))
              }
              
            }}
          />

          <div>
            <h3>{product.title}</h3>
            <p>{product.handle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}