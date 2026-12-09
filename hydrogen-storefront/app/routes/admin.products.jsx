import {Form,useLoaderData} from 'react-router';
import { useState } from 'react';


export async function loader({context}) {
  const {storefront} = context;

  const response = await storefront.query(`
    query {
      products (first: 50) {
        nodes {
          id
          title
          handle
          variants (first:1){
            nodes {
              id
              price {
                amount
              }
            }
          }
        }
      }
    }
  `);

  return response.products.nodes;
}


export async function action ({context, request}){
  
  const formData = await request.formData();

  const selectedProducts = JSON.parse(
    formData.get('selectedProducts'),
  );

  const percentage = Number(
    formData.get('percentage'),
  );
  if (selectedProducts.length === 0) {
    console.log('Välj minst en produkt');
    return null;
  }

  if (percentage === 0) {
    console.log('Prisändringen kan inte vara 0%');
  return null;
 }
  
 if (percentage < -100) {
  return {
    error: 'Prisändringen kan inte vara mindre än -100%',
  };
}

  
  const query = `
      query {
        products(first: 50) {
          nodes {
            id
            title
            variants(first: 100) {
              nodes {
                id
                price 
              }
            }
          }
        }
      }
      `;
  const response = await fetch(
  `https://${context.env.PUBLIC_STORE_DOMAIN}/admin/api/2026-10/graphql.json`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token':
        context.env.SHOPIFY_ADMIN_API_TOKEN,
    },
    body: JSON.stringify({
      query
    }),
  },
);

const data=await response.json();

const selected = data.data.products.nodes.filter(
  (product) =>
    selectedProducts.includes(product.id)
);

for (const product of selected) {
  for (const variant of product.variants.nodes) {

    const currentPrice =
      Number(variant.price);

    const newPrice = (
      currentPrice *
      (1 + percentage / 100)
    ).toFixed(2);

    const mutation = `
      mutation {
        productVariantsBulkUpdate(
          productId: "${product.id}"
          variants: [
            {
              id: "${variant.id}"
              price: "${newPrice}"
            }
          ]
        ) {
          productVariants {
            id
          }
          userErrors {
            field
            message
          }
        }
      }
      `;

  
  await fetch(`https://${context.env.PUBLIC_STORE_DOMAIN}/admin/api/2026-10/graphql.json`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token':
          context.env.SHOPIFY_ADMIN_API_TOKEN,
      },
      body: JSON.stringify({
        query: mutation,
      }),
    },
  );

  }
}
return null;
}
 

export default function Products() {
  const [selectedProducts, setSetelectedProducts]=useState([]);
  const [percentage, setPercentage]=useState(10);
  const products = useLoaderData();
 
  return (
    <div>
      <h1>Products Admin</h1>

      <div style={{marginBottom: '20px'}}>
        <label>
          Prisändring (%):
          <input
            type="number"
            value={percentage}
            onChange={(e) =>
              setPercentage(Number(e.target.value))
            }
          />
        </label>
        <p> Positivt värde höjer priset.</p>
        <p> Negativt värde sänker priset.</p> 
        
        <Form method='post'>
          <input 
            type='hidden'
            name='percentage'
            value={percentage}>
          </input>
          <input 
            type='hidden'
            name='selectedProducts'
            value={JSON.stringify(selectedProducts)}>
          </input>
          <button 
             type='submit'
             disabled={selectedProducts.length === 0 ||percentage === 0}>
               Uppdatera priser
          </button>
        </Form>
        
      </div>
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
            <p>Pris: {product.variants.nodes[0]?.price.amount}</p>
          </div>
        </div>
      ))}
    </div>
  );
}