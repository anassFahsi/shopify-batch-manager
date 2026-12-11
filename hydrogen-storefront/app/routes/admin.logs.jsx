import { useLoaderData } from "react-router";


export async  function loader({context}){
    const response= await fetch(`https://${context.env.PUBLIC_STORE_DOMAIN}/admin/api/2026-10/graphql.json`,{
        method:'POST',
        headers:{
            'Content-Type':'application/json',
            'X-Shopify-Access-Token':context.env.SHOPIFY_ADMIN_API_TOKEN
        },
        body:JSON.stringify({
          query: `
            {
            metaobjects(
                type: "price_update_log",
                first: 50
            ) {
                nodes {
                    id
                    fields {
                        key
                        value
                   }
                }
              }
            }`

        })
    });
    const data= await response.json();
   
    return data.data.metaobjects.nodes;
};


export default function Logs() {

  const logs = useLoaderData();

  return (
    <div>
      <h1>Price Update Logs</h1>

      {logs.map((log) => (

        <div
          key={log.id}
          style={{
            border: '1px solid #ccc',
            padding: '1rem',
            marginBottom: '1rem',
          }}
        >

          {log.fields.map((field) => (

            <p key={field.key}>
              <strong>
                {field.key}
              </strong>
              : {field.value}
            </p>

          ))}

        </div>

      ))}

    </div>
  );
}