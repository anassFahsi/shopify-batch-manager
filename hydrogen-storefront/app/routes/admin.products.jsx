import {Form,useLoaderData, useActionData} from 'react-router';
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
    return  {error:'Välj minst en produkt'};
  }

  if (percentage === 0) {
    return {error: 'Prisändringen kan inte vara 0%'};
 }
  
 if (percentage < -100) {
  return {error:'Prisändringen kan inte vara mindre än -100%'};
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

const logEntries = [];

for (const product of selected) {
  for (const variant of product.variants.nodes) {

    const currentPrice =
      Number(variant.price);

    const newPrice = (
      currentPrice *
      (1 + percentage / 100)
    ).toFixed(2);

    logEntries.push(
      `${product.title}: ${currentPrice} -> ${newPrice}`
    );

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
  const details = logEntries.join('\n');
    
 
  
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
   const logMutation = `
    mutation {
      metaobjectCreate(
        metaobject: {
          type: "price_update_log"
          fields: [
            {
              key: "timestamp"
              value: "${new Date().toISOString()}"
            }
            {
              key: "percentage"
              value: "${percentage}"
            }
            {
              key: "product_count"
              value: "${selected.length}"
            }
            {
              key: "datails"
              value: ${JSON.stringify(details)}
            }
          ]
        }
      ) {
        metaobject {
          id
        }
        userErrors {
          field
          message
        }
      }
    }
    `;
 const logResponse=   await fetch(`https://${context.env.PUBLIC_STORE_DOMAIN}/admin/api/2026-10/graphql.json`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token':
          context.env.SHOPIFY_ADMIN_API_TOKEN,
      },
      body: JSON.stringify({
        query: logMutation,
      }),
    },
  );

  const logData=await logResponse.json();
  console.log(JSON.stringify(logData, null, 2))
  }
};

  



return {success:true};
}
 

export default function Products() {
  const actionData=useActionData();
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
         
         {actionData?.error && (
            <p
              style={{
                color: 'red',
                fontWeight: 'bold',
                marginBottom: '10px',
              }}
            >
              {actionData.error}
            </p>
          )}

          {actionData?.success && (
            <p style={{color: 'green'}}>
              ✅ Priserna uppdaterades
            </p>
          )}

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
            >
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