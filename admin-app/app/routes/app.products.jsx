import {useLoaderData, Form, useActionData} from 'react-router';
import {authenticate} from '../shopify.server';
import { useState } from 'react';

// BACKEND
export async function loader({request}) {
  const {admin} = await authenticate.admin(request);

  const response = await admin.graphql(`
    #graphql
    query {
      products(first: 50) {
        nodes {
          id
          title
          handle
          variants(first: 10) {
            nodes {
              id
              title
              price
            }
          }
        }
      }
    }
  `);

  const data = await response.json();

  if (data.errors) {
    console.error(data.errors);
    throw new Response('Kunde inte hämta produkter', {
      status: 500,
    });
  }

  return {
    products: data.data.products.nodes,
  };
}

export async function action({request}) {
  const {admin} = await authenticate.admin(request);

  const formData = await request.formData();

  let selectedProducts;

  try {
    selectedProducts = JSON.parse(
      formData.get('selectedProducts') || '[]'
    );
  } catch {
    return {error: 'Ogiltigt produktval'};
  }

  const percentage = Number(formData.get('percentage'));

  if (
    !Array.isArray(selectedProducts) ||
    selectedProducts.length === 0 ||
    selectedProducts.length > 10 ||
    selectedProducts.some(
      (id) =>
        typeof id !== 'string' ||
        !/^gid:\/\/shopify\/Product\/\d+$/.test(id)
    )
  ) {
    return {error: 'Välj mellan 1 och 10 giltiga produkter'};
  }

  if (
    !Number.isFinite(percentage) ||
    percentage === 0 ||
    percentage <= -100 ||
    percentage > 100
  ) {
    return {error: 'Ange en prisändring mellan -99 och 100 %, dock inte 0'};
  }

  // Hämta aktuella priser från Shopify
  const response = await admin.graphql(
    `#graphql
    query GetSelectedProducts($ids: [ID!]!) {
      nodes(ids: $ids) {
        ... on Product {
          id
          title
          variants(first: 100) {
            nodes {
              id
              price
            }
            pageInfo {
              hasNextPage
            }
          }
        }
      }
    }`,
    {
      variables: {
        ids: [...new Set(selectedProducts)],
      },
    }
  );

  const data = await response.json();

  if (data.errors?.length) {
    console.error(data.errors);
    return {error: 'Kunde inte hämta produkterna'};
  }

  const products = data.data?.nodes?.filter(Boolean) || [];

  if (products.length !== new Set(selectedProducts).size) {
    return {error: 'En eller flera produkter kunde inte hittas'};
  }

  if (
    products.some(
      (product) => product.variants.pageInfo.hasNextPage
    )
  ) {
    return {error: 'En produkt har fler än 100 varianter. Ingen uppdatering utfördes.'};
  }

  let updatedProducts = 0;
  let updatedVariants = 0;
  const errors = [];
  const logEntries = [];

  for (const product of products) {
    const variants = product.variants.nodes.map((variant) => {
      const currentPrice = Number(variant.price);

      const newPrice = (
        currentPrice * (1 + percentage / 100)
      ).toFixed(2);

      return {
        id: variant.id,
        price: newPrice,
      };
    });

    if (variants.length === 0) {
      continue;
    }

    const mutationResponse = await admin.graphql(
      `#graphql
      mutation UpdateProductPrices(
        $productId: ID!
        $variants: [ProductVariantsBulkInput!]!
      ) {
        productVariantsBulkUpdate(
          productId: $productId
          variants: $variants
        ) {
          productVariants {
            id
            price
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          productId: product.id,
          variants,
        },
      }
    );

    const result = await mutationResponse.json();

    const mutationResult =
      result.data?.productVariantsBulkUpdate;

    if (result.errors?.length || !mutationResult) {
      errors.push(`Kunde inte uppdatera ${product.title}`);
      continue;
    }

    if (mutationResult.userErrors.length > 0) {
      errors.push(
        ...mutationResult.userErrors.map(
          (error) => `${product.title}: ${error.message}`
        )
      );
      continue;
    }

    updatedProducts++;
    updatedVariants += mutationResult.productVariants?.length || 0;

    for (const variant of product.variants.nodes) {
        const updatedVariant = mutationResult.productVariants?.find(
            (item) => item.id === variant.id,
        );

        if (!updatedVariant) {
            continue;
        }

        logEntries.push({
            product: product.title,
            variantId: variant.id,
            oldPrice: variant.price,
            newPrice: updatedVariant.price,
            status: 'success',
        });
    }
  }
  const logDetails = JSON.stringify({
  updates: logEntries,
  errors,
});

const logMutation = `#graphql
  mutation CreatePriceUpdateLog(
    $metaobject: MetaobjectCreateInput!
  ) {
    metaobjectCreate(metaobject: $metaobject) {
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

let logSaved = false;

try {
  const logResponse = await admin.graphql(logMutation, {
    variables: {
      metaobject: {
        type: 'price_update_log',
        fields: [
          {
            key: 'timestamp',
            value: new Date().toISOString(),
          },
          {
            key: 'percentage',
            value: String(percentage),
          },
          {
            key: 'product_count',
            value: String(updatedProducts),
          },
          {
            key: 'datails',
            value: logDetails,
          },
        ],
      },
    },
  });

  const logResult = await logResponse.json();

  const createdLog = logResult.data?.metaobjectCreate;

  if (
    !logResponse.ok ||
    logResult.errors?.length ||
    createdLog?.userErrors?.length ||
    !createdLog?.metaobject?.id
  ) {
    console.error('Loggningen misslyckades:', logResult);
  } else {
    logSaved = true;
  }
} catch (error) {
  console.error('Kunde inte spara loggen:', error);
}

  return {
    success:
      `${updatedProducts} produkter och ${updatedVariants} varianter uppdaterades`, logSaved,
    errors,
  };
}

// FRONTEND
export default function Products() {
  const {products} = useLoaderData();
  const actionData=useActionData();

  const [selectedProducts, setSelectedProducts] = useState([]);
  const [percentage, setPercentage] = useState(10);

  function handleProductSelection(productId) {
    setSelectedProducts((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId],
    );
  }

  function handleBatchUpdate() {
    if (selectedProducts.length === 0) {
      alert('Välj minst en produkt');
      return;
    }

    if (!Number.isFinite(percentage) ||
        percentage === 0 ||
        percentage <= -100) {
      alert('Ange en giltig prisändring över -100 %, men inte 0 %');
      return;
    }

    console.log('Valda produkter:', selectedProducts);
    console.log('Prisändring:', percentage);
  }

  return (
    <div className="admin-page">
      <h1>Batch Price Manager</h1>

      <section className="admin-controls">
        <h2>Prisjustering</h2>

        <label htmlFor="percentage">
          Prisändring (%)
        </label>

        <input
          id="percentage"
          type="number"
          value={percentage}
          onChange={(e) =>
            setPercentage(Number(e.target.value))
          }
        />

        <p>Positivt värde höjer priset.</p>
        <p>Negativt värde sänker priset.</p>

        <p>
          Valda produkter: {selectedProducts.length}
        </p>

        <Form method="post">
        <input
            type="hidden"
            name="percentage"
            value={percentage}
        />

        <input
            type="hidden"
            name="selectedProducts"
            value={JSON.stringify(selectedProducts)}
        />

        <button
            type="submit"
            disabled={
            selectedProducts.length === 0 ||
            selectedProducts.length > 10 ||
            !Number.isFinite(percentage) ||
            percentage === 0 ||
            percentage <= -100 ||
            percentage > 100
            }
        >
            Uppdatera priser
        </button>
       </Form>
       
       {actionData?.error && (
        <p style={{color: 'red'}}>
            {actionData.error}
        </p>
        )}

        {actionData?.success && (
        <p style={{color: 'green'}}>
            {actionData.success}
        </p>
        )}

        {actionData?.success && actionData.logSaved && (
        <p className="message success">
            Ändringarna har sparats i logghistoriken.
        </p>
        )}

        {actionData?.success && !actionData.logSaved && (
        <p className="message error">
            Prisuppdateringen genomfördes, men loggningen misslyckades.
        </p>
        )}

        {actionData?.errors?.map((error, index) => (
        <p key={index} style={{color: 'red'}}>
            {error}
        </p>
        ))}
      </section>

      <section className="products-grid">
        <h2>Produkter</h2>

        {products.map((product) => (
          <div
            key={product.id}
            className="product-wrapper"
          >
            <input
              type="checkbox"
              aria-label={`Välj ${product.title}`}
              checked={selectedProducts.includes(product.id)}
              onChange={() =>
                handleProductSelection(product.id)
              }
            />

            <div className="product-card">
              <h3>{product.title}</h3>

              <p>{product.handle}</p>

              {product.variants.nodes.map((variant) => (
                <p key={variant.id}>
                  {variant.title}: {variant.price}
                </p>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}