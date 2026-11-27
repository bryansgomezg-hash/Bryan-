# App de la tienda (Expo + Shopify)

App móvil para Android y iPhone, conectada a tu tienda de Shopify con la
**Storefront API**. Tus clientes ven tus colecciones (perfumes, manillas…),
buscan productos, eligen variante (tamaño, color), arman el carrito y pagan
con el **checkout oficial de Shopify**: pagos, envíos e impuestos los sigue
manejando Shopify, y los pedidos llegan a tu admin como siempre.

## Probarla ya (modo demo)

Sin configurar nada, la app muestra productos de ejemplo.

```bash
cd app
npm install
npx expo start
```

Escanea el código QR con la app **Expo Go** en tu celular.

## Conectar tu tienda de Shopify

1. En el admin de Shopify: **Configuración → Apps y canales de ventas →
   Desarrollar apps → Crear una app**.
2. En **Configuración de la Storefront API** activa estos permisos:
   - `unauthenticated_read_product_listings`
   - `unauthenticated_read_product_inventory`
   - `unauthenticated_write_checkouts` y `unauthenticated_read_checkouts`
3. **Instala** la app y copia el **token de acceso de la Storefront API**.
4. Copia `.env.example` como `.env` y llena el dominio `.myshopify.com` y el token.
5. Reinicia con `npx expo start --clear`.

Los productos salen de tus **colecciones**: crea en Shopify las colecciones
"Perfumes" y "Manillas" si aún no las tienes. Para que un producto aparezca,
tiene que estar disponible en el canal de ventas de la app que creaste.

> El token de la Storefront API puede ir dentro de la app (es de solo lectura
> más el carrito). **Nunca** pongas aquí un token de la Admin API.

## Estructura

```
src/app/            pantallas (Expo Router)
  (tabs)/index.tsx  inicio: colecciones y más vendidos
  (tabs)/search.tsx búsqueda
  (tabs)/cart.tsx   carrito y botón de pago
  collection/[handle].tsx
  product/[handle].tsx
src/lib/shopify.ts  consultas GraphQL a la Storefront API
src/lib/demo.ts     productos de ejemplo (modo demo)
src/lib/cart.tsx    estado del carrito (se guarda en el teléfono)
src/lib/theme.ts    colores de la app
```

## Publicar en las tiendas

Con una cuenta de Expo: `npx eas-cli@latest build --platform all` y luego
`npx eas-cli@latest submit`. Necesitas cuenta de Google Play (pago único) y de
Apple Developer (anual).
