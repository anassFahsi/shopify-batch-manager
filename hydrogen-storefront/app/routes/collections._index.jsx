import {useLoaderData, Link} from 'react-router';
import {getPaginationVariables, Image} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context, request}) {
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 8,
  });

  const [{collections}] = await Promise.all([
    context.storefront.query(COLLECTIONS_QUERY, {
      variables: paginationVariables,
    }),
    // Add other queries here, so that they are loaded in parallel
  ]);

  return {collections};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({context}) {
  return {};
}

export default function Collections() {
  const {collections} = useLoaderData();

  return (
    <div className="collections-page">
      <div className="collections-header">
        <span className="collections-label">
          ANASS SNOWBOARD SHOP
        </span>

        <h1>Utforska våra kollektioner</h1>

        <p>
          Upptäck snowboards, tillbehör och
          vinterns favoriter. Hitta utrustningen
          för ditt nästa äventyr på snön.
        </p>
      </div>

      <PaginatedResourceSection
        connection={collections}
        resourcesClassName="collections-grid"
      >
        {({node: collection, index}) => (
          <CollectionItem
            key={collection.id}
            collection={collection}
            index={index}
          />
        )}
      </PaginatedResourceSection>
    </div>
  );
}

/**
 * @param {{
 *   collection: CollectionFragment;
 *   index: number;
 * }}
 */
function CollectionItem({collection, index}) {
  const image = collection.image;

  return (
    <article className="collection-card">
      <Link
        className="collection-card-link"
        to={`/collections/${collection.handle}`}
        prefetch="intent"
      >
        <div className="collection-image-container">
          {image ? (
            <Image
              alt={image.altText || collection.title}
              aspectRatio="16/10"
              data={image}
              loading={index < 3 ? 'eager' : 'lazy'}
              sizes="(min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
              className="collection-image"
            />
          ) : (
            <div className="collection-placeholder">
              <span>{collection.title}</span>
            </div>
          )}
        </div>

        <div className="collection-info">
          <h2>{collection.title}</h2>

          {collection.description && (
            <p className="collection-card-description">
              {collection.description}
            </p>
          )}

          <span className="collection-button">
            Utforska kollektionen →
          </span>
        </div>
      </Link>
    </article>
  );
}

const COLLECTIONS_QUERY = `#graphql
  fragment Collection on Collection {
    id
    title
    handle
    description
    image {
      id
      url
      altText
      width
      height
    }
  }
  query StoreCollections(
    $country: CountryCode
    $endCursor: String
    $first: Int
    $language: LanguageCode
    $last: Int
    $startCursor: String
  ) @inContext(country: $country, language: $language) {
    collections(
      first: $first,
      last: $last,
      before: $startCursor,
      after: $endCursor
    ) {
      nodes {
        ...Collection
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`;

/** @typedef {import('./+types/collections._index').Route} Route */
/** @typedef {import('storefrontapi.generated').CollectionFragment} CollectionFragment */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
