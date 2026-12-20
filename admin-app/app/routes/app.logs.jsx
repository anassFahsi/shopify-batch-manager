import {Link, useLoaderData} from 'react-router';
import {authenticate} from '../shopify.server';
import '../styles/admin.css';

// BACKEND
export async function loader({request}) {
  const {admin} = await authenticate.admin(request);

  const url = new URL(request.url);
  const cursor = url.searchParams.get('after');

  const response = await admin.graphql(
    `#graphql
    query GetPriceUpdateLogs($cursor: String) {
      metaobjects(
        type: "price_update_log"
        first: 50
        after: $cursor
        sortKey: "updated_at"
        reverse: true
      ) {
        nodes {
          id
          fields {
            key
            value
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }`,
    {
      variables: {cursor},
    },
  );

  const data = await response.json();

  if (
    !response.ok ||
    data.errors?.length ||
    !data.data?.metaobjects
  ) {
    console.error('GraphQL error:', data);

    throw new Response('Kunde inte hämta loggar', {
      status: 500,
    });
  }

  return {
    logs: data.data.metaobjects.nodes,
    pageInfo: data.data.metaobjects.pageInfo,
  };
}

// Hjälpfunktion för att hämta ett fält
function getField(fields, key) {
  return fields.find(
    (field) => field.key === key
  )?.value ?? '';
}

// Formatera gamla och nya loggar
function formatLogDetails(details) {
  try {
    const parsed = JSON.parse(details);

    if (Array.isArray(parsed.updates)) {
      const updates = parsed.updates.map(
        (update) =>
          `${update.product}: ${update.oldPrice} → ${update.newPrice}`
      );

      const errors = Array.isArray(parsed.errors)
        ? parsed.errors.map((error) => `Fel: ${error}`)
        : [];

      return [...updates, ...errors].join('\n');
    }
  } catch {
    // Äldre loggar är vanlig text.
  }

  return details;
}

// FRONTEND
export default function Logs() {
  const {logs, pageInfo} = useLoaderData();

  return (
    <div className="admin-page">
      <h1>Price Update Logs</h1>

      <p>Historik över genomförda prisuppdateringar.</p>

      {logs.length === 0 ? (
        <p>Inga loggar hittades.</p>
      ) : (
        <div className="logs-container">
          {logs.map((log) => {
            const timestamp = getField(
              log.fields,
              'timestamp'
            );

            const percentage = getField(
              log.fields,
              'percentage'
            );

            const productCount = getField(
              log.fields,
              'product_count'
            );

            // Ursprunglig API-nyckel i Shopify
            const details = getField(
              log.fields,
              'datails'
            );

            const date = timestamp
              ? new Date(timestamp)
              : null;

            const formattedDate =
              date && !Number.isNaN(date.getTime())
                ? date.toLocaleString('sv-SE')
                : 'Okänt';

            return (
              <div key={log.id} className="log-card">
                <h2>Prisuppdatering</h2>

                <p>
                  <strong>Datum: </strong>
                  {formattedDate}
                </p>

                <p>
                  <strong>Prisändring: </strong>
                  {percentage}%
                </p>

                <p>
                  <strong>Antal produkter: </strong>
                  {productCount}
                </p>

                <h3>Detaljer</h3>

                <pre className="log-details">
                  {formatLogDetails(details)}
                </pre>
              </div>
            );
          })}
        </div>
      )}

      <div className="logs-pagination">
        {pageInfo.hasNextPage && pageInfo.endCursor && (
          <Link
            to={`/app/logs?after=${encodeURIComponent(
              pageInfo.endCursor
            )}`}
            className="pagination-button"
          >
            Nästa sida →
          </Link>
        )}
      </div>
    </div>
  );
}