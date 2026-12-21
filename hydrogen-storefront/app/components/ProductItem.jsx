import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';

/**
 * @param {{
 *   product:
 *     | CollectionItemFragment
 *     | ProductItemFragment
 *     | RecommendedProductFragment;
 *   loading?: 'eager' | 'lazy';
 * }}
 */
export function ProductItem({product, loading}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const price = product.priceRange.minVariantPrice;

  return (
    <article className="product-card">
      <Link
        className="product-item"
        prefetch="intent"
        to={variantUrl}
      >
        <div className="product-image-container">
          {image ? (
            <Image
              alt={image.altText || product.title}
              aspectRatio="1/1"
              data={image}
              loading={loading}
              sizes="(min-width: 900px) 25vw, (min-width: 600px) 50vw, 100vw"
              className="product-image"
            />
          ) : (
            <div className="product-placeholder">
              Ingen produktbild
            </div>
          )}
        </div>

        <div className="product-info">
          <h3 className="product-title">
            {product.title}
          </h3>

          <div className="product-price">
            <Money data={price} />
          </div>

          <span className="product-button">
            Visa produkt
          </span>
        </div>
      </Link>
    </article>
  );
}

/** @typedef {import('storefrontapi.generated').ProductItemFragment} ProductItemFragment */
/** @typedef {import('storefrontapi.generated').CollectionItemFragment} CollectionItemFragment */
/** @typedef {import('storefrontapi.generated').RecommendedProductFragment} RecommendedProductFragment */
