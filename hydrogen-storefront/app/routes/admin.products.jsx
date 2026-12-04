import {useLoaderData} from 'react-router';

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
  const products = useLoaderData();

  return (
    <div>
      <h1>Products Admin</h1>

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