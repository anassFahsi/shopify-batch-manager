import {Suspense} from 'react';
import {Await, NavLink} from 'react-router';

/**
 * @param {FooterProps}
 */
export function Footer({footer: footerPromise, header, publicStoreDomain}) {
  const shopName = header?.shop?.name || 'Anass Snowboard Shop';

  return (
    <Suspense fallback={null}>
      <Await resolve={footerPromise}>
        {(footer) => (
          <footer className="footer">
            <div className="footer-container">

              {/* BUTIKSINFORMATION */}
              <div className="footer-brand">
                <h2>{shopName}</h2>

                <p>
                  Upptäck snowboards och utrustning för
                  vinterns bästa äventyr.
                </p>
              </div>

              {/* SNABBLÄNKAR */}
              <div className="footer-section">
                <h3>Utforska</h3>

                <nav aria-label="Snabblänkar">
                  <NavLink to="/">
                    Startsida
                  </NavLink>

                  <NavLink to="/collections">
                    Kollektioner
                  </NavLink>

                  <NavLink to="/search">
                    Sök produkter
                  </NavLink>
                </nav>
              </div>

              {/* SHOPIFY-MENY */}
              <div className="footer-section">
                <h3>Information</h3>

                <FooterMenu
                  menu={footer?.menu}
                  primaryDomainUrl={
                    header?.shop?.primaryDomain?.url
                  }
                  publicStoreDomain={publicStoreDomain}
                />
              </div>
            </div>

            <div className="footer-bottom">
              <p>
                © {new Date().getFullYear()} {shopName}.
                Alla rättigheter förbehållna.
              </p>

              <p>
                Utvecklad av Anass Fahsi
              </p>
            </div>
          </footer>
        )}
      </Await>
    </Suspense>
  );
}

/**
 * @param {{
 *   menu: FooterQuery['menu'];
 *   primaryDomainUrl: string | undefined;
 *   publicStoreDomain: string;
 * }}
 */
function FooterMenu({menu, primaryDomainUrl, publicStoreDomain}) {
  const items = menu?.items?.length
    ? menu.items
    : FALLBACK_FOOTER_MENU.items;

  return (
    <nav className="footer-menu" aria-label="Information">
      {items.map((item) => {
        if (!item.url) return null;

        let url = item.url;

        const isStoreUrl =
          url.includes('myshopify.com') ||
          (publicStoreDomain && url.includes(publicStoreDomain)) ||
          (primaryDomainUrl && url.includes(primaryDomainUrl));

        if (isStoreUrl) {
          try {
            url = new URL(url).pathname;
          } catch {
            return null;
          }
        }

        const isExternal =
          url.startsWith('https://') ||
          url.startsWith('http://');

        if (isExternal) {
          return (
            <a
              key={item.id}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.title}
            </a>
          );
        }

        if (!url.startsWith('/')) return null;

        return (
          <NavLink
            key={item.id}
            to={url}
            prefetch="intent"
            className={({isActive}) =>
              isActive
                ? 'footer-link active'
                : 'footer-link'
            }
          >
            {item.title}
          </NavLink>
        );
      })}
    </nav>
  );
}

const FALLBACK_FOOTER_MENU = {
  items: [
    {
      id: 'privacy',
      title: 'Integritetspolicy',
      url: '/policies/privacy-policy',
    },
    {
      id: 'refund',
      title: 'Returpolicy',
      url: '/policies/refund-policy',
    },
    {
      id: 'shipping',
      title: 'Leveransvillkor',
      url: '/policies/shipping-policy',
    },
    {
      id: 'terms',
      title: 'Köpvillkor',
      url: '/policies/terms-of-service',
    },
  ],
};

/**
 * @typedef {Object} FooterProps
 * @property {Promise<FooterQuery|null>} footer
 * @property {HeaderQuery} header
 * @property {string} publicStoreDomain
 */

/** @typedef {import('storefrontapi.generated').FooterQuery} FooterQuery */
/** @typedef {import('storefrontapi.generated').HeaderQuery} HeaderQuery */
